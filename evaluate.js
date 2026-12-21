const fs = require('node:fs');
const corpus = require('./messages.json');
const {classify} = require('./engine');
const snapshots = JSON.parse(fs.readFileSync(process.argv[2]||'replay.json','utf8'));
const rows = corpus.map(([id,gold,message])=>{
  const p=snapshots[id];
  if(!p||p.message!==message)throw Error('Missing or mismatched input '+id);
  const expected=gold==='unclear'?'review':gold;
  const solo=['entity','storage','payroll','other','none'].includes(p.specialist.label)?p.specialist.label:'review';
  const {label:dual,reason}=classify(message,p);
  return {id,expected,solo,dual,reason};
});
function score(key) {
  const count=fn=>rows.filter(fn).length;
  return {cases:rows.length, exact:count(r=>r[key]===r.expected),
    changedAsUnchanged:count(r=>!['none','review'].includes(r.expected)&&r[key]==='none'),
    materialCases:count(r=>!['none','review'].includes(r.expected)),
    reviews:count(r=>r[key]==='review'),
    extraReviews:count(r=>r[key]==='review'&&r.expected!=='review'),
    wrongCategory:count(r=>r[key]!==r.expected&&r[key]!=='review'&&r[key]!=='none'),
    ambiguousReleased:count(r=>r.expected==='review'&&r[key]!=='review')};
}
const summary={solo:score('solo'),dual:score('dual')};
console.table(rows);console.table(summary);
if(process.argv.includes('--build')&&process.argv[2]==='replay.json'){
  fs.writeFileSync('snapshot.js','// Generated from replay.json and messages.json by evaluate.js.\nconst capture = '+JSON.stringify({snapshots,rows,summary},null,2)+';\n');
}
