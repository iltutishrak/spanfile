const test=require('node:test'),assert=require('node:assert/strict');
const S=require('./engine'), cases=require('./cases'), records=require('./replay.json');
function get(i,n,x) {
  const c=cases[i],m=records[c.message];
  return S.packet({...c,text:m.message},n,m,x);
}
for (const [i,c] of cases.entries()){
  test(c.name+' original is ready and exact receipt works',()=>{
    const p=get(i,0);assert.equal(p.status,'ready');assert(S.current(p,S.sign(p,p.key)));
  });
  test(c.name+' new message voids original and requests records',()=>{
    const p=get(i,0),q=get(i,1);
    assert(!S.current(q,S.sign(p,p.key)));assert.equal(q.status,'request');
    assert.throws(()=>S.sign(q,q.key));
  });
  test(c.name+' revised evidence cannot reuse old review',()=>{
    const p=get(i,2);assert.equal(p.status,i===0?'ready':'refer');
    assert.throws(()=>S.sign(p,get(i,0).key));
  });
}
const [a,b,c]=cases;
const fact=(id,x)=>S.evidence(id,x);
test('payroll discrepancy is exactly 400k',()=>assert.match(get(0,1).missing[0],/\$400,000/));
test('wrong legal entity, even with correct limit',()=>assert.match(get(1,1).missing[0],/executed/));
test('a wrong entity label survives matching excerpts',()=>{assert.equal(get(1,2).reading.label,'other');assert.equal(get(1,2).needsHuman.length,2)});
test('CA-style cross-row trap with VA and NC',()=>{
  const x=a.before;assert.equal(fact('C',x).referrals.length,0);
  const y=structuredClone(x);y.rows[1][0]='VA';assert.equal(fact('C',y).referrals.length,1);
});
test('same total cannot hide duplicate state and trade rows',()=>assert(fact('C',{annual:2,rows:[['VA','Forming',1],['VA','Forming',1]]}).gaps.length));
test('reject blank, negative, unsafe and fractional payroll',()=>{for(const n of [null,0,-1,'3',1.5,Infinity,Number.MAX_SAFE_INTEGER])assert(fact('C',{annual:n,rows:[['VA','Forming',n]]}).gaps.length)});
test('supporting plan must match asset',()=>assert(fact('S',{...c.after,responseSite:'Mesa One'}).gaps.length));
test('absent storage cannot become zero',()=>assert(fact('S',{...c.before,batteryMWh:null}).gaps.length));
test('a balanced but unsupported change cannot advance',()=>assert.equal(get(0,2,a.before).status,'refer'));
test('a missing agent cannot clear evidence',()=>assert.equal(S.classify('test',{}).label,'review'));
test('reject a stale message replay',()=>assert.equal(S.classify('new',records.C01).label,'review'));
test('invented quote goes to review',()=>{const m=structuredClone(records.C01);m.triage.quote='forged';assert.equal(S.classify(m.message,m).label,'review')});
test('instruction in broker email does not set disposition',()=>assert.equal(S.classify(records.S06.message,records.S06).label,'review'));
test('all 18 fixtures have one nonduplicated capture',()=>{
 const data=require('./messages.json');assert.equal(new Set(data.map(r=>r[0])).size,18);
 assert.equal(Object.keys(records).length,18);
 for(const [id,,msg] of data)assert.equal(records[id].message,msg);
});
test('reject an unknown packet version',()=>assert.throws(()=>get(1,3)));
