const app=document.querySelector('#app'), byId=id=>document.getElementById(id);
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const labels={annual:'Annual payroll',rows:'Payroll rows',applicant:'Applicant',agreement:'Agreement',limit:'Limit',attachment:'Attachment',site:'Site',solarMW:'Solar MW',batteryMWh:'Storage MWh',responseSite:'Plan site'};
const steps=['1 · Original','2 · Revision','3 · Records'];
const states=cases.map(()=>({step:1,log:['Original packet checked.','Broker revision received. Recheck required.']}));
let active=0;
function field(k,v){
  if(v==null)return '—';
  if(k==='rows'&&Array.isArray(v)&&v.every(Array.isArray))return v.map(([s,t,n])=>esc(s+' '+t)+'<br>'+esc(typeof n==='number'?Span.usd(n):n)).join('<br>');
  return esc(typeof v==='number'&&['annual','limit','attachment'].includes(k)?Span.usd(v):JSON.stringify(v)?.replace(/^"|"$/g,''));
}
const trace=(ok,label)=>'<div class="trace '+(ok?'':'bad')+'"><b>'+(ok?'✓':'!')+'</b><span>'+esc(label)+'</span></div>';
function cite(pair){return ['triage','specialist'].map(k=>'<p><b>'+k+' · '+esc(pair[k].label)+'</b><br>“'+esc(pair[k].quote)+'”</p>').join('')}
function view(){
  byId('chain').setAttribute('aria-pressed',false);
  byId('desk').setAttribute('aria-pressed',true);byId('lab').setAttribute('aria-pressed',false);
  const c=cases[active], s=states[active], model=capture.snapshots[c.message], step=s.step;
  const p=Span.packet({...c,text:model.message},step,model,s.override);
  const valid=Span.current(p,s.receipt), title={ready:'Ready for pricing review',request:'Request records',refer:'Refer to a specialist'}[p.status];
  const tag=valid?'Checked':p.status==='ready'?'Checks passed':p.status==='refer'?'Human judgment':'Evidence gap';
  app.innerHTML=`
  <div class="intro flex"><div><h1>Submission desk</h1><p class="muted">Track a broker correction from first notice to pricing review.</p></div><div class="buttons"><a class="play" href="walkthrough.mp4">▶ Watch demo</a><button id="reset">Reset case</button></div></div>
  <div class="grid"><aside class="side"><div class="eyebrow queue">Three active files</div>
  ${cases.map((x,i)=>`<button class="pick" aria-pressed="${i===active}" data-file="${i}"><small>${x.ref} · ${x.region}</small>${x.name}<span>${x.line}</span></button>`).join('')}
  <div class="log"><small>Session history</small>${s.log.slice(-6).reverse().map(l=>'<p>'+esc(l)+'</p>').join('')}</div></aside>
  <section class="panel"><div class="pad"><span class="eyebrow">${c.ref} / ${c.task}</span><h2>${c.name}</h2><p class="muted">${c.story}</p>
  <div class="steps">${steps.map((a,i)=>`<button data-step="${i}" aria-pressed="${step===i}">${a}</button>`).join('')}</div></div>
  ${step?`<div class="pad border"><div class="flex"><b>Broker message</b><small>${c.message}</small></div><blockquote>${esc(model.message)}</blockquote>
  <details><summary>Read both model outputs</summary>${cite(model)}<div class="note">${esc(p.reading.reason)} · ${esc(p.reading.label)}</div></details></div>`:''}
  <div class="pad border"><h3>Exposure comparison</h3><p class="muted">${c.evidence}</p>
  <table class="facts"><thead><tr><th>Field</th><th>Original</th><th>${['Initial','Proposed','Received'][step]}</th></tr></thead><tbody>
  ${Object.keys(c.before).map(k=>`<tr><td>${labels[k]}</td><td>${field(k,c.before[k])}</td><td class="${p.diff.some(d=>d.field===k)?'new':''}">${field(k,p.x[k])}</td></tr>`).join('')}</tbody></table>
  <details><summary>Test a different record</summary><p class="muted">Use fictional values only. This replaces the current snapshot in memory and clears sign-off.</p>
  <textarea id="editor" aria-label="Fictional record">${esc(JSON.stringify(p.x,null,2))}</textarea><button id="edit">Recheck facts</button><div role="alert" id="notice"></div></details>
  </div></section>
  <aside class="panel decision ${p.status}"><div class="pad"><span class="chip ${p.status==='ready'?'ok':p.status==='request'?'hold':'flag'}">${tag}</span><h2>${title}</h2>
  <p class="muted">${step===1?'A message can reopen a file. It cannot replace signed evidence.':step===2?'Revised records supplied in this scenario.':'Initial packet before the broker update.'}</p>
  ${s.expired?'<p class="chip hold">Earlier sign-off invalidated</p>':''}
  ${step<2?`<button id="next" class="primary">${step?'Receive revised records':'Open broker revision'} →</button>`:''}
  ${p.status==='ready'&&!valid?'<button id="sign">Mark checked for pricing</button>':''}
  ${valid?'<div class="note">Check recorded for this version only.</div>':''}</div>
  <div class="pad border"><small>Evidence review</small>${p.checks.map(t=>trace(t.ok,t.text)).join('')}
  ${p.missing.slice(p.checks.filter(x=>!x.ok).length).map(t=>trace(false,t)).join('')}${p.needsHuman.map(t=>trace(false,t)).join('')}</div>
  <div class="pad border"><small>${p.status==='request'?'Broker draft · unsent':'Internal handoff'}</small><p>${esc(p.note)}</p><button id="download">Export decision file ↓</button></div></aside></div>`;
  function go(i,override){
    if(i!==s.step||override||s.override){
      if(s.receipt){s.expired=true;s.receipt=null;s.log.push('Previous sign-off cleared.')}
      s.step=i;s.override=override;s.log.push(override?'Edited facts checked.':steps[i]+' loaded.');view();
    }
  }
  app.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>{active=Number(b.dataset.file);view()});
  app.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>go(Number(b.dataset.step)));
  if(byId('next'))byId('next').onclick=()=>go(step+1);
  if(byId('sign'))byId('sign').onclick=()=>{s.receipt=Span.sign(p,p.key);s.expired=false;s.log.push('Checked for pricing review.');view()};
  byId('edit').onclick=()=>{try{
    const x=JSON.parse(byId('editor').value);
    if(!x||Object.keys(x).sort().join()!==Object.keys(c.before).sort().join()||Object.keys(x).some(k=>x[k]!==null&&(!['string','number'].includes(typeof x[k])&&k!=='rows')))throw Error('Keep the original fields and use simple values.');
    if('rows' in x&&(!Array.isArray(x.rows)||!x.rows.every(r=>Array.isArray(r)&&r.length===3&&r.every(v=>['string','number'].includes(typeof v)))))throw Error('Enter each row as state, trade and wages.');
    go(step,x);
  }catch(e){byId('notice').textContent=e.message}};
  byId('reset').onclick=()=>{states[active]={step:0,log:['Reset to original packet.']};view()};
  byId('download').onclick=()=>{
    const blob=new Blob([JSON.stringify({fictional:true,rules:1,model:step?model:null,packet:p,checked:valid,history:s.log},null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=c.ref+'-v'+step+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
}
function audit(){
  byId('chain').setAttribute('aria-pressed',false);
  byId('desk').setAttribute('aria-pressed',false);byId('lab').setAttribute('aria-pressed',true);
  const {solo,dual}=capture.summary;
  app.innerHTML=`<div class="intro"><h1>Where did the readers disagree?</h1><p class="muted">18 authored messages · one recorded local Gemma 3 4B run · select a message to inspect both excerpts.</p></div>
  <div class="stats">${[['Exact routes',solo.exact,dual.exact],['Wrong categories',solo.wrongCategory,dual.wrongCategory],['Sent to review',solo.reviews,dual.reviews]].map(([k,a,b])=>`<div class="stat"><small>${k}</small><strong>${a} → ${b}</strong>Single reader → paired check</div>`).join('')}</div>
  <div class="audit"><h2>The trade-off</h2><p>Two wrong labels became reviews, but two unchanged messages also got held. One legal entity change still went to Other. These labels describe routing only. The decision desk checks documents separately.</p>
  <table><thead><tr><th>Message</th><th>Expected</th><th>Single</th><th>Paired</th></tr></thead><tbody>${capture.rows.map(r=>{
    const m=capture.snapshots[r.id];
    return `<tr><td><details><summary>${r.id} · ${esc(m.message)}</summary>${cite(m)}<p>${esc(r.reason)}</p></details></td><td>${r.expected}</td>${['solo','dual'].map(k=>`<td><span class="chip ${r[k]===r.expected?'ok':'hold'}">${r[k]}</span></td>`).join('')}</tr>`;
  }).join('')}</tbody></table></div>`;
}
byId('desk').onclick=view;byId('lab').onclick=audit;view();

// Replay a saved call pair. Perturbations use a disposable copy only.
let traceID='C01', mode='original';
function showTrace(id, next='original'){
  traceID=id; mode=next;
  ['desk','lab','chain'].forEach(k=>byId(k).setAttribute('aria-pressed',k==='chain'));
  const saved=capture.snapshots[id], m=structuredClone(saved);
  const item=capture.rows.find(r=>r.id===id);
  if(mode==='lost')delete m.specialist;
  if(mode==='invented')m.triage.quote='Payroll has already been verified.';
  const out=Span.classify(saved.message,m);
  const i=cases.findIndex(c=>c.message===id);
  const status=i<0?null:Span.packet({...cases[i],text:saved.message},1,m);
  const card=(key,title,n)=>{
    const x=m[key], good=x&&saved.message.includes(x.quote)&&x.quote.trim().length>=4;
    return `<article class="reader panel pad ${good?'':'warn'}"><div class="flex"><small>Reader 0${n}</small><span class="chip ${good?'ok':'hold'}">${good?'Exact excerpt':x?'Unverified':'Unavailable'}</span></div><h2>${title}</h2><strong class="biglabel">${esc(x?.label||'No response')}</strong><p>${x?'“'+esc(x.quote)+'”':'The second call did not return a usable result.'}</p></article>`;
  };
  app.innerHTML=`<div class="intro flex"><div><h1>Agent trace</h1><p class="muted">Replay both readers. Change one input and see which decision moves.</p></div><div><label for="sample">Message </label><select id="sample">${capture.rows.map(r=>`<option value="${r.id}" ${r.id===id?'selected':''}>${r.id} · ${({C:'Concrete',H:'Highway',S:'Solar'})[r.id[0]]}</option>`).join('')}</select></div></div>
  <section class="panel flow"><div class="msg"><small>${id} · Broker message</small><h2>${esc(saved.message)}</h2></div>
  <div class="line"></div><div class="split">${card('triage','Did the risk change?',1)}${card('specialist','What changed?',2)}</div><div class="line lower"></div>
  <div class="result"><div><small>Evidence coordinator</small><h2>${esc(out.label)} · ${esc(out.reason)}</h2><p>Expected route · ${item.expected}   /   ${item.expected===out.label?'Matches the label':'Different from the label'}</p></div><div><small>Document check</small><h2>${status?'Request records':'Message only'}</h2><p>${status?'This revision still needs supporting records.':'No account packet in this experiment.'}</p></div></div>
  <div class="pad flex"><div class="buttons">${[['original','Recorded run'],['lost','Remove second reader'],['invented','Replace excerpt']].map(([val,k])=>`<button data-mode="${val}" aria-pressed="${mode===val}">${k}</button>`).join('')}</div><span class="muted">${mode==='original'?'Recorded Gemma 3 4B outputs':'Simulation · saved outputs unchanged'}</span></div></section>`;
  byId('sample').onchange=e=>showTrace(e.target.value);
  app.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>showTrace(id,b.dataset.mode));
}
byId('chain').onclick=()=>showTrace(cases[active].message);

