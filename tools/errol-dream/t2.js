const {chromium}=require('playwright');
const D='/tmp/claude-0/-home-claude/74c716be-ae8e-5457-881c-29c307439195/scratchpad/dream/shots/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.stack.split('\n').slice(0,4).join(' | ')));
await p.goto('http://localhost:8765/errol/dream.html');await p.waitForTimeout(500);
await p.evaluate(()=>{S.sound=false;save();window.__said=[];const o=window.say;window.say=(t,w,e)=>{__said.push((w||'e')+'|'+t);return o(t,w,e)}});
const W=ms=>p.waitForTimeout(ms);const ev=(f,a)=>p.evaluate(f,a);
const log=[];
// --- monster
await ev(()=>go(ACTS.findIndex(a=>a.id==='monster')));await W(300);
for(let r=0;r<3;r++){
  const steps=await ev(()=>MONSTERS[S.pos.monster||0]);
  log.push("round "+r+" "+JSON.stringify(steps)+" btns "+await ev(()=>[...document.querySelectorAll(".mbtns .ob")].map(b=>b.dataset.id).join()));console.log(log.at(-1));
  for(const [id,n] of steps){for(let k=0;k<n;k++){await ev(id=>{[...document.querySelectorAll('.mbtns .ob')].find(b=>b.dataset.id===id).click()},id);await W(150)}await W(1500)}
  await W(300);if(r===0)await p.screenshot({path:D+'m_monster_done.png'});
  const q=await ev(()=>document.querySelector('.mtask').textContent);log.push('monster q: '+q);
  // answer correctly
  const ok=await ev(()=>{const q=document.querySelector('.mtask').textContent;const id=Object.keys(BP).find(k=>q.includes(' '+BP[k].pl+' '));const n=(MONSTERS[S.pos.monster||0].find(s=>s[0]===id)||[])[1];const b=[...document.querySelectorAll('.mbtns .numbtn')].find(b=>+b.textContent===n);if(b){b.click();return id+n}return 'NOBTN '+id});
  log.push('answer '+ok);await W(400);await ev(()=>document.querySelector('.nextbtn').click());await W(300)}
log.push('monster finish: '+await ev(()=>!!document.querySelector('.finish')));
// --- memory
await ev(()=>go(ACTS.findIndex(a=>a.id==='memory')));await W(300);
const ids=await ev(()=>[...document.querySelectorAll('.mcard.mem')].map(c=>c.dataset.id));
const seen={};for(let i=0;i<ids.length;i++){(seen[ids[i]]=seen[ids[i]]||[]).push(i)}
for(const k in seen){for(const i of seen[k]){await ev(i=>document.querySelectorAll('.mcard.mem')[i].click(),i);await W(120)}await W(900)}
await p.screenshot({path:D+'m_memory_done.png'});
log.push('memory done: '+await ev(()=>document.querySelectorAll('.mcard.mem.done').length)+' cards, ids '+Object.keys(seen).join(','));
// --- ask
await ev(()=>go(ACTS.findIndex(a=>a.id==='ask')));await W(300);
for(let r=0;r<8;r++){const yes=await ev(()=>ASK[S.pos.ask||0].yes);await ev(y=>document.querySelector(y?'.ask-yn .yes':'.ask-yn .no').click(),r%3===0?!yes:yes);await W(2200);
  if(r===2)await p.screenshot({path:D+'m_ask.png'});
  const t=await ev(()=>document.querySelector('.aska')?.textContent);log.push('ask '+r+': '+t);await ev(()=>document.querySelector('.nextbtn').click());await W(300)}
log.push('ask finish: '+await ev(()=>!!document.querySelector('.finish')));
// --- tower
await ev(()=>go(ACTS.findIndex(a=>a.id==='tower')));await W(300);
for(let r=0;r<10;r++){await ev(r=>document.querySelector(r%4===3?'.tbtns .bad':'.tbtns .ok').click(),r);await W(1700);if(r===6)await p.screenshot({path:D+'m_tower.png'})}
log.push('tower: '+await ev(()=>document.querySelector('.tmid .ft')?.textContent+' '+JSON.stringify(S.tower)));
await p.screenshot({path:D+'m_tower_end.png'});
// --- point
await ev(()=>go(ACTS.findIndex(a=>a.id==='point')));await W(300);
await ev(()=>document.querySelector('.pointbox .bigbtn').click());await W(300);
await ev(()=>{const r=POINT[S.pos.point||0];[...document.querySelectorAll('.numbtn')].find(b=>+b.textContent===BP[r.p].n).click()});await W(600);
await p.screenshot({path:D+'m_point.png'});log.push('point q: '+await ev(()=>document.querySelector('.pt-q').textContent));
// --- next
await ev(()=>go(ACTS.findIndex(a=>a.id==='next')));await W(300);
for(let r=0;r<8;r++){await ev(()=>{const a=NEXT[S.pos.next||0].a;document.querySelector(`.objrow .ob[aria-label="${BP[a].pl}"]`).click()});await W(500);if(r===1)await p.screenshot({path:D+'m_next.png'});await ev(()=>document.querySelector('.nextbtn').click());await W(250)}
log.push('next finish: '+await ev(()=>!!document.querySelector('.finish')));
// --- odd
await ev(()=>go(ACTS.findIndex(a=>a.id==='odd')));await W(300);
await ev(()=>document.querySelector('.objrow .ob[data-id="school"]').click());await W(500);await p.screenshot({path:D+'m_odd.png'});
// --- rapid
await ev(()=>go(ACTS.findIndex(a=>a.id==='rapid')));await W(2600);await p.screenshot({path:D+'m_rapid.png'});
// --- wheel
await ev(()=>go(ACTS.findIndex(a=>a.id==='wheel')));await W(300);
for(const c of ['pink','blue','yellow','green']){await ev(c=>document.querySelector(`.leg[data-c="${c}"]`).click(),c);await W(300);await ev(()=>document.querySelector('.envview .env').click());await W(1100);await p.screenshot({path:D+'m_wheel_'+c+'.png'});await ev(()=>{document.querySelector('.taskview .ghost').click()});await W(200);await ev(()=>document.querySelector('.envview .ghost').click());await W(200)}
// --- dance freeze
await ev(()=>go(ACTS.findIndex(a=>a.id==='dance')));await W(300);await ev(()=>document.querySelector('.mode.fz').click());await W(3300);await ev(()=>document.querySelector('.fnow').click());await W(400);await p.screenshot({path:D+'m_freeze.png'});
// --- interlude
await ev(()=>go(ACTS.findIndex(a=>a.id==='find')));await W(200);await ev(()=>goNext(S.cur));await W(800);log.push('interlude: '+await ev(()=>document.querySelector('#tName').textContent));
console.log(log.join('\n'));console.log(errs.join('\n')||'no page errors');
require('fs').writeFileSync(D+'../said.json',JSON.stringify(await ev(()=>__said)));await b.close()})();
