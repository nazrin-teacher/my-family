const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
p.on('requestfailed',r=>errs.push('REQFAIL '+r.url()));
await p.addInitScript(()=>{window.__said=[];const S0=window.speechSynthesis;});
await p.goto('http://localhost:8765/errol/dream.html');await p.waitForTimeout(800);
await p.evaluate(()=>{window.__said=[];const o=window.say;window.say=(t,w,e)=>{__said.push((w||'e')+'|'+t);return o(t,w,e)}});
const D='/tmp/claude-0/-home-claude/74c716be-ae8e-5457-881c-29c307439195/scratchpad/dream/shots/';
await p.screenshot({path:D+'00home.png'});
const n=await p.evaluate(()=>ACTS.length);
for(let i=0;i<n;i++){await p.evaluate(i=>go(i),i);await p.waitForTimeout(i===6?900:700);const id=await p.evaluate(i=>ACTS[i].id,i);await p.screenshot({path:D+String(i+1).padStart(2,'0')+id+'.png'});}
console.log(errs.join('\n')||'no errors');await b.close()})();
