// Pure functions. No network, storage, coverage decisions or outbound mail.
const Span = (() => {
  const kinds = ['payroll','entity','storage','other'];
  function classify(message, pair) {
    const a=pair?.triage, b=pair?.specialist;
    const cited = x => typeof x?.quote==='string' && x.quote.trim().length>=4 && message.includes(x.quote);
    if(!message || pair?.message!==message || !cited(a) || !cited(b))
      return {label:'review',reason:'Missing or unverified source text'};
    if(a.label==='none' && b.label==='none') return {label:'none',reason:'Both readers report no current change'};
    if(a.label==='change' && kinds.includes(b.label)) return {label:b.label,reason:'Both readers report a change'};
    return {label:'review',reason:'Readers disagree or need more context'};
  }
  const positive=n=>Number.isSafeInteger(n)&&n>0&&n<=1e10;
  const valid=s=>typeof s==='string' && !!s.trim();
  const usd=n=>'$'+n.toLocaleString('en-US');
  function evidence(id,x) {
    const gaps=[], referrals=[], checks=[];
    const check=(ok,s)=>{checks.push({ok:!!ok,text:s});if(!ok)gaps.push(s)};
    if(id==='C'){
      const validRows=Array.isArray(x.rows)&&x.rows.length>0&&x.rows.length<=1000&&x.rows.every(r=>
        Array.isArray(r)&&r.length===3&&['VA','NC'].includes(r[0])&&['Forming','Concrete'].includes(r[1])&&positive(r[2]));
      check(positive(x.annual),'Annual wages must be a positive whole dollar amount.');
      check(validRows,'Each row needs an in-scope state, trade and payroll amount.');
      if(validRows){
        const keys=x.rows.map(([state,trade])=>state+'/'+trade);
        check(new Set(keys).size===keys.length,'Use one row per state and trade.');
        const total=x.rows.reduce((t,row)=>t+row[2],0);
        if(positive(x.annual)) check(total===x.annual,'Schedule '+usd(total)+' vs. statement '+usd(x.annual)+' · gap '+usd(Math.abs(x.annual-total)));
        if(x.rows.some(([s,t])=>s==='VA'&&t==='Forming'))referrals.push('Virginia forming work needs a specialist in this demo program.');
      }
    } else if(id==='H'){
      check(valid(x.applicant)&&valid(x.agreement)&&x.applicant.trim()===x.agreement.trim(),'Match applicant to the executed agreement, including the legal suffix.');
      check(positive(x.limit)&&positive(x.attachment),'Confirm a positive limit and attachment in dollars.');
      if(valid(x.applicant)&&/\bJV\b/i.test(x.applicant))referrals.push('Confirm joint venture members and authority before pricing.');
    } else if(id==='S'){
      check(valid(x.site)&&positive(x.solarMW),'Confirm site and operating solar MW.');
      check(x.batteryMWh===0||positive(x.batteryMWh),'Record storage in MWh. Blank does not mean zero.');
      if(positive(x.batteryMWh)){
        check(valid(x.site)&&x.responseSite===x.site,'Match the emergency plan to the battery site.');
        referrals.push('Storage added. Route to the energy specialist for review.');
      }
    } else check(false,'Unsupported program.');
    return {checks,gaps,referrals};
  }
  function changes(a,b) {
    return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))
      .map(field=>({field,from:a[field],to:b[field]}));
  }
  function packet(c,step,model,override) {
    if(!Number.isInteger(step)||step<0||step>2) throw Error('Unknown revision');
    const x=structuredClone(override??[c.before,{...c.before,...c.change},c.after][step]);
    const diff=changes(c.before,x);
    const result=evidence(c.id,x);
    const reading=step===0?null:classify(c.text,model);
    const missing=[...result.gaps];
    if(step===1) missing.push('The broker revision still needs signed supporting records.');
    // Step 2 means an operator received the supplied synthetic documents, not automatic fact extraction.
    const needsHuman=[...result.referrals];
    if(reading && reading.label!==({C:'payroll',H:'entity',S:'storage'})[c.id])
      needsHuman.push('Review the message and its proposed classification.');
    if(step===2&&!diff.length)needsHuman.push('No change in the packet. Reconcile the correction.');
    if(step!==1&&changes(step===0?c.before:c.after,x).length)needsHuman.push('The edited facts differ from the supplied record.');
    const status=missing.length?'request':needsHuman.length?'refer':'ready';
    const key=JSON.stringify([c.ref,step,x,c.text,reading,model??null,'rules-1']);
    const note=status==='request'?c.request:status==='refer'?needsHuman.join(' '):'Reconciled for human pricing review. No coverage decision.';
    return {ref:c.ref,step,status,x,diff,reading,checks:result.checks,missing,needsHuman,note,key};
  }
  function sign(p,expectedKey) {
    if(p.status!=='ready'||expectedKey!==p.key)throw Error('Stale or blocked review');
    return {key:p.key,ref:p.ref,scope:'pricing review only'};
  }
  const current=(p,receipt)=>p.status==='ready' && receipt?.key===p.key && receipt.ref===p.ref;
  return {classify,evidence,packet,sign,current,changes,usd};
})();
if(typeof module!=='undefined') module.exports=Span;
