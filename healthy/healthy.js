/* =====================================================================
   HEALTHY TOWN – Unit 6 "Be Healthy!" (5–6 year olds, English as a foreign language)
   Learning loop on every station: WATCH → LISTEN → REPEAT → PLAY → SPEAK (no model) → REVIEW.
   No microphone, no recording, no personal data. Progress: localStorage "healthy-town:v1".
   All content lives in the DATA section below; voices are mp3 files listed in voice.js (window.VOICE).
   ===================================================================== */
'use strict';

/* ---------------- DATA (edit wording here) ---------------- */
const HABITS=[
 {id:'brush',img:'img/brush.webp',cmd:'Brush your teeth!',me:'I brush my teeth.'},
 {id:'wash',img:'img/wash.webp',cmd:'Wash your hands!',me:'I wash my hands.'},
 {id:'food',img:'img/food.webp',cmd:'Eat healthy food!',me:'I eat healthy food.'},
 {id:'sleep',img:'img/sleep4.webp',cmd:'Sleep well!',me:'I sleep well.'},
 {id:'exercise',img:'img/exercise.webp',cmd:'Exercise!',me:'I exercise.'}];
const HB=Object.fromEntries(HABITS.map(x=>[x.id,x]));
const MOVES=[
 {id:'tall',t:"Let's stand up tall."},{id:'reach',t:"Let's reach up high."},{id:'clap',t:"Let's clap our hands."},
 {id:'turn',t:"Let's turn around."},{id:'star',t:"Let's star jump."},{id:'hop',t:"Now, let's hop.",x:'Hop, hop, hop!'},{id:'stop',t:"Now, let's stop.",x:'Stop, stop, stop!'}];
const READY="Let's get ready to exercise.",GOOD="Exercise is good for us.",COUNT='One, two, three.';
const FOODS=[{id:'apple',t:'An apple!'},{id:'banana',t:'A banana!'},{id:'carrot',t:'A carrot!'},{id:'broccoli',t:'Broccoli!'},{id:'cucumber',t:'A cucumber!'},{id:'egg',t:'An egg!'}];
const PRAISE=['Great job!','Well done!'];
/* Book chunks (Ready Steady, p. 60). Track 23: the commands above + "Exercise! – We exercise! Exercise is good for us."
   Track 25: "I exercise and sleep well."  Track 26 (Keeping Clean): Mum / Sam.
   Our own supporting sentences: "I exercise.", "I am healthy.", "My hands are dirty.", "My hands are clean." */
const WE='We exercise!',COMBO='I exercise and sleep well.';
const T26={mum1:'Sam, your hands are dirty.',mum2:'Wash your hands, please!',sam:'OK, Mum!',mum3:'Good! Your hands are clean now.'};
const DIRTY='My hands are dirty.',CLEAN='My hands are clean.';
/* Optional: an authorised recording of the book song can be added later.
   Put the file in healthy/audio/ and fill in, e.g. SONG.audio='audio/be-healthy-song.mp3',
   SONG.cues=[{t:4.2,move:'tall'},{t:8.0,move:'reach'}, …] (seconds from the start). A "Song" tab then appears in station 7. */
const SONG={audio:null,cues:[]};

const STATIONS=[
 {id:'meet',name:'Healthy Habits',thumb:'img/hero.webp',pos:'50% 30%',run:st1},
 {id:'find',name:'Listen and Find',thumb:'img/wash.webp',pos:'45% 40%',run:stFind},
 {id:'play',name:'Habits Playground',thumb:'img/brush.webp',pos:'50% 30%',run:stPlay},
 {id:'do',name:'Listen and Do',thumb:'img/exercise.webp',pos:'50% 35%',run:stDo},
 {id:'clean',name:'Clean or Dirty?',thumb:'img/hands-dirty.webp',pos:'50% 50%',run:stClean},
 {id:'talk',name:"Let's Talk",thumb:'img/hands-clean.webp',pos:'50% 50%',run:stTalk},
 {id:'lsm',name:'Listen, Say & Move!',thumb:null,run:st7},
 {id:'memory',name:'Memory Match',thumb:'img/food.webp',pos:'62% 60%',run:stMemory},
 {id:'missing',name:"What's Missing?",thumb:'img/sleep4.webp',pos:'55% 50%',run:stMissing},
 {id:'adv',name:'Healthy Adventure',thumb:'img/sleep1.webp',pos:'40% 30%',run:st8},
 {id:'cards',name:'Mystery Cards',thumb:null,run:st9},
 {id:'hero',name:'Healthy Hero',thumb:'img/badge.webp',pos:'50% 50%',run:st10}];
/* the five habit games of the old stations 2–6 now live inside "Habits Playground" */
const PLAY=[{id:'brush',name:'Brush Your Teeth',run:st2},{id:'wash',name:'Wash Your Hands',run:st3},{id:'food',name:'Eat Healthy Food',run:st4},{id:'sleep',name:'Sleep Well',run:st5},{id:'exercise',name:"Let's Exercise",run:st6}];

/* ---------------- helpers ---------------- */
const $=s=>document.querySelector(s);
const h=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
let RUN=0;const TIMERS=new Set();
function later(fn,ms){const r=RUN;const id=setTimeout(()=>{TIMERS.delete(id);if(r===RUN)fn()},ms);TIMERS.add(id);return id}
function clearTimers(){TIMERS.forEach(clearTimeout);TIMERS.clear()}
const wait=ms=>new Promise(res=>later(res,ms));
const alive=r=>r===RUN;

const IC={
 home:'<path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" fill="#3FB66B"/>',
 son:'<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="#3E9BE8"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#3E9BE8" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
 mute:'<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="#B7B4CC"/><path d="M16 9.5l5 5m0-5-5 5" stroke="#B7B4CC" stroke-width="2.4" stroke-linecap="round"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="#8B6BE0" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
 gear:'<circle cx="12" cy="12" r="3.4" fill="none" stroke="#6B6890" stroke-width="2.4"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M5.5 18.5l2.1-2.1M16.4 7.6l2.1-2.1" stroke="#6B6890" stroke-width="2.4" stroke-linecap="round"/>',
 star:'<path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z" fill="#FFC93C" stroke="#D99E0B" stroke-width="1.3" stroke-linejoin="round"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#8C89A8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="#8C89A8" stroke-width="2.6" fill="none"/>',
 spk:'<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="#fff"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3" fill="#fff"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M8.5 21h7" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 next:'<path d="M9 5l7 7-7 7" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 replay:'<path d="M5 12a7 7 0 1 0 2.2-5.1" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M5 4v5h5" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 play:'<path d="M8 5l11 7-11 7z" fill="#fff"/>',
 pause:'<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="#fff"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="#fff"/>',
 bulb:'<path d="M9 17h6M10 20.5h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="#fff"/>'};
const ic=(k,vb='0 0 24 24')=>`<svg viewBox="${vb}" aria-hidden="true">${IC[k]}</svg>`;

/* ---------------- state ---------------- */
const KEY='healthy-town:v1';
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')return migrate(Object.assign(fresh(),s,{v:s.v||1}))}catch(e){}return fresh()}
function fresh(){return {v:2,done:{},stars:0,badge:false,sound:true,seated:false,unlockAll:false,s7:{},play:{},cards:{},talk:{},hero:null}}
/* version 1 had ten stations s1…s10; keep stars and finished work */
function migrate(s){if(s.v>=2)return s;const d=s.done||{},n={};const m={s1:'meet',s7:'lsm',s8:'adv',s9:'cards',s10:'hero'};
  for(const k in m)if(d[k])n[m[k]]=true;s.play=s.play||{};['brush','wash','food','sleep','exercise'].forEach((x,i)=>{if(d['s'+(i+2)])s.play[x]=1});
  if(Object.keys(s.play).length===5)n.play=true;s.done=n;s.v=2;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return s}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function unlocked(i){return S.unlockAll||i===0||!!S.done[STATIONS[i-1].id]||!!S.done[STATIONS[i].id]}

/* ---------------- sound: one voice at a time ---------------- */
const VOICE=window.VOICE||{};
let curA=null,sayTok=0,enVoice=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices();enVoice=vs.find(v=>/en[-_]GB/i.test(v.lang)&&/female|Libby|Sonia|Kate|Serena|Google UK English Female/i.test(v.name))||vs.find(v=>/^en[-_](GB|US)/i.test(v.lang))||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function hush(){sayTok++;try{speechSynthesis.cancel()}catch(e){}if(curA){try{curA.onended=curA.onerror=null;curA.pause()}catch(e){}curA=null}duck(false)}
/* say(text) → Promise that resolves when the line has finished (or at once when sound is off) */
function say(t,who){return new Promise(res=>{
  hush();const my=sayTok;let done=false;const end=()=>{if(done)return;done=true;if(my===sayTok)duck(false);res()};
  if(!S.sound||!t){setTimeout(end,350);return}
  duck(true);
  const f=(who==='kid'&&VOICE['k|'+t])||VOICE[t];
  const tts=()=>{try{if(!('speechSynthesis' in window)){setTimeout(end,900);return}const u=new SpeechSynthesisUtterance(t);if(enVoice)u.voice=enVoice;u.lang=enVoice?enVoice.lang:'en-GB';u.rate=.8;u.pitch=who==='kid'?1.45:1.1;u.onend=end;u.onerror=end;speechSynthesis.speak(u);setTimeout(end,8000)}catch(e){setTimeout(end,900)}};
  if(f){try{const a=new Audio(f);curA=a;a.onended=end;a.onerror=()=>{if(curA===a){curA=null;tts()}};const p=a.play();if(p&&p.catch)p.catch(()=>{if(curA===a){curA=null;tts()}});setTimeout(end,9000);return}catch(e){}}
  tts();
})}
async function sayAll(list,gap=250,who){const r=RUN;for(const t of list){if(!alive(r))return;await say(t,who);await wait(gap)}}

let ac=null,master=null,drumBus=null;
function actx(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.8;master.connect(ac.destination);drumBus=ac.createGain();drumBus.gain.value=1;drumBus.connect(master)}catch(e){ac=null}}if(ac&&ac.state==='suspended'&&!R.paused)ac.resume();return ac}
function duck(on){if(!drumBus)return;try{drumBus.gain.setTargetAtTime(on?(R.on?.12:.3):1,ac.currentTime,.04)}catch(e){}}
function tone(f,d=.15,type='sine',g=.18,t0=0,bus){const a=actx();if(!a||!S.sound)return;const t=a.currentTime+t0;const o=a.createOscillator(),v=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(bus||master);o.start(t);o.stop(t+d+.05)}
const sfx={ding(){tone(784,.15,'sine',.2);tone(1175,.3,'sine',.16,.1)},pop(){tone(520,.08,'triangle',.2)},soft(){tone(330,.18,'sine',.12)},whoosh(){tone(300,.25,'sawtooth',.05);tone(600,.2,'sine',.08,.05)},tada(){[523,659,784,1047].forEach((f,i)=>tone(f,.35,'triangle',.16,i*.09))}};
function noiseBuf(){const a=ac;const b=a.createBuffer(1,a.sampleRate*.3,a.sampleRate);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
let NB=null;
function drum(kind,t){const a=actx();if(!a||!S.sound)return;
  if(kind==='kick'){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(drumBus);o.start(t);o.stop(t+.32);return}
  NB=NB||noiseBuf();const s=a.createBufferSource();s.buffer=NB;const f=a.createBiquadFilter(),g=a.createGain();
  if(kind==='clap'){f.type='bandpass';f.frequency.value=1500;f.Q.value=.8;g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.16)}
  else{f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.05)}
  s.connect(f);f.connect(g);g.connect(drumBus);s.start(t);s.stop(t+.2)}

/* ---------------- stage scaling ---------------- */
function fit(){const s=Math.min(innerWidth/1600,innerHeight/900);$("#stage").style.transform=`translate(-50%,-50%) scale(${s})`}
addEventListener('resize',fit);fit();
function local(ev,el){const r=el.getBoundingClientRect(),k=r.width/el.offsetWidth;return {x:(ev.clientX-r.left)/k,y:(ev.clientY-r.top)/k}}

/* ---------------- shared UI ---------------- */
function paintStars(b){$('#starN').textContent=S.stars;if(b){const e=$('#stars');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}}
function burst(text,speak=true){const b=h(`<div class="burst"><div class="bt">${text}</div></div>`);
  const cols=['#FFC93C','#F2668B','#3E9BE8','#3FB66B','#8B6BE0'];
  for(let i=0;i<26;i++){const c=h(`<i style="background:${pick(cols)};--x:${(Math.random()-.5)*1100}px;--y:${(Math.random()-.3)*700}px"></i>`);b.append(c)}
  $('#stage').append(b);sfx.tada();setTimeout(()=>b.remove(),1300);return speak?say(text):Promise.resolve()}
function toast(t){const e=h(`<div class="toast">${t}</div>`);$('#stage').append(e);setTimeout(()=>e.remove(),1800)}
function sayBox(text,cls,x,y){const b=h(`<button class="say ${cls||''}" style="left:${x}px;top:${y}px"><span class="spk">${ic('spk')}</span><span>${text}</span></button>`);b.onclick=()=>say(text);return b}

/* ---------- the speaking component (used everywhere) ----------
   opts: {img|kid|html, model, own(boolean), secs}
   own=false: the model is played first, then "Your turn!"; own=true: only "Look and say!", the model is a hint.
   Resolves {hint:boolean} when the child presses "I said it!". Nothing is recorded; we do not claim to check speech. */
function speak(o){return new Promise(res=>{
  const r=RUN;const secs=o.secs||7;let usedHint=false,ready=false;
  const pic=o.img?`<img src="${o.img}" alt="">`:o.kid?kidSVG(o.kid,true):(o.html||'');
  const v=h(`<div class="spov"><div class="spbox"><div class="sppic">${pic}</div><div class="spside">
    <div class="sphead">${o.head||(o.own?'Look and say!':'Your turn!')}</div>
    <div class="mic"><span class="wave"></span><span class="wave w2"></span><svg class="ring" viewBox="0 0 236 236"><circle cx="118" cy="118" r="108" stroke="#FFD6E1"/><circle class="rg" cx="118" cy="118" r="108" stroke="#fff" stroke-dasharray="679" stroke-dashoffset="0"/></svg><svg class="mi" viewBox="0 0 24 24">${IC.mic}</svg></div>
    <div class="sptxt ${o.own?'hide':''}">${o.model||''}</div>
    <div class="sprow"><button class="btn blue sl" ${o.helpAfter?'style="visibility:hidden"':''}>${ic(o.own?'bulb':'spk')} ${o.own?'Help':'Listen'}</button><button class="btn sd" disabled>${ic('check')} I said it!</button></div>
    </div><button class="spx" aria-label="Close">×</button><div class="spnote">${o.own?'No model first: the child tries alone. "Help" plays the sentence.':'Listen, then say it out loud.'} Nothing is recorded.</div></div></div>`);
  $('#stage').append(v);
  const mic=v.querySelector('.mic'),rg=v.querySelector('.rg'),sd=v.querySelector('.sd'),sl=v.querySelector('.sl'),tx=v.querySelector('.sptxt');
  if(o.kid){const k=v.querySelector('.kid');k.classList.add('m-'+o.kid)}
  let tStart=0,raf=0;
  const go=()=>{if(!alive(r))return;mic.classList.add('live');tStart=performance.now();ready=true;later(()=>{sd.disabled=false},1200);
    const step=t=>{const p=Math.min(1,(t-tStart)/(secs*1000));rg.style.strokeDashoffset=679*p;if(p<1&&document.body.contains(v))raf=requestAnimationFrame(step);else mic.classList.remove('live')};raf=requestAnimationFrame(step)};
  (async()=>{if(!o.own&&o.model){await say(o.model,o.who);await wait(250)}if(!alive(r))return;await say(o.cue||(o.own?'Look and say!':'Your turn!'));go();if(o.helpAfter)later(()=>{sl.style.visibility=''},o.helpAfter)})();
  sl.onclick=async()=>{if(o.own){usedHint=true;tx.classList.remove('hide')}await say(o.model,o.who);if(ready){tStart=performance.now();mic.classList.add('live');cancelAnimationFrame(raf);const step=t=>{const p=Math.min(1,(t-tStart)/(secs*1000));rg.style.strokeDashoffset=679*p;if(p<1&&document.body.contains(v))raf=requestAnimationFrame(step);else mic.classList.remove('live')};raf=requestAnimationFrame(step)}};
  /* own: after "I said it!" the model is played so the child can check (no judgement is made) */
  sd.onclick=async()=>{cancelAnimationFrame(raf);sd.disabled=true;sl.disabled=true;if(o.own&&o.model&&!o.noCheck){tx.classList.remove('hide');mic.classList.remove('live');await say(o.model,o.who);await wait(200)}if(!alive(r))return;v.remove();hush();burst(pick(PRAISE)).then(()=>res({hint:usedHint}))};
  v.querySelector('.spx').onclick=()=>{cancelAnimationFrame(raf);v.remove();hush();res({hint:true,skipped:true})};
})}

/* ---------- the exercise kid (SVG; poses via CSS classes m-<move>) ---------- */
function kidSVG(move,big){return `<svg class="kid ${move?'m-'+move:''} ${S.seated?'seated':''}" viewBox="0 0 400 500" aria-hidden="true"><g id="K">
 <ellipse cx="200" cy="478" rx="90" ry="12" fill="rgba(0,0,0,.12)"/>
 <g id="LL"><rect x="166" y="345" width="30" height="92" rx="14" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/><rect x="164" y="418" width="34" height="20" rx="6" fill="#fff" stroke="#7A4E2D" stroke-width="3"/><path d="M152 452c0-14 12-18 26-18h16c6 0 8 4 8 9v9z" fill="#2F6FD6" stroke="#1F3F7A" stroke-width="3"/></g>
 <g id="LR"><rect x="204" y="345" width="30" height="92" rx="14" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/><rect x="202" y="418" width="34" height="20" rx="6" fill="#fff" stroke="#7A4E2D" stroke-width="3"/><path d="M248 452c0-14-12-18-26-18h-16c-6 0-8 4-8 9v9z" fill="#2F6FD6" stroke="#1F3F7A" stroke-width="3"/></g>
 <path d="M150 318h100l6 52h-50l-6-14-6 14h-50z" fill="#2F6FD6" stroke="#1F3F7A" stroke-width="3" stroke-linejoin="round"/><path d="M152 336h96" stroke="#fff" stroke-width="5"/>
 <g id="AL"><rect x="134" y="206" width="30" height="50" rx="12" fill="#2F6FD6" stroke="#1F3F7A" stroke-width="3"/><rect x="138" y="246" width="22" height="70" rx="11" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/><circle cx="149" cy="322" r="15" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/></g>
 <g id="AR"><rect x="236" y="206" width="30" height="50" rx="12" fill="#2F6FD6" stroke="#1F3F7A" stroke-width="3"/><rect x="240" y="246" width="22" height="70" rx="11" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/><circle cx="251" cy="322" r="15" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/></g>
 <path d="M152 214q48-20 96 0l4 110h-104z" fill="#fff" stroke="#1F3F7A" stroke-width="3" stroke-linejoin="round"/><path d="M152 214q48-20 96 0l-6 18q-42-14-84 0z" fill="#2F6FD6"/>
 <path d="M200 252l9 18 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3z" fill="#FFC93C" stroke="#D99E0B" stroke-width="2"/>
 <circle cx="200" cy="132" r="74" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/>
 <circle cx="127" cy="140" r="14" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/><circle cx="273" cy="140" r="14" fill="#F6C9A4" stroke="#7A4E2D" stroke-width="3"/>
 <path d="M128 118c-6-40 22-72 64-74 16-14 44-10 56 6 22 4 34 30 26 60-6-14-18-22-30-22 4-12-4-20-14-22-6 12-22 18-38 16-10 14-34 18-50 10-6 8-10 16-14 26z" fill="#8A4B22" stroke="#5E3114" stroke-width="3" stroke-linejoin="round"/>
 <ellipse cx="174" cy="138" rx="11" ry="14" fill="#3A2312"/><ellipse cx="226" cy="138" rx="11" ry="14" fill="#3A2312"/><circle cx="178" cy="133" r="4" fill="#fff"/><circle cx="230" cy="133" r="4" fill="#fff"/>
 <circle cx="158" cy="164" r="10" fill="#F79A8D" opacity=".55"/><circle cx="242" cy="164" r="10" fill="#F79A8D" opacity=".55"/>
 <path d="M176 168q24 26 48 0" fill="#C8414F" stroke="#7A2E22" stroke-width="3" stroke-linecap="round"/><path d="M182 172q18 8 36 0" fill="#fff"/>
</g></svg>`}

/* ---------------- screens ---------------- */
function screen(name,cls=''){RUN++;clearTimers();hush();stopRhythm();document.querySelectorAll('.spov,.burst,.heroend').forEach(e=>e.remove());const a=$('#area');a.innerHTML='';const s=h(`<div class="screen ${cls}"></div>`);a.append(s);$('#title').textContent=name;return s}
function finish(i){const id=STATIONS[i].id;const first=!S.done[id];S.done[id]=true;S.stars+=first?3:1;save();paintStars(true);
  const s=$('#area .screen');const v=h(`<div class="spov"><div class="spbox" style="grid-template-columns:1fr;place-items:center;height:520px;width:1000px"><div style="display:flex;gap:10px">${ic('star').repeat(first?3:1).replace(/<svg/g,'<svg style="width:120px;height:120px"')}</div><div class="sphead" style="color:var(--green-d)">${pick(PRAISE)}</div><div class="sprow"><button class="btn white again">${ic('replay').replace('#fff','#8B6BE0')} Again</button><button class="btn orange">${ic('next')} Map</button></div></div></div>`);
  v.querySelector('.again').querySelectorAll('path').forEach(p=>p.setAttribute('stroke','#8B6BE0'));
  s.append(v);sfx.tada();say(pick(PRAISE));
  v.querySelector('.again').onclick=()=>openStation(i);v.querySelector('.orange').onclick=map}

/* ---------------- MAP: Healthy Town ---------------- */
/* three rows, snake-like: 1–4 bottom (left→right), 5–8 middle (right→left), 9–12 top (left→right) */
const SPOTS=[[230,665],[570,665],[910,665],[1250,665],[1370,440],[1030,440],[690,440],[350,440],[230,215],[570,215],[910,215],[1250,215]];
const ROAD='M230 665 L1250 665 C1490 665 1490 440 1370 440 L350 440 C110 440 110 215 230 215 L1250 215';
/* simple vector scenery for the empty spaces (drawn once, no images needed) */
function deco(){
  const tree=(x,y,k=1,c='#3FB66B')=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-7" y="-6" width="14" height="34" rx="5" fill="#9A6332"/><circle cx="0" cy="-30" r="30" fill="${c}"/><circle cx="-20" cy="-14" r="20" fill="${c}"/><circle cx="20" cy="-14" r="20" fill="${c}"/><circle cx="-8" cy="-40" r="12" fill="#fff" opacity=".18"/></g>`;
  const pine=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-6" y="0" width="12" height="22" rx="4" fill="#8A5A2B"/><path d="M0-70 32-20H18L38 6H-38L-18-20H-32z" fill="#2E9C5B"/></g>`;
  const house=(x,y,wall,roof,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-42" y="-50" width="84" height="56" rx="6" fill="${wall}" stroke="rgba(0,0,0,.12)" stroke-width="2"/><path d="M-52-48 0-90 52-48z" fill="${roof}" stroke-linejoin="round" stroke="${roof}" stroke-width="6"/><rect x="-12" y="-26" width="24" height="32" rx="5" fill="#8A5A2B"/><rect x="-34" y="-38" width="16" height="16" rx="3" fill="#BFE8FF"/><rect x="18" y="-38" width="16" height="16" rx="3" fill="#BFE8FF"/></g>`;
  const flower=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0v14" stroke="#2E9C5B" stroke-width="3"/>${[0,72,144,216,288].map(a=>`<circle cx="${(7*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(7*Math.sin(a*Math.PI/180)).toFixed(1)}" r="6" fill="${c}"/>`).join('')}<circle r="4.5" fill="#FFC93C"/></g>`;
  const bed=(x,y)=>[['#F2668B',-26,4],['#fff',-8,-4],['#8B6BE0',10,3],['#F2668B',28,-3]].map(([c,dx,dy])=>flower(x+dx,y+dy,c)).join('');
  const bush=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="34" ry="20" fill="#5CC46F"/><ellipse cx="-16" cy="-8" rx="18" ry="14" fill="#6FD07F"/><circle cx="10" cy="-6" r="4" fill="#F2668B"/><circle cx="-6" cy="2" r="4" fill="#fff"/></g>`;
  const cloud=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="0" cy="0" rx="46" ry="20"/><circle cx="-18" cy="-12" r="20"/><circle cx="14" cy="-18" r="24"/></g>`;
  return `<g opacity=".95">${cloud(700,40,1)}${cloud(1080,60,.8)}${cloud(560,82,.6)}
   <circle cx="1310" cy="52" r="34" fill="#FFD95A"/>
   ${house(400,170,'#FFF3D6','#F2668B',.95)}${house(740,170,'#E7F7FF','#3E9BE8',.95)}${house(1080,170,'#FFE9F0','#8B6BE0',.95)}
   ${tree(1545,330,.9)}${pine(1560,560,1)}${tree(1540,770,.85,'#4CBF6A')}
   ${tree(70,560,.9,'#4CBF6A')}${pine(60,330,.9)}${bed(80,770)}
   <ellipse cx="1470" cy="268" rx="78" ry="34" fill="#7CC8F2"/><ellipse cx="1450" cy="260" rx="40" ry="12" fill="#fff" opacity=".35"/>
   <g transform="translate(1440 210)"><rect x="-26" y="-6" width="52" height="8" rx="3" fill="#B7793F"/><rect x="-26" y="-18" width="52" height="7" rx="3" fill="#B7793F"/><rect x="-22" y="2" width="5" height="12" fill="#8A5A2B"/><rect x="17" y="2" width="5" height="12" fill="#8A5A2B"/></g>
   ${tree(1370,305,.7)}${bed(1520,215)}
   ${bed(400,725)}${bed(740,725)}${bed(1080,725)}
   ${bush(520,505)}${bush(860,505)}${bush(1200,505)}
   ${tree(520,392,.65)}${tree(860,392,.65,'#4CBF6A')}${tree(1200,392,.65)}
   ${bed(400,275)}${bed(740,275)}${bed(1080,275)}</g>`}
function map(){const s=screen('Healthy Town','map');
  const d=ROAD;
  s.append(h(`<svg class="road" viewBox="0 0 1600 808"><path d="M-20 130 Q300 70 640 118 T1240 104 T1620 120 V140 H-20z" fill="#94D27C"/><path d="${d}" fill="none" stroke="#E8D3A0" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#F3E2B8" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="18 22" stroke-linecap="round" stroke-linejoin="round"/>${deco()}</svg>`));
  s.append(h(`<div class="maptitle">Healthy Town</div>`));
  s.append(h(`<img class="mapbadge ${S.badge?'':'off'}" src="img/badge.webp" alt="Healthy Hero badge">`));
  const nowI=STATIONS.findIndex(x=>!S.done[x.id]);
  STATIONS.forEach((st,i)=>{const [x,y]=SPOTS[i];const lk=!unlocked(i);
    const ph=st.thumb?`<span class="ph" style="background-image:url(${st.thumb});background-position:${st.pos||'center'}"></span>`:st.id==='lsm'?`<span class="ph" style="background:#E7F7FF;display:grid;place-items:center">${kidSVG('star')}</span>`:`<span class="ph" style="background:radial-gradient(circle at 30% 30%,#9BE38A,#3FB66B);display:grid;place-items:center"><svg viewBox="0 0 24 24" style="width:70px">${IC.heart}</svg></span>`;
    const b=h(`<button class="st ${lk?'locked':''} ${i===nowI&&!lk?'now':''}" style="left:${x}px;top:${y}px" aria-label="${i+1}. ${st.name}">${ph}<span class="num">${i+1}</span>${S.done[st.id]?`<span class="ok">${ic('star')}</span>`:''}${lk?`<span class="lock">${ic('lock')}</span>`:''}<span class="lab">${st.name}</span></button>`);
    b.onclick=()=>{if(lk){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');sfx.soft();return}openStation(i)};s.append(b)});
  if(!map.greeted){map.greeted=true;later(()=>say('Welcome to Healthy Town!'),300)}
}
function openStation(i){const st=STATIONS[i];const s=screen(`${i+1} · ${st.name}`);st.run(s,()=>finish(i),i)}

/* ---------------- STATION 1: Meet the Healthy Habits ---------------- */
async function st1(s,done){const r=RUN;
  const sc=h(`<div class="scene kb" style="left:40px;top:30px;width:1000px;height:563px"><img class="full" alt=""></div>`);s.append(sc);
  const side=h(`<div style="position:absolute;left:1070px;top:60px;width:500px;display:flex;flex-direction:column;gap:26px"></div>`);s.append(side);
  const dots=h(`<div class="dots"></div>`);s.append(dots);
  const setDots=(n,k)=>{dots.innerHTML='';for(let j=0;j<n;j++)dots.append(h(`<i class="${j<=k?'on':''}"></i>`))};
  /* round 1: watch → listen (command, then "I …") → repeat */
  for(let k=0;k<HABITS.length;k++){if(!alive(r))return;const x=HABITS[k];setDots(5,k);
    sc.querySelector('img').src=x.img;side.innerHTML='';
    const c=sayBox(x.cmd,'cmd',0,0),m=sayBox(x.me,'me',0,0);c.style.position=m.style.position='relative';side.append(c);
    await wait(500);await say(x.cmd);if(!alive(r))return;side.append(m);await wait(300);await say(x.me);if(!alive(r))return;
    await speak({img:x.img,model:x.me});}
  /* round 2: picture only → the child says it */
  if(!alive(r))return;side.innerHTML='';await say('Now you say it!');
  const order=shuffle(HABITS);
  for(let k=0;k<order.length;k++){if(!alive(r))return;setDots(5,k);sc.querySelector('img').src=order[k].img;await wait(400);await speak({img:order[k].img,model:order[k].me,own:true})}
  if(alive(r))done();
}

/* ---------------- STATION 2: Brush Your Teeth ---------------- */
const SVG_BRUSH=`<svg viewBox="0 0 300 80"><rect x="70" y="30" width="230" height="26" rx="13" fill="#3E9BE8" stroke="#2774BD" stroke-width="4"/><circle cx="270" cy="43" r="6" fill="#FFC93C"/><rect x="4" y="22" width="80" height="40" rx="10" fill="#fff" stroke="#9BB8D6" stroke-width="4"/><path d="M14 22V6M26 22V4M38 22V6M50 22V4M62 22V6M74 22V6" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M14 22V6M26 22V4M38 22V6M50 22V4M62 22V6M74 22V6" stroke="#C6DDF2" stroke-width="3" stroke-linecap="round"/></svg>`;
const SVG_COMB=`<svg viewBox="0 0 300 120"><rect x="20" y="20" width="260" height="34" rx="12" fill="#F2668B" stroke="#C9466A" stroke-width="4"/>${Array.from({length:16},(_,i)=>`<rect x="${30+i*15.5}" y="50" width="8" height="50" rx="4" fill="#F2668B" stroke="#C9466A" stroke-width="2"/>`).join('')}</svg>`;
const SVG_SPOON=`<svg viewBox="0 0 300 120"><ellipse cx="70" cy="60" rx="58" ry="40" fill="#D7DEE8" stroke="#8C98AA" stroke-width="5"/><ellipse cx="62" cy="52" rx="24" ry="14" fill="#fff" opacity=".7"/><rect x="120" y="50" width="170" height="20" rx="10" fill="#D7DEE8" stroke="#8C98AA" stroke-width="5"/></svg>`;
function mouthSVG(){const up=[],lo=[];
  for(let i=0;i<8;i++){const x=150+i*58;up.push(`<path class="tooth" d="M${x} 196 h52 v62 q0 18 -18 18 h-16 q-18 0 -18 -18z" fill="#fff" stroke="#C9D3E0" stroke-width="4"/>`)}
  for(let i=0;i<7;i++){const x=178+i*58;lo.push(`<path class="tooth" d="M${x} 404 h52 v-56 q0 -18 -18 -18 h-16 q-18 0 -18 18z" fill="#fff" stroke="#C9D3E0" stroke-width="4"/>`)}
  return `<svg viewBox="0 0 760 560"><path d="M60 230 Q380 40 700 230 Q680 470 380 500 Q80 470 60 230z" fill="#E25B6E" stroke="#A8344A" stroke-width="10"/>
  <path d="M110 250 Q380 120 650 250 Q630 430 380 450 Q130 430 110 250z" fill="#7A1F33"/><path d="M130 190 Q380 150 630 190 L630 230 Q380 200 130 230z" fill="#F48BA0"/><path d="M140 420 Q380 450 620 420 L620 390 Q380 420 140 390z" fill="#F48BA0"/>
  <ellipse cx="380" cy="330" rx="130" ry="46" fill="#E46A84"/>${up.join('')}${lo.join('')}<g class="dirt"></g></svg>`}
async function st2(s,done){const r=RUN;
  /* A: find the toothbrush */
  const opts=shuffle([['brush',SVG_BRUSH],['comb',SVG_COMB],['spoon',SVG_SPOON]]);
  const row=h(`<div style="position:absolute;left:0;right:0;top:120px;display:flex;justify-content:center;gap:60px"></div>`);s.append(row);
  const sc=h(`<div class="scene" style="left:600px;top:470px;width:400px;height:225px"><img class="full" src="img/brush.webp" alt=""></div>`);
  let found;const p=new Promise(res=>found=res);
  opts.forEach(([k,svg])=>{const b=h(`<button class="pick" style="width:380px;height:260px;display:grid;place-items:center" aria-label="${k}">${svg}</button>`);
    b.onclick=()=>{if(k==='brush'){b.classList.add('good');sfx.ding();found()}else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');sfx.soft();say('Find the toothbrush!');const g=row.querySelector('[aria-label=brush]');g.classList.add('pulse');later(()=>g.classList.remove('pulse'),2400)}};row.append(b)});
  later(()=>say('Find the toothbrush!'),300);
  await p;if(!alive(r))return;await burst('Great job!');if(!alive(r))return;
  await speak({img:'img/brush.webp',model:'Brush your teeth!'});if(!alive(r))return;
  /* B: brush the teeth */
  s.innerHTML='';
  const mw=h(`<div class="mouthwrap">${mouthSVG()}</div>`);s.append(mw);const meter=h(`<div class="meter"><i></i></div>`);s.append(meter);
  const cur=h(`<div class="brush-cursor" style="opacity:0">${SVG_BRUSH}</div>`);s.append(cur);
  const tip=h(`<div class="say cmd" style="left:40px;top:40px;width:390px;font-size:38px"><span class="spk">${ic('spk')}</span><span>Brush your teeth!</span></div>`);tip.onclick=()=>say('Brush your teeth!');s.append(tip);
  const svg=mw.querySelector('svg'),dg=svg.querySelector('.dirt');
  const spots=[];const teeth=[...svg.querySelectorAll('.tooth')];
  teeth.forEach((t,i)=>{const bb=t.getBBox();const n=i%2?1:2;for(let j=0;j<n;j++){const cx=bb.x+10+Math.random()*(bb.width-20),cy=bb.y+14+Math.random()*(bb.height-28);
    const e=document.createElementNS('http://www.w3.org/2000/svg','ellipse');e.setAttribute('cx',cx);e.setAttribute('cy',cy);e.setAttribute('rx',14+Math.random()*6);e.setAttribute('ry',11+Math.random()*5);e.setAttribute('fill',pick(['#C9A13B','#B8893A','#D8B85A','#9C7A3A']));dg.append(e);spots.push({e,cx,cy,life:1})}});
  const total=spots.length;let clean=0,half=false,fin=false,last=null,busy=false;
  const toSvg=ev=>{const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())};
  function scrub(ev,amt){if(busy||fin)return;const q=toSvg(ev);const L=local(ev,s);cur.style.left=L.x+'px';cur.style.top=L.y+'px';cur.style.opacity=1;
    if(Math.random()<.25){const f=h(`<div class="foam" style="left:${L.x-20}px;top:${L.y-20}px"></div>`);s.append(f);setTimeout(()=>f.remove(),1400)}
    spots.forEach(o=>{if(o.life<=0)return;if(Math.hypot(q.x-o.cx,q.y-o.cy)<48){o.life-=amt;o.e.setAttribute('opacity',Math.max(0,o.life));if(o.life<=0){clean++;if(clean%3===0)tone(900+clean*20,.08,'sine',.1)}}});
    meter.firstChild.style.width=(100*clean/total)+'%';
    if(!half&&clean>=total/2){half=true;busy=true;cur.style.opacity=0;(async()=>{await speak({img:'img/brush.webp',model:'I brush my teeth.'});busy=false})()}
    if(clean>=total-1&&!fin){fin=true;cur.style.opacity=0;spots.forEach(o=>{o.life=0;o.e.setAttribute('opacity',0)});meter.firstChild.style.width='100%';end()}}
  /* a lone spot is hard to find: after a quiet moment the dirty spots blink */
  const hintT=setInterval(()=>{if(!alive(r)||fin){clearInterval(hintT);return}if(!last)spots.forEach(o=>{if(o.life>0)o.e.animate([{opacity:o.life},{opacity:.15},{opacity:o.life}],{duration:700})})},6000);
  mw.addEventListener('pointerdown',ev=>{ev.preventDefault();try{mw.setPointerCapture(ev.pointerId)}catch(e){}last={x:ev.clientX,y:ev.clientY};scrub(ev,.25)});
  mw.addEventListener('pointermove',ev=>{if(!last)return;const d=Math.hypot(ev.clientX-last.x,ev.clientY-last.y);last={x:ev.clientX,y:ev.clientY};scrub(ev,Math.min(.35,d/90))});
  const up=()=>{last=null;cur.style.opacity=0};mw.addEventListener('pointerup',up);mw.addEventListener('pointercancel',up);
  later(()=>say('Brush your teeth!'),400);
  async function end(){await burst('Great job!');if(!alive(r))return;
    /* C: picture only → independent sentence */
    await speak({img:'img/brush.webp',model:'I brush my teeth.',own:true});if(alive(r))done()}
}

/* ---------------- STATION 3: Wash Your Hands ---------------- */
const SVG_TAP=`<svg viewBox="0 0 200 200"><rect x="20" y="40" width="40" height="120" rx="10" fill="#C9D3E0" stroke="#7D8AA0" stroke-width="6"/><path d="M60 70h70q40 0 40 40v20h-34v-14q0-12-12-12H60z" fill="#DCE3EE" stroke="#7D8AA0" stroke-width="6" stroke-linejoin="round"/><rect x="74" y="34" width="40" height="22" rx="8" fill="#3E9BE8" stroke="#2774BD" stroke-width="5"/><path d="M152 150q-8 16 0 26q8-10 0-26z" fill="#5BB8FF"/></svg>`;
const SVG_SOAP=`<svg viewBox="0 0 200 200"><rect x="40" y="70" width="120" height="120" rx="26" fill="#FFD84D" stroke="#D99E0B" stroke-width="6"/><rect x="82" y="40" width="36" height="34" rx="6" fill="#8B6BE0" stroke="#6A4DC0" stroke-width="5"/><path d="M100 40V22h40v12" fill="none" stroke="#6A4DC0" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="85" cy="120" r="16" fill="#fff" opacity=".8"/><circle cx="118" cy="146" r="11" fill="#fff" opacity=".8"/><circle cx="124" cy="108" r="7" fill="#fff" opacity=".8"/></svg>`;
function handsBox(s){const hb=h(`<div class="hands"><img class="dirty" src="img/hands-dirty.webp" alt=""><img class="clean" src="img/hands-clean.webp" alt=""><div class="water"></div></div>`);s.append(hb);return hb}
async function washGame(s,r,full){
  const hb=handsBox(s);const tap=h(`<button class="tool obj pick" style="left:140px;top:120px" aria-label="water">${SVG_TAP}</button>`),soap=h(`<button class="tool obj pick" style="left:1250px;top:300px" aria-label="soap">${SVG_SOAP}</button>`);s.append(tap,soap);
  const water=hb.querySelector('.water'),cleanI=hb.querySelector('.clean');let bubs=[];
  const waitTap=(btn,line)=>new Promise(res=>{[tap,soap].forEach(b=>{b.classList.toggle('dim',b!==btn);b.classList.remove('pulse')});btn.classList.add('pulse');say(line);btn.onclick=()=>{btn.onclick=null;btn.classList.remove('pulse');res()}});
  const addBubbles=n=>{for(let i=0;i<n;i++){const z=30+Math.random()*60;const b=h(`<div class="bub" style="width:${z}px;height:${z}px;left:${80+Math.random()*440}px;top:${120+Math.random()*360}px"></div>`);hb.append(b);bubs.push(b)}};
  if(full){await waitTap(tap,'Water!');if(!alive(r))return;water.classList.add('on');tone(220,.6,'sine',.05);await wait(1600);water.classList.remove('on')}
  await waitTap(soap,'Soap!');if(!alive(r))return;sfx.pop();addBubbles(10);
  /* rub: scrub on the hands (or tap them) */
  [tap,soap].forEach(b=>b.classList.add('dim'));await say('Rub, rub, rub!');
  await new Promise(res=>{let p=0,last=null;const step=d=>{p=Math.min(1,p+d);cleanI.style.opacity=(p*.7).toFixed(2);if(Math.random()<.3)addBubbles(1);if(p>=1){hb.onpointermove=hb.onpointerdown=null;res()}};
    hb.onpointerdown=ev=>{last={x:ev.clientX,y:ev.clientY};step(.06);try{hb.setPointerCapture(ev.pointerId)}catch(e){}};
    hb.onpointermove=ev=>{if(!last)return;const d=Math.hypot(ev.clientX-last.x,ev.clientY-last.y);last={x:ev.clientX,y:ev.clientY};step(d/2200)};
    hb.onpointerup=()=>{last=null}});
  if(!alive(r))return;
  await waitTap(tap,'Water!');if(!alive(r))return;water.classList.add('on');tone(220,.6,'sine',.05);bubs.forEach(b=>b.style.opacity=0);cleanI.style.opacity=1;await wait(1600);water.classList.remove('on');bubs.forEach(b=>b.remove());
  tap.remove();soap.remove();return hb}
async function st3(s,done){const r=RUN;
  const hb0=handsBox(s);await wait(400);
  await speak({img:'img/hands-dirty.webp',model:'My hands are dirty.'});if(!alive(r))return;hb0.remove();
  await washGame(s,r,true);if(!alive(r))return;
  await burst('Great job!');if(!alive(r))return;
  await speak({img:'img/wash.webp',model:'I wash my hands.'});if(!alive(r))return;
  await speak({img:'img/hands-clean.webp',model:'My hands are clean.'});if(!alive(r))return;
  /* role play (Track 26, Keeping Clean): Mum asks, the child answers as Sam "OK, Mum!" */
  s.innerHTML='';const sc=h(`<div class="scene" style="left:300px;top:30px;width:1000px;height:563px"><img class="full" src="img/hands-dirty.webp" alt="" style="object-fit:contain;background:#BFE6FF"></div>`);s.append(sc);
  const b=sayBox(`${T26.mum1} ${T26.mum2}`,'cmd',220,610);b.onclick=()=>sayAll([T26.mum1,T26.mum2]);s.append(b);
  await sayAll([T26.mum1,T26.mum2]);if(!alive(r))return;
  await speak({img:'img/hands-dirty.webp',model:T26.sam,who:'kid',head:'You are Sam!'});if(!alive(r))return;
  s.innerHTML='';await washGame(s,r,false);if(!alive(r))return;await say(T26.mum3);if(!alive(r))return;
  await speak({img:'img/hands-clean.webp',model:'My hands are clean.',own:true});if(alive(r))done()}

/* ---------------- STATION 4: Healthy Food (drag or tap) ---------------- */
async function st4(s,done){const r=RUN;
  const plate=h(`<div class="plate"></div>`);s.append(plate);
  const tip=sayBox('Fill your plate!','cmd',40,30);s.append(tip);
  const home=[[90,170],[90,380],[300,560],[1320,170],[1320,380],[1110,560]];
  const slots=[[620,210],[820,190],[560,380],[790,400],[690,520],[700,300]];
  let placed=0;const doneBtn=h(`<button class="btn next" style="display:none">${ic('check')} Done</button>`);s.append(doneBtn);
  shuffle(FOODS).forEach((f,i)=>{const [x,y]=home[i];const e=h(`<div class="food" style="left:${x}px;top:${y}px" role="button" aria-label="${f.id}"><img src="img/food-${f.id}.webp" alt="${f.id}"></div>`);s.append(e);
    let st=null;
    const place=()=>{const [px,py]=slots[placed++];e.classList.add('on');e.style.left=px+'px';e.style.top=py+'px';e.style.width='170px';e.style.height='150px';e.dataset.on=1;sfx.ding();say(f.t);
      if(placed>=4)doneBtn.style.display='';if(placed===FOODS.length)later(()=>doneBtn.click(),1600)};
    e.addEventListener('pointerdown',ev=>{if(e.dataset.on)return;ev.preventDefault();const L=local(ev,s);st={x:L.x,y:L.y,ox:parseFloat(e.style.left),oy:parseFloat(e.style.top),moved:false};try{e.setPointerCapture(ev.pointerId)}catch(_){}e.style.zIndex=10});
    e.addEventListener('pointermove',ev=>{if(!st)return;const L=local(ev,s);const dx=L.x-st.x,dy=L.y-st.y;if(Math.hypot(dx,dy)>10)st.moved=true;e.style.left=(st.ox+dx)+'px';e.style.top=(st.oy+dy)+'px';const c=Math.hypot(st.ox+dx+95-810,st.oy+dy+85-390)<300;plate.classList.toggle('hot',c)});
    const up=()=>{if(!st)return;const s0=st;st=null;plate.classList.remove('hot');e.style.zIndex='';
      const L={x:parseFloat(e.style.left)+95,y:parseFloat(e.style.top)+85};
      if(!s0.moved||Math.hypot(L.x-810,L.y-390)<300)place();else{e.style.left=s0.ox+'px';e.style.top=s0.oy+'px'}};
    e.addEventListener('pointerup',up);e.addEventListener('pointercancel',()=>{if(st){e.style.left=st.ox+'px';e.style.top=st.oy+'px';st=null}})});
  later(()=>say('Fill your plate!'),300);
  await new Promise(res=>doneBtn.onclick=()=>{doneBtn.onclick=null;res()});if(!alive(r))return;
  await burst('Great job!');if(!alive(r))return;
  await speak({img:'img/food.webp',model:'I eat healthy food.'});if(!alive(r))return;
  await speak({img:'img/food.webp',model:'I eat healthy food.',own:true});if(alive(r))done()}

/* ---------------- STATION 5: Sleep Well ---------------- */
async function st5(s,done){const r=RUN;
  const room=h(`<div class="room"><img src="img/sleep1.webp" alt=""><div class="night"></div></div>`);s.append(room);
  const img=room.querySelector('img'),night=room.querySelector('.night');
  const hot=(x,y,w,hh,line)=>new Promise(res=>{const e=h(`<button class="hot" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%" aria-label="${line}"></button>`);room.append(e);say(line);e.onclick=()=>{e.remove();sfx.ding();res()}});
  await wait(300);await say("It's bedtime!");if(!alive(r))return;
  await hot(38,48,34,42,'Touch the pillow!');if(!alive(r))return;img.src='img/sleep2.webp';await wait(700);
  await hot(30,78,68,21,'Touch the blanket!');if(!alive(r))return;img.src='img/sleep3.webp';await wait(700);
  await hot(2,32,24,46,'Touch the lamp!');if(!alive(r))return;img.src='img/sleep4.webp';night.style.background='rgba(20,18,60,.25)';tone(440,.4,'sine',.08);
  await wait(500);await say('Good night!');await wait(200);await say('Sleep well!');if(!alive(r))return;
  await speak({img:'img/sleep4.webp',model:'I sleep well.'});if(!alive(r))return;
  await speak({img:'img/sleep4.webp',model:'I sleep well.',own:true});if(alive(r))done()}

/* ---------------- STATION 6: Let's Exercise! (TPR) ---------------- */
function moveScene(s){const kb=h(`<div class="kidbox" style="left:120px;top:30px;width:560px;height:660px;background:#fff;border-radius:40px;box-shadow:0 8px 0 rgba(44,42,74,.14)"></div>`);s.append(kb);
  const side=h(`<div style="position:absolute;left:740px;top:60px;width:800px;display:flex;flex-direction:column;gap:30px;align-items:flex-start"></div>`);s.append(side);
  return {kb,side,show(m){kb.innerHTML=kidSVG(m)}}}
const doneBtn=(side,label='We did it!')=>new Promise(res=>{const b=h(`<button class="btn">${ic('check')} ${label}</button>`);side.append(b);b.onclick=()=>{b.remove();sfx.ding();res()}});
async function st6(s,done){const r=RUN;const ms=moveScene(s);const head=h(`<div class="sphead" style="color:var(--purple-d)"></div>`);
  const rounds=[['Listen and move!',shuffle(MOVES)],['Say it and move!',shuffle(MOVES).slice(0,4)],['Look, say and move!',shuffle(MOVES).slice(0,4)]];
  for(let ri=0;ri<3;ri++){const [title,list]=rounds[ri];if(!alive(r))return;
    ms.side.innerHTML='';ms.side.append(head);head.textContent=title;ms.show('ready');await say(title);
    for(const m of list){if(!alive(r))return;ms.side.innerHTML='';ms.side.append(head);
      if(ri===0){ms.show(m.id);ms.side.append(sayBox(m.t,'cmd',0,0));ms.side.lastChild.style.position='relative';await say(m.t);if(m.x){await wait(150);await say(m.x)}await doneBtn(ms.side)}
      else if(ri===1){ms.show(m.id);await say(m.t);if(!alive(r))return;await speak({kid:m.id,model:m.t});if(!alive(r))return;await say('Now do it!');await doneBtn(ms.side)}
      else{ms.show(m.id);await wait(400);await speak({kid:m.id,model:m.t,own:true});if(!alive(r))return;ms.show(m.id);await say(m.t);await doneBtn(ms.side)}}}
  if(!alive(r))return;ms.show('good');ms.side.innerHTML='';
  await speak({kid:'good',model:'I exercise.'});if(!alive(r))return;
  await say('Exercise!');if(!alive(r))return;await speak({img:'img/exercise.webp',model:WE,head:'We exercise!'});if(!alive(r))return;
  await speak({img:'img/exercise.webp',model:GOOD});if(alive(r))done()}

/* ---------------- STATION 7: Listen, Say & Move! (no song file needed) ---------------- */
const R={timer:null,ctxT:0,bar:0,seq:[],bpm:96,paused:false,on:false,cb:null,ui:null};
function stopRhythm(){if(R.timer)clearInterval(R.timer);R.timer=null;R.on=false;R.paused=false;try{if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
/* seq: array of bars {line, pose, kind:'say'|'echo'|'do'|'look'}; 4 beats per bar; voice on beat 1, drums under it (ducked) */
function runRhythm(seq,bpm,onBar,onEnd){const a=actx();stopRhythm();R.seq=seq;R.bpm=bpm;R.bar=0;R.on=true;R.cb=onBar;R.end=onEnd;
  const spb=60/bpm;let beat=0;let t=(a?a.currentTime:0)+.3;const r=RUN;
  R.timer=setInterval(()=>{if(!a||R.paused||!alive(r))return;
    while(t<a.currentTime+.12){const bi=Math.floor(beat/4),inBar=beat%4;
      if(bi>=seq.length){const tt=t;stopRhythm();setTimeout(()=>{if(alive(r)&&onEnd)onEnd()},Math.max(0,(tt-a.currentTime)*1000));return}
      drum(inBar%2===0?'kick':'clap',t);drum('hat',t+spb/2);
      const delay=Math.max(0,(t-a.currentTime)*1000);const b=seq[bi];const ib=inBar;
      setTimeout(()=>{if(!alive(r)||!R.on)return;onBar(b,bi,ib)},delay);
      beat++;t+=spb}},25)}
function sayR(t){const go=()=>setTimeout(()=>{if(R.on&&!R.paused)say(t)},90);
  if(curA&&!curA.paused&&!curA.ended){const a=curA,prev=a.onended;a.onended=e=>{prev&&prev(e);go()}}else go()}
function pauseRhythm(p){R.paused=p;try{if(ac){p?ac.suspend():ac.resume()}}catch(e){}if(curA){try{p?curA.pause():curA.play()}catch(e){}}document.querySelector('#area .screen')?.classList.toggle('paused',p)}
function chant(kind){/* original chant built only from the target expressions */
  const B=[];const add=(o)=>B.push(o);
  if(kind==='C'){add({line:READY,pose:'ready',kind:'say'});add({pose:'ready',kind:'echo',echo:READY});
    MOVES.forEach(m=>{add({line:m.t,pose:m.id,kind:'say',still:true});add({pose:m.id,kind:'echo',echo:m.t,still:true});add({line:COUNT,pose:m.id,kind:'do'});add({pose:m.id,kind:'do'})});
    add({line:GOOD,pose:'good',kind:'say'});add({pose:'good',kind:'echo',echo:GOOD})}
  if(kind==='learn'){add({line:READY,pose:'ready',kind:'say'});add({pose:'ready',kind:'echo',echo:READY});
    MOVES.forEach(m=>{add({line:m.t,pose:m.id,kind:'say',still:true});add({pose:m.id,kind:'echo',echo:m.t,still:true});add({pose:m.id,kind:'do'});add({pose:m.id,kind:'do'})});add({line:GOOD,pose:'good',kind:'say'})}
  if(kind==='practise'){add({line:READY,pose:'ready',kind:'say'});MOVES.forEach(m=>{add({line:m.t,pose:m.id,kind:'say'});add({pose:m.id,kind:'do'})});add({line:GOOD,pose:'good',kind:'say'})}
  if(kind==='challenge'){add({line:READY,pose:'ready',kind:'say'});shuffle(MOVES).forEach(m=>{add({pose:m.id,kind:'look',still:true,echo:m.t});add({line:m.t,pose:m.id,kind:'do'});add({pose:m.id,kind:'do'})});add({line:GOOD,pose:'good',kind:'say'})}
  return B}
function rhythmUI(s,seq,bpm,onEnd){
  const ms=moveScene(s);ms.kb.style.top='0';ms.kb.style.height='640px';ms.side.style.top='0';
  const beatEl=h(`<div class="beat"><i></i><i></i><i></i><i></i></div>`),cue=h(`<div class="sphead" style="font-size:52px;min-height:76px;color:var(--purple-d)"></div>`),mic=h(`<div class="mic" style="width:150px;height:150px;opacity:.25"><span class="wave"></span><span class="wave w2"></span><svg class="mi" viewBox="0 0 24 24">${IC.mic}</svg></div>`);
  const ctl=h(`<div class="ctl"><button class="btn round orange pp" aria-label="Play">${ic('play')}</button><button class="btn round blue rp" aria-label="Replay the line">${ic('spk')}</button><button class="btn round purple rs" aria-label="Restart">${ic('replay')}</button></div>`);
  ms.side.append(cue,beatEl,mic,ctl);ms.show('ready');
  let started=false,lastLine=null,curPose=null;
  const onBar=(b,bi,ib)=>{beatEl.querySelectorAll('i').forEach((x,k)=>x.classList.toggle('on',k===ib));
    if(ib!==0)return;
    if(b.pose!==curPose||!b.still){ms.show(b.pose);curPose=b.pose}
    const k=ms.kb.querySelector('.kid');if(b.still)k.classList.add('still');
    k.style.animationPlayState='';k.querySelectorAll('*').forEach(e=>e.style.animationPlayState=b.still?'paused':'');
    mic.style.opacity=(b.kind==='echo'||b.kind==='look')?1:.25;mic.classList.toggle('live',b.kind==='echo'||b.kind==='look');
    cue.textContent=b.kind==='echo'?'Your turn!':b.kind==='look'?'Look and say!':b.kind==='do'?'Move!':'Listen!';
    if(b.line){lastLine=b.line;sayR(b.line)}else if(b.echo)lastLine=b.echo};
  const pp=ctl.querySelector('.pp');
  pp.onclick=()=>{if(!started){started=true;pp.innerHTML=ic('pause');runRhythm(seq,bpm,onBar,()=>{pp.innerHTML=ic('play');started=false;mic.style.opacity=.25;cue.textContent='';onEnd&&onEnd()});return}
    const p=!R.paused;pauseRhythm(p);pp.innerHTML=ic(p?'play':'pause')};
  ctl.querySelector('.rp').onclick=()=>{if(lastLine)say(lastLine)};
  ctl.querySelector('.rs').onclick=()=>{stopRhythm();hush();started=false;pp.innerHTML=ic('play');ms.show('ready');cue.textContent='';pp.click()};
  return ms}
function st7(s,done,idx){
  const tabs=[['A','Learn the Moves'],['B','Listen, Say & Do'],['C','Rhythm Challenge'],['D','Be the Teacher'],['E','Exercise Party']];if(SONG.audio)tabs.push(['♪','Song']);
  const T=h(`<div class="tabs"></div>`);s.append(T);const P=h(`<div class="panel"></div>`);s.append(P);
  const mark=k=>{S.s7[k]=1;save();paint();if(S.s7.E&&!S.done[STATIONS[idx].id]){later(done,600)}};
  const paint=()=>{T.innerHTML='';tabs.forEach(([k,n],i)=>{const b=h(`<button class="tab ${S.s7[k]?'done':''}"><b>${S.s7[k]?'✓':k}</b>${n}</button>`);b.onclick=()=>open(i);T.append(b)})};
  const open=i=>{RUN++;clearTimers();hush();stopRhythm();document.querySelectorAll('.spov').forEach(e=>e.remove());P.innerHTML='';T.querySelectorAll('.tab').forEach((b,j)=>b.classList.toggle('on',j===i));[stA,stB,stC,stD,stE,stSong][i](P,()=>mark(tabs[i][0]))};
  paint();open(0);
}
async function stA(P,ok){const r=RUN;const list=[{id:'ready',t:READY},...MOVES,{id:'good',t:GOOD}];let i=0;const ms=moveScene(P);ms.kb.style.top='0';ms.side.style.top='0';
  const show=async()=>{const m=list[i];ms.show(m.id);ms.side.innerHTML='';const b=sayBox(m.t,'cmd',0,0);b.style.position='relative';ms.side.append(b);
    const row=h(`<div class="ctl"><button class="btn white pv" ${i===0?'disabled':''}>◀</button><button class="btn pink yt">${ic('mic')} Your turn!</button><button class="btn nx">${ic('next')} Next</button></div>`);ms.side.append(row);
    row.querySelector('.pv').onclick=()=>{i--;show()};row.querySelector('.nx').onclick=()=>{if(i<list.length-1){i++;show()}else ok()};
    row.querySelector('.yt').onclick=async()=>{await speak({kid:m.id,model:m.t});if(!alive(r))return;await say('Now do it!');ms.show(m.id)};
    await say(m.t);if(m.x){await wait(150);await say(m.x)}};
  later(show,200)}
async function stB(P,ok){const r=RUN;const ms=moveScene(P);ms.kb.style.top='0';ms.side.style.top='0';
  for(const m of MOVES){if(!alive(r))return;ms.side.innerHTML='';ms.show(m.id);await say(m.t);if(!alive(r))return;
    await speak({kid:m.id,model:m.t});if(!alive(r))return;ms.show(m.id);await say('Now do it!');if(m.x)await say(m.x);await doneBtn(ms.side,'Done!')}
  if(alive(r)){ok();burst('Great job!')}}
function stC(P,ok){rhythmUI(P,chant('C'),96,ok);const n=h(`<div style="position:absolute;left:740px;top:560px;width:780px;font-size:24px;color:var(--muted);font-weight:700">An original chant (not the book song): listen on beat 1, say it back when the microphone glows, then move. Drums are made in the browser.</div>`);P.append(n)}
async function stD(P,ok){const r=RUN;const ms=moveScene(P);ms.kb.style.top='0';ms.side.style.top='0';const list=shuffle(MOVES).slice(0,5);
  for(const m of list){if(!alive(r))return;ms.side.innerHTML='';ms.show(m.id);ms.kb.querySelectorAll('*').forEach(e=>e.style.animationPlayState='paused');
    ms.side.append(h(`<div class="sphead" style="color:var(--purple-d)">Be the teacher!</div>`));await wait(300);await say('Be the teacher!');
    await speak({kid:m.id,model:m.t,own:true});if(!alive(r))return;ms.show(m.id);await say(m.t);await doneBtn(ms.side,'Done!')}
  if(alive(r)){ok();burst('Great job!')}}
function stE(P,ok){let mode='learn';const M=h(`<div class="modes" style="position:absolute;left:740px;top:560px"></div>`);
  const cfg={learn:['Learn',80],practise:['Practise',100],challenge:['Challenge',96]};
  const build=()=>{P.innerHTML='';rhythmUI(P,chant(mode),cfg[mode][1],ok);M.innerHTML='';Object.entries(cfg).forEach(([k,[n]])=>{const b=h(`<button class="mode ${k===mode?'on':''}">${n}</button>`);b.onclick=()=>{stopRhythm();hush();mode=k;build()};M.append(b)});P.append(M)};
  build()}
function stSong(P,ok){/* only when SONG.audio is set: authorised song with move cues */
  const ms=moveScene(P);ms.kb.style.top='0';ms.side.style.top='0';const a=new Audio(SONG.audio);let i=0;
  const b=h(`<div class="ctl"><button class="btn round orange">${ic('play')}</button></div>`);ms.side.append(b);
  b.firstChild.onclick=()=>{if(a.paused){hush();a.play();b.firstChild.innerHTML=ic('pause')}else{a.pause();b.firstChild.innerHTML=ic('play')}};
  a.ontimeupdate=()=>{while(i<SONG.cues.length&&a.currentTime>=SONG.cues[i].t){ms.show(SONG.cues[i].move);i++}};a.onended=ok}

/* ---------------- STATION 8: Healthy Habits Adventure ---------------- */
async function st8(s,done){const r=RUN;
  const sc=h(`<div class="scene" style="left:40px;top:30px;width:1100px;height:619px"><img class="full" alt=""></div>`);s.append(sc);const img=sc.querySelector('img');
  const side=h(`<div style="position:absolute;left:1170px;top:40px;width:400px;display:flex;flex-direction:column;gap:24px;align-items:center"></div>`);s.append(side);
  const task=(html,good)=>new Promise(res=>{side.innerHTML='';html.forEach(([k,inner,ok])=>{const b=h(`<button class="pick" style="width:300px;height:160px;display:grid;place-items:center">${inner}</button>`);
    b.onclick=()=>{if(ok){b.classList.add('good');sfx.ding();res()}else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');sfx.soft();say(good)}};side.append(b)})});
  img.src='img/sleep1.webp';await wait(300);await say("Let's help!");if(!alive(r))return;
  /* 1 bathroom */
  img.src='img/brush.webp';await say('Find the toothbrush!');
  await task(shuffle([['b',SVG_BRUSH,true],['c',SVG_COMB,false],['s',SVG_SPOON,false]]),'Find the toothbrush!');if(!alive(r))return;
  await speak({img:'img/brush.webp',model:'I brush my teeth.',own:true});if(!alive(r))return;
  /* 2 wash */
  img.src='img/wash.webp';await say('Soap!');
  await task(shuffle([['s',`<div style="width:140px;height:140px">${SVG_SOAP}</div>`,true],['c',SVG_COMB,false]]),'Soap!');if(!alive(r))return;
  await speak({img:'img/wash.webp',model:'I wash my hands.',own:true});if(!alive(r))return;
  /* 3 kitchen */
  img.src='img/food.webp';await say('Fill your plate!');
  for(let k=0;k<2;k++){await task(shuffle(FOODS).slice(0,2).map(f=>[f.id,`<img src="img/food-${f.id}.webp" alt="" style="width:200px;height:140px;object-fit:contain">`,true]),'Fill your plate!');if(!alive(r))return}
  await speak({img:'img/food.webp',model:'I eat healthy food.',own:true});if(!alive(r))return;
  /* 4 park */
  img.src='img/exercise.webp';side.innerHTML='';const kb=h(`<div style="width:300px;height:360px">${kidSVG('star')}</div>`);side.append(kb);await say("Let's star jump.");await doneBtn(side,'Done!');if(!alive(r))return;
  await speak({img:'img/exercise.webp',model:'I exercise.',own:true});if(!alive(r))return;
  /* 5 bedroom */
  img.src='img/sleep3.webp';side.innerHTML='';await say('Touch the lamp!');
  await new Promise(res=>{const e=h(`<button class="hot" style="position:absolute;left:42px;top:228px;width:264px;height:285px" aria-label="lamp"></button>`);s.append(e);e.onclick=()=>{e.remove();sfx.ding();res()}});if(!alive(r))return;
  img.src='img/sleep4.webp';await say('Good night!');
  await speak({img:'img/sleep4.webp',model:'I sleep well.',own:true});if(!alive(r))return;
  img.src='img/hero.webp';await speak({img:'img/hero.webp',model:COMBO});if(!alive(r))return;
  await speak({img:'img/hero.webp',model:'I am healthy.'});if(alive(r))done()}

/* ---------------- shared bits for the new stations ---------------- */
function hub(s,items,doneMap,onPick,title){/* big picture tiles + progress, used by Playground / Mystery Cards / Let's Talk */
  const n=items.filter(x=>doneMap[x.id]).length;
  s.append(h(`<div class="hubh"><span>${title}</span><span class="hubp">${items.map(x=>`<i class="${doneMap[x.id]?'on':''}"></i>`).join('')}<b>${n}/${items.length}</b></span></div>`));
  const g=h(`<div class="hubg" style="grid-template-columns:repeat(${Math.min(items.length,items.length===4?4:5)},1fr)"></div>`);s.append(g);
  items.forEach(x=>{const b=h(`<button class="hubt ${doneMap[x.id]?'done':''}"><span class="hi">${x.pic}</span><b>${x.name}</b>${doneMap[x.id]?`<span class="hok">${ic('check')}</span>`:''}</button>`);b.onclick=()=>onPick(x);g.append(b)})}
const habitPic=x=>`<img src="${x.img}" alt="">`;
function actPic(x){/* the habit picture "comes alive" (gentle zoom + sparkles) */return `<div class="actpic"><img src="${x.img}" alt=""><i></i><i></i><i></i></div>`}

/* ---------------- STATION: Habits Playground (the five habit games) ---------------- */
function stPlay(s,done,idx){
  const items=PLAY.map(g=>({id:g.id,name:g.name,pic:habitPic(HB[g.id]),g}));
  hub(s,items,S.play,x=>{const sub=screen(`${idx+1} · ${x.name}`);x.g.run(sub,()=>{const first=!S.play[x.id];S.play[x.id]=1;if(first){S.stars++;paintStars(true)}save();
      const all=PLAY.every(q=>S.play[q.id]);burst(pick(PRAISE)).then(()=>{if(all&&!S.done.play){openStation(idx);later(done,300)}else openStation(idx)})},idx)},'Habits Playground');
  later(()=>say('Choose a game!'),300)}

/* ---------------- STATION: Listen and Find (commands, then "I …" sentences) ---------------- */
async function stFind(s,done){const r=RUN;
  const head=h(`<div class="hubh"><span>Listen and find!</span><span class="hubp"></span></div>`);s.append(head);const prog=head.querySelector('.hubp');
  const row=h(`<div class="findrow"></div>`);s.append(row);
  const rounds=[...shuffle(HABITS).map(x=>({x,t:x.cmd})),...shuffle(HABITS).map(x=>({x,t:x.me}))];
  await say('Listen and find!');
  for(let k=0;k<rounds.length;k++){if(!alive(r))return;const {x,t}=rounds[k];
    prog.innerHTML=rounds.map((_,j)=>`<i class="${j<k?'on':''}"></i>`).join('');
    const opts=shuffle([x,...shuffle(HABITS.filter(o=>o!==x)).slice(0,2)]);row.innerHTML='';
    const rep=h(`<button class="btn blue round" aria-label="Listen again" style="position:absolute;left:40px;top:120px">${ic('spk')}</button>`);rep.onclick=()=>say(t);row.append(rep);
    await new Promise(res=>{opts.forEach(o=>{const b=h(`<button class="findc">${habitPic(o)}</button>`);
      b.onclick=async()=>{if(row.classList.contains('locked'))return;if(o===x){row.classList.add('locked');b.classList.add('good');sfx.ding();await wait(500);if(!alive(r))return;await speak({img:x.img,model:t,secs:5});row.classList.remove('locked');res()}
        else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');sfx.soft();await say('Listen!');await say(t)}};row.append(b)});
      later(()=>say(t),300)})}
  if(alive(r))done()}

/* ---------------- STATION: Listen and Do + Be the Teacher (TPR with the habits) ---------------- */
async function stDo(s,done){const r=RUN;
  const stage=h(`<div class="dostage"></div>`),side=h(`<div class="doside"></div>`);s.append(stage,side);
  const head=t=>{side.innerHTML=`<div class="sphead" style="color:var(--purple-d)">${t}</div>`};
  /* part 1: Mum/teacher gives the command – the child does it and says "I …" (less help as we go) */
  head('Listen and do!');await say('Listen and do!');
  const list=shuffle(HABITS);
  for(let k=0;k<list.length;k++){if(!alive(r))return;const x=list[k];stage.innerHTML=actPic(x);head('Listen and do!');
    const b=sayBox(x.cmd,'cmd',0,0);b.style.position='relative';side.append(b);await say(x.cmd);if(!alive(r))return;
    await doneBtn(side,'We did it!');if(!alive(r))return;
    await speak(k<2?{img:x.img,model:x.me}:{img:x.img,model:x.me,own:true})}
  /* part 2: Be the teacher – the child gives the command, the picture comes alive, a pupil answers */
  if(!alive(r))return;head('Be the teacher!');await say('Be the teacher!');
  for(const x of shuffle(HABITS).slice(0,3)){if(!alive(r))return;stage.innerHTML=`<div class="actpic wait"><img src="${x.img}" alt=""></div>`;
    await speak({img:x.img,model:x.cmd,own:true,head:'Be the teacher!',cue:'Be the teacher!',noCheck:true});if(!alive(r))return;
    stage.innerHTML=actPic(x);await say(x.cmd);if(!alive(r))return;await wait(200);await say(x.me,'kid');await wait(600)}
  if(alive(r))done()}

/* ---------------- STATION: Clean or Dirty? (sort, then wash and talk) ---------------- */
async function stClean(s,done){const r=RUN;
  const head=h(`<div class="hubh"><span>Clean or dirty?</span></div>`);s.append(head);
  const bins={dirty:h(`<button class="bin dirty" aria-label="dirty"><img src="img/hands-dirty.webp" alt=""><b>dirty</b></button>`),clean:h(`<button class="bin clean" aria-label="clean"><img src="img/hands-clean.webp" alt=""><b>clean</b></button>`)};
  s.append(bins.dirty,bins.clean);
  const cards=shuffle([['dirty','img/hands-dirty-l.webp'],['dirty','img/hands-dirty-r.webp'],['dirty','img/hands-dirty.webp'],['clean','img/hands-clean-l.webp'],['clean','img/hands-clean-r.webp'],['clean','img/hands-clean.webp']]);
  const tray=h(`<div class="tray"></div>`);s.append(tray);let sel=null,left=cards.length;
  await say('Clean or dirty?');
  await new Promise(res=>{
    const drop=(e,kind)=>{if(e.dataset.k===kind){e.remove();sfx.ding();say(kind==='dirty'?DIRTY:CLEAN);bins[kind].classList.add('bump');setTimeout(()=>bins[kind].classList.remove('bump'),500);sel=null;if(--left===0)later(res,1600)}
      else{e.classList.remove('shake','sel');void e.offsetWidth;e.classList.add('shake');sfx.soft();sel=null}};
    cards.forEach(([k,src])=>{const e=h(`<div class="hcard" role="button" data-k="${k}"><img src="${src}" alt=""></div>`);tray.append(e);
      let st=null;
      e.addEventListener('pointerdown',ev=>{ev.preventDefault();const L=local(ev,s),b=e.getBoundingClientRect(),sb=s.getBoundingClientRect(),kk=sb.width/s.offsetWidth;st={x:L.x,y:L.y,moved:false};try{e.setPointerCapture(ev.pointerId)}catch(_){}});
      e.addEventListener('pointermove',ev=>{if(!st)return;const L=local(ev,s);const dx=L.x-st.x,dy=L.y-st.y;if(Math.hypot(dx,dy)>12)st.moved=true;if(st.moved){e.style.transform=`translate(${dx}px,${dy}px)`;e.style.zIndex=9}});
      e.addEventListener('pointerup',ev=>{if(!st)return;const s0=st;st=null;e.style.transform='';e.style.zIndex='';
        if(!s0.moved){tray.querySelectorAll('.hcard').forEach(c=>c.classList.remove('sel'));e.classList.add('sel');sel=e;say(e.dataset.k==='dirty'?'Clean or dirty?':'Clean or dirty?');return}
        const L=local(ev,s);const hit=Object.entries(bins).find(([k,b])=>{const x=b.offsetLeft,y=b.offsetTop;return L.x>x&&L.x<x+b.offsetWidth&&L.y>y&&L.y<y+b.offsetHeight});if(hit)drop(e,hit[0])});
      e.addEventListener('pointercancel',()=>{st=null;e.style.transform=''})});
    Object.entries(bins).forEach(([k,b])=>b.onclick=()=>{if(sel)drop(sel,k);else say(k==='dirty'?DIRTY:CLEAN)})});
  if(!alive(r))return;
  /* two short scenes: after playing in the park, before eating */
  for(const scene of ['img/exercise.webp','img/food.webp']){if(!alive(r))return;s.innerHTML='';
    const sc=h(`<div class="scene" style="left:60px;top:40px;width:640px;height:360px"><img class="full" src="${scene}" alt=""></div>`);s.append(sc);
    const hb=h(`<div class="hands" style="left:760px;top:40px;width:560px;height:560px"><img class="dirty" src="img/hands-dirty.webp" alt=""></div>`);s.append(hb);await wait(500);
    await speak({img:'img/hands-dirty.webp',model:DIRTY,own:true});if(!alive(r))return;
    await say(T26.mum2);if(!alive(r))return;s.innerHTML='';
    await washGame(s,r,false);if(!alive(r))return;
    await speak({img:'img/wash.webp',model:'I wash my hands.',own:true});if(!alive(r))return;
    await speak({img:'img/hands-clean.webp',model:CLEAN,own:true})}
  if(alive(r))done()}

/* ---------------- STATION: Let's Talk (Track 23 and Track 26 as role-plays) ----------------
   level 1: model + repeat · level 2: picture cue, no model (Help) · level 3: roles change, the child leads. Nothing moves on by itself. */
function stTalk(s,done,idx){
  const items=[{id:'t23',name:'Commands',pic:`<div class="talkpic">${HABITS.slice(0,4).map(habitPic).join('')}</div>`,run:talk23},{id:'t26',name:'Keeping Clean',pic:habitPic({img:'img/hands-dirty.webp'}),run:talk26}];
  hub(s,items,S.talk,x=>{const sub=screen(`${idx+1} · ${x.name}`);x.run(sub,()=>{S.talk[x.id]=1;save();const all=items.every(q=>S.talk[q.id]);burst(pick(PRAISE)).then(()=>{if(all&&!S.done.talk){openStation(idx);later(done,300)}else openStation(idx)})})},"Let's Talk");
  later(()=>say("Let's talk!"),300)}
function bubbleRow(s){const box=h(`<div class="dlg"></div>`);s.append(box);return {box,add(who,text,side,pic){const b=h(`<div class="bub2 ${side}">${pic?`<span class="bp">${pic}</span>`:''}<span class="bn">${who}</span><span class="bt">${text}</span></div>`);box.append(b);b.scrollIntoView({block:'end'});while(box.children.length>4)box.firstChild.remove();return b}}}
async function talk23(s,ok){const r=RUN;const D=bubbleRow(s);
  const lines=[...HABITS.slice(0,4).map(x=>({cmd:x.cmd,re:x.me,x})),{cmd:'Exercise!',re:WE,x:HB.exercise}];
  for(let lvl=1;lvl<=3;lvl++){if(!alive(r))return;D.box.innerHTML='';
    if(lvl===3){await say('Now you are the teacher!')}
    for(const l of lines){if(!alive(r))return;
      if(lvl<3){D.add('Teacher',l.cmd,'l');await say(l.cmd);if(!alive(r))return;
        await speak(lvl===1?{img:l.x.img,model:l.re}:{img:l.x.img,model:l.re,own:true,head:'Your turn!',cue:'Your turn!'});if(!alive(r))return;D.add('You',l.re,'r')}
      else{await speak({img:l.x.img,model:l.cmd,own:true,head:'Now you are the teacher!',cue:'Your turn!',helpAfter:4000,noCheck:true});if(!alive(r))return;
        D.add('You',l.cmd,'l');D.add('Pupil',l.re,'r');await say(l.re,'kid');await wait(300)}}
    if(lvl<3){D.add('Teacher',GOOD,'l');await say(GOOD)}else{await speak({img:'img/exercise.webp',model:GOOD,own:true,head:'Now you are the teacher!',cue:'Your turn!',helpAfter:4000,noCheck:true})}}
  if(alive(r))ok()}
async function talk26(s,ok){const r=RUN;const D=bubbleRow(s);const mumPic='<img src="img/hands-dirty.webp" alt="">';
  for(let lvl=1;lvl<=3;lvl++){if(!alive(r))return;D.box.innerHTML='';
    if(lvl<3){D.add('Mum',`${T26.mum1} ${T26.mum2}`,'l');await sayAll([T26.mum1,T26.mum2]);if(!alive(r))return;
      await speak(lvl===1?{img:'img/hands-dirty.webp',model:T26.sam,who:'kid',head:'You are Sam!'}:{img:'img/hands-dirty.webp',model:T26.sam,who:'kid',own:true,head:'You are Sam!',cue:'Your turn!'});if(!alive(r))return;
      D.add('Sam',T26.sam,'r');sfx.whoosh();await wait(400);
      if(lvl===1){const t=s.querySelector('.dlg');t.style.visibility='hidden';await washGame(s,r,false);if(!alive(r))return;s.querySelectorAll('.hands').forEach(e=>e.remove());t.style.visibility=''}
      D.add('Mum',T26.mum3,'l');await say(T26.mum3);await wait(300)}
    else{await say('Now you are Mum!');if(!alive(r))return;
      await speak({img:'img/hands-dirty.webp',model:`${T26.mum1} ${T26.mum2}`,own:true,head:'Now you are Mum!',cue:'Your turn!',helpAfter:4000,noCheck:true});if(!alive(r))return;
      D.add('You',`${T26.mum1} ${T26.mum2}`,'l');D.add('Sam',T26.sam,'r');await say(T26.sam,'kid');if(!alive(r))return;
      await speak({img:'img/hands-clean.webp',model:T26.mum3,own:true,head:'Now you are Mum!',cue:'Your turn!',helpAfter:4000,noCheck:true});if(!alive(r))return;D.add('You',T26.mum3,'l')}}
  if(alive(r))ok()}

/* ---------------- STATION: Memory Match (6 or 10 cards) ---------------- */
function stMemory(s,done){
  const pickLvl=h(`<div class="lvl"><div class="sphead" style="color:var(--purple-d)">Find a pair!</div><div class="sprow"><button class="btn blue e">6 cards</button><button class="btn purple d">10 cards</button></div></div>`);s.append(pickLvl);
  say('Find a pair!');pickLvl.querySelector('.e').onclick=()=>play(3);pickLvl.querySelector('.d').onclick=()=>play(5);
  function play(n){const r=RUN;pickLvl.remove();const set=shuffle(HABITS).slice(0,n);const deck=shuffle([...set,...set]);
    const g=h(`<div class="cgrid" style="grid-template-columns:repeat(${n===3?3:5},${n===3?300:250}px)"></div>`);s.append(g);
    const tip=h(`<div class="memtip"><span class="mic" style="width:110px;height:110px"><span class="wave"></span><svg class="mi" viewBox="0 0 24 24">${IC.mic}</svg></span><b>Say it!</b></div>`);s.append(tip);
    let open=[],busy=false,pairs=0;
    deck.forEach(x=>{const e=h(`<button class="mcard" style="width:${n===3?300:250}px;height:${n===3?230:190}px"><div class="in"><div class="b"><svg viewBox="0 0 24 24">${IC.heart}</svg></div><div class="f"><img src="${x.img}" alt=""></div></div></button>`);e.dataset.id=x.id;
      e.onclick=async()=>{if(busy||e.classList.contains('open'))return;e.classList.add('open');sfx.whoosh();open.push(e);
        /* a quick chance to say it – no waiting, no judgement */
        const m=tip.querySelector('.mic');m.classList.add('live');tip.classList.add('on');later(()=>{m.classList.remove('live');tip.classList.remove('on')},2200);
        if(open.length<2)return;busy=true;const [a,b]=open;open=[];
        if(a.dataset.id===b.dataset.id){await wait(700);if(!alive(r))return;a.classList.add('done');b.classList.add('done');sfx.ding();
          await speak({img:HB[a.dataset.id].img,model:HB[a.dataset.id].me,own:true});if(!alive(r))return;busy=false;if(++pairs===n)done()}
        else{await wait(1300);if(!alive(r))return;a.classList.remove('open');b.classList.remove('open');busy=false}};g.append(e)})}}

/* ---------------- STATION: What's Missing? (3 pictures, then 5) ---------------- */
async function stMissing(s,done){const r=RUN;
  const head=h(`<div class="hubh"><span>What's missing?</span><span class="hubp"></span></div>`);s.append(head);
  const row=h(`<div class="misrow"></div>`);s.append(row);const bar=h(`<div class="meter" style="left:400px;top:640px;width:800px"><i></i></div>`);s.append(bar);
  const rounds=[3,3,5,5];
  for(let k=0;k<rounds.length;k++){if(!alive(r))return;head.querySelector('.hubp').innerHTML=rounds.map((_,j)=>`<i class="${j<k?'on':''}"></i>`).join('');
    const set=shuffle(HABITS).slice(0,rounds[k]);const miss=pick(set);row.innerHTML='';
    const cards=set.map(x=>{const e=h(`<div class="mis" style="width:${rounds[k]===3?380:270}px;height:${rounds[k]===3?290:210}px"><img src="${x.img}" alt=""><span class="cov"><svg viewBox="0 0 24 24">${IC.heart}</svg></span></div>`);row.append(e);return {x,e}});
    await say('Look!');if(!alive(r))return;
    const secs=rounds[k]===3?5:7;bar.firstChild.style.transition='none';bar.firstChild.style.width='100%';void bar.offsetWidth;bar.firstChild.style.transition=`width ${secs}s linear`;bar.firstChild.style.width='0';
    await wait(secs*1000);if(!alive(r))return;
    cards.forEach(c=>c.e.classList.add('hid'));sfx.whoosh();await wait(900);
    cards.forEach(c=>{if(c.x===miss){c.e.classList.add('q');c.e.querySelector('img').style.visibility='hidden'}c.e.classList.remove('hid')});
    await wait(500);await say("What's missing?");if(!alive(r))return;
    await speak({html:`<div class="qbig">?</div>`,model:miss.me,own:true,head:"What's missing?",cue:"What's missing?"});if(!alive(r))return;
    const m=cards.find(c=>c.x===miss);m.e.classList.remove('q');m.e.querySelector('img').style.visibility='';m.e.classList.add('found');sfx.ding();await wait(1200)}
  if(alive(r))done()}

/* ---------------- STATION: Mystery Cards (four kinds of cards; the child tries first, then can check) ---------------- */
function st9(s,done,idx){
  const cats=[
    {id:'habits',name:'Healthy habits',pic:habitPic(HB.brush),cards:()=>HABITS.map(x=>({img:x.img,t:x.me}))},
    {id:'commands',name:'Commands',pic:habitPic(HB.wash),cards:()=>HABITS.map(x=>({img:x.img,t:x.cmd,head:'Be the teacher!'}))},
    {id:'clean',name:'Clean and dirty',pic:habitPic({img:'img/hands-clean.webp'}),cards:()=>[{img:'img/hands-dirty.webp',t:DIRTY},{img:'img/hands-clean.webp',t:CLEAN},{img:'img/hands-dirty-l.webp',t:DIRTY},{img:'img/hands-clean-r.webp',t:CLEAN},{img:'img/wash.webp',t:'I wash my hands.'}]},
    {id:'moves',name:'Exercise moves',pic:`<span style="display:grid;place-items:center;height:100%;background:#E7F7FF">${kidSVG('star')}</span>`,cards:()=>shuffle(MOVES).slice(0,6).map(m=>({kid:m.id,t:m.t,head:'Be the teacher!'}))}];
  hub(s,cats,S.cards,c=>{const sub=screen(`${idx+1} · ${c.name}`);deal(sub,c)},'Mystery Cards');later(()=>say('Choose a card!'),300);
  function deal(s2,c){const r=RUN;const cards=shuffle(c.cards());const g=h(`<div class="cgrid" style="grid-template-columns:repeat(${cards.length>4?3:4},300px)"></div>`);s2.append(g);let left=cards.length,busy=false;
    cards.forEach(x=>{const front=x.kid?`<span style="display:grid;place-items:center;height:100%;background:#E7F7FF">${kidSVG(x.kid)}</span>`:`<img src="${x.img}" alt="">`;
      const e=h(`<button class="mcard"><div class="in"><div class="b"><svg viewBox="0 0 24 24">${IC.heart}</svg></div><div class="f">${front}</div></div></button>`);
      e.onclick=async()=>{if(busy||e.classList.contains('open'))return;busy=true;e.classList.add('open');sfx.whoosh();await wait(700);if(!alive(r))return;
        await speak(x.kid?{kid:x.kid,model:x.t,own:true,head:x.head}:{img:x.img,model:x.t,own:true,head:x.head});busy=false;e.classList.add('done');
        if(--left===0&&alive(r)){const first=!S.cards[c.id];S.cards[c.id]=1;if(first){S.stars++;paintStars(true)}save();burst(pick(PRAISE)).then(()=>{if(!S.done.cards){openStation(idx);later(done,300)}else openStation(idx)})}};g.append(e)});
    later(()=>say('Choose a card!'),300)}}

/* ---------------- STATION: Healthy Hero (final speaking challenge, self-reported) ---------------- */
async function st10(s,done){const r=RUN;const res=[];
  s.append(h(`<img src="img/hero.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.35">`));
  await wait(300);await say('Look and say!');
  const tasks=[
    ...shuffle(HABITS).map(x=>({img:x.img,o:{img:x.img,model:x.me,own:true,secs:8}})),
    ...shuffle(HABITS).slice(0,2).map(x=>({img:x.img,o:{img:x.img,model:x.cmd,own:true,secs:8,head:'Be the teacher!'}})),
    {img:'img/hands-dirty.webp',o:{img:'img/hands-dirty.webp',model:DIRTY,own:true,secs:8}},
    {img:'img/hands-clean.webp',o:{img:'img/hands-clean.webp',model:CLEAN,own:true,secs:8}},
    {img:'img/hands-dirty.webp',pre:[T26.mum1,T26.mum2],o:{img:'img/hands-dirty.webp',model:T26.sam,who:'kid',own:true,secs:8,head:'You are Sam!',cue:'Your turn!'}},
    ...shuffle(MOVES).slice(0,2).map(m=>({kid:m.id,o:{kid:m.id,model:m.t,own:true,secs:8,head:'Be the teacher!'}}))];
  for(const t of tasks){if(!alive(r))return;if(t.pre){await sayAll(t.pre);if(!alive(r))return}const o=await speak(t.o);res.push({img:t.img,kid:t.kid,hint:o.hint})}
  if(!alive(r))return;S.badge=true;S.hero=res.map(x=>x.hint?1:0);save();
  const e=h(`<div class="heroend"><div style="display:flex;flex-direction:column;align-items:center;gap:12px"><img class="bd" src="img/badge.webp" alt="Healthy Hero badge"><div class="ht">Healthy Hero!</div>
    <div class="sum">${res.map(x=>`<div>${x.kid?`<span style="display:grid;place-items:center;height:100%;background:#E7F7FF">${kidSVG(x.kid)}</span>`:`<img src="${x.img}" alt="">`}<em class="lb">${x.hint?'with help':'on my own'}</em></div>`).join('')}</div>
    <div style="font-size:20px;font-weight:700;color:var(--muted)">"on my own" = the child did not press Help. The site cannot hear or check speech.</div>
    <button class="btn orange" style="margin-top:8px">${ic('next')} OK</button></div></div>`);
  s.append(e);sfx.tada();burst('You are a Healthy Hero!');e.querySelector('.btn').onclick=()=>{e.remove();done()}}

/* ---------------- grown-ups ---------------- */
function grownups(){const m=h(`<div class="gu"><div class="box"><h2>Grown-ups</h2>
  <label><input type="checkbox" class="seat" ${S.seated?'checked':''}> Seated moves (no jumping or hopping: arms only)</label>
  <label><input type="checkbox" class="ua" ${S.unlockAll?'checked':''}> Open all stations (teacher)</label>
  <div style="color:var(--muted);font-size:22px">Nothing is recorded and no microphone is used. "I said it!" is the child's own choice: the site cannot check speech. Progress is kept only in this browser.</div>
  <div style="display:flex;gap:16px"><button class="btn pink rs">Reset progress</button><span class="sp"></span><button class="btn cl">${ic('check')} Close</button></div></div></div>`);
  $('#stage').append(m);m.querySelector('.seat').onchange=e=>{S.seated=e.target.checked;save()};m.querySelector('.ua').onchange=e=>{S.unlockAll=e.target.checked;save()};
  m.querySelector('.rs').onclick=()=>{if(m.querySelector('.rs').dataset.sure){const keep=S.sound;S=fresh();S.sound=keep;save();paintStars();m.remove();map();toast('Reset!')}else{m.querySelector('.rs').dataset.sure=1;m.querySelector('.rs').textContent='Tap again to reset'}};
  m.querySelector('.cl').onclick=()=>{m.remove();if(cur==='map')map()}}

/* ---------------- start ---------------- */
let cur='map';
$('#bHome').innerHTML=ic('home');$('#bFull').innerHTML=ic('full');$('#bGrown').innerHTML=ic('gear');$('#stars .si').innerHTML=ic('star');
const paintSound=()=>{$('#bSound').innerHTML=ic(S.sound?'son':'mute')};paintSound();paintStars();
$('#bHome').onclick=()=>{cur='map';map()};
$('#bSound').onclick=()=>{S.sound=!S.sound;save();paintSound();if(!S.sound)hush()};
$('#bGrown').onclick=grownups;
$('#bFull').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}};
/* one tap first: browsers only allow sound after a touch */
(function(){const s=screen('Healthy Town','map');s.style.background='linear-gradient(#BFE8FF,#A8DE8F)';
  const b=h(`<div style="position:absolute;inset:0;display:grid;place-items:center"><div style="display:flex;flex-direction:column;align-items:center;gap:30px"><img src="img/hero.webp" alt="" style="width:760px;border-radius:40px;box-shadow:0 10px 0 rgba(0,0,0,.12)"><button class="btn orange pulse" style="height:120px;font-size:56px;padding:0 60px">${ic('play')} Let's go!</button></div></div>`);
  s.append(b);b.querySelector('button').onclick=()=>{actx();map()}})();
