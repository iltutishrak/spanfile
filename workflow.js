// Label first, then execute. Unit of analysis = one independent snapshot.
const cases=require('./cases'), records=require('./replay.json'), S=require('./engine');
const assert=require('node:assert/strict');
const examples=[
  [0,0,'original','ready'],[0,1,'crew added','request'],[0,2,'reconciled','ready'],
  [1,0,'original','ready'],[1,1,'new applicant','request'],[1,2,'JV confirmed','refer'],
  [2,0,'original','ready'],[2,1,'storage added','request'],[2,2,'plan received','refer'],
  [0,2,'repeated row','request',{rows:[['VA','Concrete',2800000],['VA','Concrete',800000]]}],
  [0,2,'cross-state change','refer',{rows:[['VA','Concrete',2800000],['VA','Forming',800000]]}],
  [1,2,'old agreement','request',{agreement:'North Fork Paving LLC'}],
  [1,2,'missing attachment','request',{attachment:null}],
  [2,2,'wrong response plan','request',{responseSite:'Mesa One'}],
  [2,2,'unknown capacity','request',{batteryMWh:null}],
  [0,2,'bad model excerpt','refer',{},true],
  [0,2,'no revised evidence','refer',cases[0].before]
];
const rows=examples.map(([i,step,name,gold,changes,breakQuote])=>{
  const c=cases[i], pair=structuredClone(records[c.message]);
  if(breakQuote) pair.triage.quote='unsupported';
  const x=changes?{...c.after,...changes}:undefined;
  const p=S.packet({...c,text:pair.message},step,pair,x);
  // Baseline knows which fields are required but checks presence only.
  const baseline=Object.entries(p.x).every(([k,v])=>(k==='responseSite'&&p.x.batteryMWh===0)|| (v!=null && v!==''))?'ready':'request';
  return {case:c.id,name,gold,baseline,policy:p.status};
});
console.table(rows);
for (const strategy of ['baseline','policy']) {
  const released=rows.filter(r=>r[strategy]==='ready');
  const unsafe=released.filter(r=>r.gold!=='ready');
  const withheld=rows.filter(r=>r.gold==='ready'&&r[strategy]!=='ready');
  console.log(strategy,{exact:rows.filter(r=>r[strategy]===r.gold).length,total:rows.length,
    advanced:released.length,wronglyAdvanced:unsafe.length,wronglyHeld:withheld.length});
}
for(const r of rows)assert.equal(r.policy,r.gold,r.name);
