/* ================= body parts (Dream Adventure · Lessons 7–9) ================= */
const BP={
 head:{sg:'head',pl:'heads',n:1},ear:{sg:'ear',pl:'ears',n:2},eye:{sg:'eye',pl:'eyes',n:2},nose:{sg:'nose',pl:'noses',n:1},
 mouth:{sg:'mouth',pl:'mouths',n:1},arm:{sg:'arm',pl:'arms',n:2},hand:{sg:'hand',pl:'hands',n:2},fingers:{sg:'fingers',pl:'fingers',n:10},leg:{sg:'leg',pl:'legs',n:2}
};
const PARTS=Object.keys(BP);
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
/* Monty the Monster: 1 head, 3 eyes, 2 ears, 1 nose, 1 mouth, 4 arms, 4 hands, 2 legs */
const MONTY={head:1,eye:3,ear:2,nose:1,mouth:1,arm:4,hand:4,leg:2};
const many=(id,n)=>n===1?BP[id].sg:BP[id].pl;
const theW=id=>'the '+BP[id].sg;
const thatW=id=>id==='fingers'?'those are the fingers':"that's "+theW(id);
/* timers inside a round must die when the round changes (Next pressed quickly) */
const rlater=(api,fn,ms)=>later(()=>{if(!api.alive||api.alive())fn()},ms);
const yourW=id=>'your '+(['head','nose','mouth'].includes(id)?BP[id].sg:BP[id].pl);
const gotSent=id=>`I've got ${NUM[BP[id].n]} ${many(id,BP[id].n)}.`;
const wordSent=id=>cap(BP[id].sg)+'!';
const PIC=id=>`dream/img/${id}.webp`;
const pic=(id,cls='')=>`<img class="bp ${cls}" src="${PIC(id)}" alt="${BP[id]?BP[id].sg:id}" draggable="false">`;
function picBtn(id,size){const b=h(`<button class="ob" aria-label="${BP[id]?BP[id].sg:id}">${pic(id)}</button>`);if(size)b.style.setProperty('--s',size+'px');b.dataset.id=id;return b}
const SCH=['pencil','book','rubber','bag','ruler','crayon'];
const SCHW=k=>k==='bag'?'schoolbag':word(k);
function schBtn(k,size){const c=pick(CN);const b=h(`<button class="ob" aria-label="${SCHW(k)}">${obj(k,c)}</button>`);if(size)b.style.setProperty('--s',size+'px');b.dataset.id='school';b.dataset.k=k;return b}
const pairPic=id=>BP[id].n===2?`<span class="pair">${pic(id)}${pic(id,'flip')}</span>`:pic(id);
const montyImg=(pose='wave')=>`<img class="monty-img" src="dream/img/monty-${pose}.webp" alt="Monty" draggable="false">`;

/* ================= shared task builders (games + wheel envelopes) ================= */
function findTask(t,api){
  api.prompt(`Find ${theW(t.t)}!`);
  const items=shuffle([t.t,...t.o]);const size=items.length<=3?280:items.length===4?260:240;
  const row=h('<div class="objrow"></div>');
  items.forEach(it=>{const b=picBtn(it,size);b.onclick=()=>{if(it===t.t){b.classList.add('right');badge(b,'star');row.classList.add('locked');[...row.children].forEach(x=>{if(x!==b)x.classList.add('dim')});api.win('Yes!',`Yes! ${cap(theW(it))}!`)}else{api.wrong(b);say(`No, ${thatW(it)}. Try again!`)}};row.append(b)});
  api.body.append(row);
}
function missingTask(t,api){
  const box=h('<div style="display:flex;flex-direction:column;align-items:center"></div>');
  const row=h('<div class="mcards"></div>');const cards=t.items.map(it=>{const c=h(`<div class="mcard"><div class="in"><div class="f">${pic(it)}</div><div class="b"><img alt="" src="${IMG.face}"></div></div></div>`);c.onclick=()=>{if(!row.classList.contains('hidden'))say(wordSent(it))};row.append(c);return c});
  const go=h(`<button class="bigbtn orange" style="margin-top:46px">Ready?</button>`);
  box.append(row,go);api.body.append(box);
  api.prompt('Look and say!','Look and say!');
  go.onclick=()=>{go.remove();row.classList.add('hidden');sfx.pop();cards.forEach(c=>c.classList.add('cov'));say('Close your eyes!');api.prompt('Close your eyes!',null,false);
    rlater(api,()=>{const mc=cards[t.miss];cards.forEach((c,k)=>{if(k!==t.miss)c.classList.remove('cov')});mc.classList.remove('cov');const q=h('<div class="q">?</div>');mc.querySelector('.f').append(q);
      api.prompt("What's missing?");
      const miss=t.items[t.miss];const vis=t.items.filter((_,k)=>k!==t.miss);const opts=shuffle([miss,pick(vis),t.extra]);
      const orow=h('<div class="mopts"></div>');
      opts.forEach(o=>{const b=picBtn(o);b.onclick=()=>{if(o===miss){q.remove();b.classList.add('right');badge(b,'star');orow.classList.add('locked');api.win('Yes!',`Yes! ${cap(theW(miss))}!`)}else api.wrong(b)};orow.append(b)});
      box.append(orow)},1600)};
}
function sayTask(it,api){
  api.prompt("What have you got? Say it!","What have you got?");
  const sent=gotSent(it);
  const box=h(`<div class="sayit-task" style="display:flex;align-items:center;gap:60px"><div class="ob" style="--s:400px;pointer-events:auto">${pic(it)}</div><div style="display:flex;flex-direction:column;gap:30px;align-items:flex-start"><div class="cap" style="font-size:62px;font-weight:700;min-height:76px;max-width:640px"></div><button class="bigbtn blue">${ic('son')} Listen</button><button class="bigbtn">${ic('check')} Done</button></div></div>`);
  const [l,d]=box.querySelectorAll('.bigbtn');const capEl=box.querySelector('.cap');const ob=box.querySelector('.ob');
  ob.onclick=()=>{ob.classList.remove('wiggle');void ob.offsetWidth;ob.classList.add('wiggle');say(wordSent(it))};
  l.onclick=()=>{capEl.textContent=sent;say(sent)};
  d.onclick=()=>{d.disabled=true;capEl.textContent=sent;api.win('Great!',sent)};
  api.body.append(box);
}
function moveTask(m,api){
  api.prompt(m.t,m.say||m.t);
  const art_=m.p?`<div class="mic" style="padding:30px">${pic(m.p)}</div>`:`<div class="mic">${m.e}</div>`;
  const box=h(`<div class="move">${art_}<button class="bigbtn">${ic('check')} Done</button></div>`);
  box.querySelector('.bigbtn').onclick=e=>{e.currentTarget.disabled=true;api.win('Great!')};
  api.body.append(box);
}

/* ================= content ================= */
const FIND=[
 {t:'nose',o:['ear','mouth']},{t:'eye',o:['nose','hand']},{t:'hand',o:['nose','leg','ear']},{t:'leg',o:['arm','head']},
 {t:'ear',o:['eye','nose','mouth']},{t:'mouth',o:['nose','eye']},{t:'arm',o:['leg','eye','head']},{t:'fingers',o:['nose','ear']}
];
const ODD=[
 {s:['head','ear','nose'],x:'pencil'},{s:['eye','arm','hand'],x:'rubber'},{s:['leg','fingers','mouth'],x:'bag'},
 {s:['nose','hand','head'],x:'book'},{s:['ear','leg','mouth'],x:'ruler'},{s:['arm','eye','fingers'],x:'crayon'}
];
const WHAT=[{t:'hand',o:['nose','ear']},{t:'ear',o:['eye','mouth']},{t:'leg',o:['arm','hand']},{t:'nose',o:['mouth','head']},{t:'fingers',o:['leg','eye']},{t:'arm',o:['ear','leg']},{t:'mouth',o:['nose','ear']},{t:'head',o:['hand','eye']}];
const MISSING=[
 {items:['head','ear','eye','nose'],miss:2,extra:'leg'},{items:['mouth','arm','eye','leg'],miss:1,extra:'ear'},
 {items:['nose','fingers','ear'],miss:0,extra:'mouth'},{items:['eye','leg','head','hand'],miss:3,extra:'mouth'},
 {items:['arm','mouth','nose','fingers','ear'],miss:4,extra:'eye'},{items:['leg','head','hand','eye','mouth'],miss:1,extra:'nose'}
];
const NEXT=[ /* Activity 3 (Lesson 7): Look. What is next? – first three rows are the book's (answers: eyes, mouth, fingers) */
 {p:['ear','eye','ear'],a:'eye',o:['ear','nose']},{p:['nose','nose','mouth'],a:'mouth',o:['nose','eye']},{p:['fingers','hand','hand'],a:'fingers',o:['ear','nose']},
 {p:['leg','arm','leg'],a:'arm',o:['leg','head']},{p:['eye','nose','eye'],a:'nose',o:['eye','mouth']},{p:['head','mouth','head'],a:'mouth',o:['head','ear']},
 {p:['ear','leg','leg'],a:'ear',o:['leg','arm']},{p:['mouth','arm','mouth'],a:'arm',o:['mouth','eye']}
];
const MOVES=[
 {t:'Touch your nose!',p:'nose'},{t:'Clap your hands!',p:'hand',say:'Clap your hands! Clap, clap, clap!'},
 {t:'Wave your arms!',p:'arm'},{t:'Close your eyes!',p:'eye'},{t:'Touch your ears!',p:'ear'},{t:'Shake your head!',p:'head'},
 {t:'Wiggle your fingers!',p:'fingers'},{t:'Jump! Jump! Jump!',p:'leg'}
];
const SAYBOARD=['head','ear','eye','nose','mouth','arm','hand','fingers','leg'];
const RAPID=['nose','arms','ears','fingers','mouth','legs','eyes','head'];
const RAPIDPIC={nose:'nose',head:'head',ears:'ear',eyes:'eye',mouth:'mouth',arms:'arm',hands:'hand',fingers:'fingers',legs:'leg'};
const ASK=[ /* Errol asks Monty – answers match Monty's picture */
 {q:'Have you got legs?',p:'leg',yes:true,a:"Yes, I have! I've got two legs."},
 {q:'Have you got eyes?',p:'eye',yes:true,a:"Yes, I have! I've got three eyes."},
 {q:'Have you got a bag?',o:'bag',yes:false,a:"No, I haven't! I haven't got a bag."},
 {q:'Have you got arms?',p:'arm',yes:true,a:"Yes, I have! I've got four arms."},
 {q:'Have you got wings?',img:'hello',yes:false,a:"No, I haven't! Errol has got wings."},
 {q:'Have you got ears?',p:'ear',yes:true,a:"Yes, I have! I've got two ears."},
 {q:'Have you got a nose?',p:'nose',yes:true,a:"Yes, I have! I've got one nose."},
 {q:'Have you got a hat?',e:'🎩',yes:false,a:"No, I haven't! I haven't got a hat."}
];
const POINT=[ /* Lesson 7: Point to Dan's nose. How many noses has Dan got? */
 {who:'dan',p:'nose'},{who:'lucy',p:'ear'},{who:'dan',p:'hand'},{who:'lucy',p:'eye'},{who:'dan',p:'leg'},{who:'lucy',p:'mouth'},{who:'dan',p:'arm'},{who:'lucy',p:'fingers'}
];
const KID={dan:{name:'Dan',his:'his',he:'he'},lucy:{name:'Lucy',his:'her',he:'she'}};
const MONSTERS=[ /* Lesson 8: draw a monster – "3 noses" */
 [['eye',3],['nose',2],['ear',4],['mouth',1]],
 [['eye',1],['mouth',2],['arm',4],['leg',3]],
 [['ear',2],['eye',5],['nose',1],['hand',2]]
];
const TOWER=['nose','ear','eye','mouth','hand','leg','arm','head','fingers','eye'];

/* wheel pools (≥6 per colour) */
const POOL={
 pink:SAYBOARD.slice(),
 blue:FIND.slice(0,8),
 yellow:MISSING.concat([{items:['hand','nose','leg'],miss:1,extra:'eye'},{items:['ear','arm','mouth'],miss:2,extra:'head'}]),
 green:MOVES.slice(0,8)
};
const CAT={
 pink:{name:'Say it!',run:sayTask,glyph:d=>`<path d="M-30 -24 h60 a12 12 0 0 1 12 12 v26 a12 12 0 0 1 -12 12 h-32 l-16 14 v-14 h-12 a12 12 0 0 1 -12 -12 v-26 a12 12 0 0 1 12 -12z" fill="${d}"/><circle cx="-14" cy="1" r="5" fill="#fff"/><circle cx="0" cy="1" r="5" fill="#fff"/><circle cx="14" cy="1" r="5" fill="#fff"/>`},
 blue:{name:'Find it!',run:findTask,glyph:d=>`<circle cx="-7" cy="-7" r="20" fill="#fff" stroke="${d}" stroke-width="9"/><path d="M8 8 L26 26" stroke="${d}" stroke-width="12" stroke-linecap="round"/>`},
 yellow:{name:"What's missing?",run:missingTask,glyph:d=>`<text x="0" y="22" text-anchor="middle" font-size="68" font-weight="700" font-family="Fredoka,Arial Rounded MT Bold,sans-serif" fill="${d}">?</text>`},
 green:{name:'Move!',run:moveTask,glyph:d=>`<g stroke="${d}" stroke-width="8" stroke-linecap="round" fill="none"><circle cx="0" cy="-24" r="9" fill="${d}"/><path d="M0 -13 V10 M0 -5 L-20 -22 M0 -5 L20 -22 M0 10 L-15 28 M0 10 L15 28"/></g>`}
};
const glyphSVG=(c,size)=>`<svg viewBox="-40 -40 80 80" width="${size||80}" height="${size||80}">${CAT[c].glyph(COL[c].d)}</svg>`;

/* ================= activities ================= */
function actHello(area,ctx){
  const v=h(`<div class="split hello2"><div class="pic"><img alt="Errol" src="${IMG.hello}"></div><button class="monty-wrap" aria-label="Monty">${montyImg('wave')}</button><div class="say-col"><div class="bubble">Hello! I'm Errol. What is your name?</div><button class="line-btn m-line"><span class="spk">${ic('son')}</span>Hello! My name is Monty!</button><button class="line-btn"><span class="spk">${ic('son')}</span>Hello, Monty!</button><button class="bigbtn orange" style="align-self:center">Let's go! ${ic('right')}</button></div></div>`);
  const pic_=v.querySelector('.pic img');pic_.onclick=()=>{pic_.classList.remove('wiggle');void pic_.offsetWidth;pic_.classList.add('wiggle');say("Hello! I'm Errol. Let's play!")};
  const mw=v.querySelector('.monty-wrap');mw.onclick=()=>{mw.classList.remove('wiggle');void mw.offsetWidth;mw.classList.add('wiggle');say('Hello! My name is Monty!','monty')};
  v.querySelector('.bubble').onclick=()=>say("Hello! I'm Errol. What is your name?");
  const [ml,hl]=v.querySelectorAll('.line-btn');
  ml.onclick=()=>say('Hello! My name is Monty!','monty');
  hl.onclick=()=>{say('Hello, Monty!');ctx.done()};
  v.querySelector('.orange').onclick=()=>{ctx.done();ctx.next()};
  area.append(v);
  later(()=>say("Hello! I'm Errol. What is your name?",null,()=>later(()=>say('Hello! My name is Monty!','monty'),250)),400);
}
function actWords(area,ctx){
  roundGame(area,ctx,'words',SAYBOARD,(id,api)=>{
    const w=wordSent(id),sent=gotSent(id);
    api.prompt('Look! Listen! Say it!',w,false);
    const card=h(`<div class="wordcard dwc"><button class="wordpic">${pic(id)}</button><div class="word">${BP[id].sg}</div><button class="bigbtn blue" style="font-size:40px">${ic('son')} ${sent}</button></div>`);
    card.querySelector('.wordpic').onclick=()=>say(w);card.querySelector('.bigbtn').onclick=()=>say(sent);
    api.body.append(card);rlater(api,()=>say(w),350);
    if(api.idx===api.total-1)ctx.done();
  },{auto:false});
}
function actRapid(area,ctx){
  let slow=S.rapidSlow!==false;
  roundGame(area,ctx,'rapid',RAPID,(w,api)=>{
    const id=RAPIDPIC[w];const line=`Touch, touch, touch... ${w}!`;
    api.prompt('Listen and touch!','Listen and touch!',false);
    const box=h(`<div class="rapid"><div class="drum">${ic('note')}</div><div class="rp-card" hidden>${pic(id)}<div class="rp-w">${w}!</div></div><div class="rp-ctl"><button class="bigbtn">${ic('check')} Done</button><button class="tsize ${slow?'on':''}" data-s="1">Slow</button><button class="tsize ${!slow?'on':''}" data-s="0">Fast</button></div></div>`);
    const card=box.querySelector('.rp-card'),drum=box.querySelector('.drum');
    box.querySelectorAll('.tsize').forEach(b=>b.onclick=()=>{slow=b.dataset.s==='1';S.rapidSlow=slow;save();box.querySelectorAll('.tsize').forEach(x=>x.classList.toggle('on',x===b))});
    api.body.append(box);
    let k=0;const roll=()=>{if(k++<3){tone([[330+k*90,.12,0]]);drum.classList.remove('bump');void drum.offsetWidth;drum.classList.add('bump');rlater(api,roll,slow?520:330)}};
    say(line);roll();
    rlater(api,()=>{drum.hidden=true;card.hidden=false;card.classList.add('pop')},slow?2300:1500);
    box.querySelector('.bigbtn').onclick=e=>{e.currentTarget.disabled=true;drum.hidden=true;card.hidden=false;api.win('Great!')};
  });
}
function actPoint(area,ctx){
  roundGame(area,ctx,'point',POINT,(r,api)=>{
    const K=KID[r.who],n=BP[r.p].n,line=`Point to ${K.name}'s ${many(r.p,n)}!`;
    api.prompt(line,`This is ${K.name}! ${line}`);
    const box=h(`<div class="pointbox"><div class="kid"><img src="dream/img/${r.who}.webp" alt="${K.name}" draggable="false"><div class="kname">${K.name}</div></div><div class="pt-side"><div class="pt-q"></div><div class="pt-opts"></div><button class="bigbtn">${ic('check')} We pointed!</button></div></div>`);
    const q=box.querySelector('.pt-q'),O=box.querySelector('.pt-opts'),done=box.querySelector('.bigbtn');
    done.onclick=()=>{done.remove();const ask=`How many ${BP[r.p].pl} has ${K.name} got?`;q.textContent=ask;say(ask);
      shuffle(n===10?[5,10,2]:[1,2,3]).forEach(x=>{const b=h(`<button class="numbtn">${x}</button>`);b.onclick=()=>{if(x===n){b.classList.add('right');O.classList.add('locked');const s=`${cap(K.he)} has got ${NUM[n]} ${many(r.p,n)}.`;q.textContent=s;api.win(cap(NUM[n])+'!',s)}else api.wrong(b)};O.append(b)})};
    api.body.append(box);
  });
}
function actNext(area,ctx){
  roundGame(area,ctx,'next',NEXT,(r,api)=>{
    api.prompt("What's next?","Look! What's next?");
    const seq=r.p;
    const row=h(`<div class="seqrow">${seq.map(id=>`<div class="ob sq">${pairPic(id)}</div>`).join('')}<div class="ob sq qbox">?</div></div>`);
    const qb=row.querySelector('.qbox');
    const opts=shuffle([r.a,...r.o]);
    const O=h('<div class="objrow" style="margin-top:40px"></div>');
    opts.forEach(id=>{const b=h(`<button class="ob sq" aria-label="${BP[id].pl}">${pairPic(id)}</button>`);b.onclick=()=>{if(id===r.a){qb.innerHTML=pairPic(id);qb.classList.add('right');O.classList.add('locked');api.win('Yes!',seq.concat([r.a]).map(x=>many(x,BP[x].n)).join(', ')+'!')}else api.wrong(b)};O.append(b)});
    rlater(api,()=>say(seq.map(x=>many(x,BP[x].n)).join(', ')+'... What\'s next?'),350);
    const box=h('<div style="display:flex;flex-direction:column;align-items:center"></div>');box.append(row,O);api.body.append(box);
  });
}
function monsterSVG(){return `<svg viewBox="0 0 400 420" class="mbody"><ellipse cx="200" cy="404" rx="120" ry="12" fill="rgba(0,0,0,.15)"/><path d="M200 40 C310 40 350 130 340 250 C332 350 280 395 200 395 C120 395 68 350 60 250 C50 130 90 40 200 40Z" fill="#B58CFF" stroke="${INK}" stroke-width="7"/><ellipse cx="150" cy="110" rx="26" ry="14" fill="#fff" opacity=".35"/></svg>`}
const SLOTS={eye:[[150,135],[250,135],[200,105],[115,175],[285,175]],nose:[[200,195],[160,215],[240,215]],mouth:[[200,270],[200,325]],ear:[[62,140],[338,140],[90,70],[310,70]],arm:[[25,240],[375,240],[40,315],[360,315]],hand:[[30,215],[370,215]],leg:[[140,405],[260,405],[200,410]]};
const SIZES={eye:70,nose:62,mouth:92,ear:78,arm:92,hand:80,leg:100};
function actMonster(area,ctx){
  roundGame(area,ctx,'monster',MONSTERS,(steps,api)=>{
    let k=0,count=0,wait=false;const placed={};
    const box=h(`<div class="monster"><div class="mstage">${monsterSVG()}<div class="mparts"></div></div><div class="mside"><div class="mtask"></div><div class="mbtns"></div><div class="mcount"></div></div></div>`);
    const MP=box.querySelector('.mparts'),T=box.querySelector('.mtask'),B=box.querySelector('.mbtns'),C=box.querySelector('.mcount');
    const kinds=[...new Set(steps.map(s=>s[0]))];
    shuffle(kinds.concat(shuffle(['eye','nose','mouth','ear','arm','leg','hand'].filter(x=>!kinds.includes(x))).slice(0,6-kinds.length))).forEach(id=>{const b=picBtn(id,150);b.onclick=()=>add(id,b);B.append(b)});
    function task(){wait=false;const [id,n]=steps[k];count=0;const line=`${cap(NUM[n])} ${many(id,n)}!`;T.textContent=line;C.textContent='';api.prompt('Make a monster!',`Make a monster! ${line}`,true)}
    function add(id,b){if(wait||k>=steps.length)return;const [want,n]=steps[k];if(id!==want){api.wrong(b);say(`${cap(NUM[n])} ${many(want,n)}!`);return}
      const i=(placed[id]=(placed[id]||0));if(i>=SLOTS[id].length)return;placed[id]++;count++;
      const [x,y]=SLOTS[id][i];const s=SIZES[id];const e=h(`<div class="mpart" style="left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px">${pic(id,x<200&&['arm','hand','ear'].includes(id)?'flip':'')}</div>`);MP.append(e);sfx.pop();C.textContent=count;say(cap(NUM[count])+'!');
      if(count===n){wait=true;k++;if(k<steps.length)rlater(api,task,1300);else rlater(api,ask,1300)}}
    function ask(){const [id,n]=pick(steps);const q=`How many ${BP[id].pl} can you see?`;T.textContent=q;B.innerHTML='';C.textContent='';api.prompt(q);
      shuffle([n,...shuffle([n-2,n-1,n+1,n+2].filter(x=>x>=1&&x<=10)).slice(0,2)]).forEach(x=>{const b=h(`<button class="numbtn">${x}</button>`);b.onclick=()=>{if(x===n){b.classList.add('right');B.classList.add('locked');api.win(cap(NUM[n])+'!',`${cap(NUM[n])} ${many(id,n)}!`)}else api.wrong(b)};B.append(b)})}
    api.body.append(box);task();
  },{auto:false});
}
function actMemory(area,ctx){
  const wrap=h('<div class="rg"><div class="rg-prompt"></div><div class="rg-body"></div><div class="rg-foot"><div></div><button class="nextbtn">Next '+ic('right')+'</button></div></div>');area.append(wrap);
  setPrompt(wrap.children[0],'Find a pair! Say it!');
  const nums=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,2).map(n=>'#'+n);
  const ids=shuffle(PARTS.filter(x=>x!=='fingers')).slice(0,6).concat(nums);const deck=shuffle(ids.concat(ids));
  const face_=id=>id[0]==='#'?`<span class="numcard">${id.slice(1)}</span>`:pic(id);const sayId=id=>id[0]==='#'?cap(NUM[+id.slice(1)])+'!':wordSent(id);
  const grid=h('<div class="memgrid"></div>');let open=[],found=0,busy=false;
  deck.forEach(id=>{const c=h(`<button class="mcard mem"><div class="in"><div class="f">${face_(id)}</div><div class="b"><img alt="" src="${IMG.face}"></div></div></button>`);c.classList.add('cov');c.dataset.id=id;
    c.onclick=()=>{if(busy||!c.classList.contains('cov')||c.classList.contains('done'))return;c.classList.remove('cov');sfx.pop();say(sayId(id));open.push(c);
      if(open.length===2){busy=true;const [a,b]=open;open=[];
        if(a.dataset.id===b.dataset.id){later(()=>{a.classList.add('done');b.classList.add('done');badge(a);badge(b);found++;busy=false;if(found===ids.length){ctx.done();cheer('All done!','All done! Well done!');wrap.querySelector('.nextbtn').classList.add('pulse')}else cheer('Yes!',sayId(id))},700)}
        else later(()=>{a.classList.add('cov');b.classList.add('cov');busy=false},1400)}};
    grid.append(c)});
  wrap.children[1].append(grid);wrap.querySelector('.nextbtn').onclick=()=>ctx.next();
}
function actAsk(area,ctx){
  roundGame(area,ctx,'ask',ASK,(r,api)=>{
    api.prompt(r.q,`Monty, ${r.q.toLowerCase().replace(/^h/,'h')}`);
    const box=h(`<div class="askbox"><div class="askmonty">${montyImg('talk')}</div><div class="askside"><div class="askq"><span class="aic">${r.p?pic(r.p):r.o?obj(r.o,'green'):r.img?`<img class="bp" alt="Errol" src="${IMG[r.img]}">`:`<span style="font-size:110px;line-height:1">${r.e}</span>`}</span><span>${r.q}</span></div><div class="ask-yn"><button class="bigbtn yes">👍 Yes!</button><button class="bigbtn no">👎 No!</button></div><div class="aska" hidden></div></div></div>`);
    const A=box.querySelector('.aska');
    box.querySelectorAll('.ask-yn .bigbtn').forEach(b=>b.onclick=()=>{if(box.querySelector('.ask-yn').classList.contains('locked'))return;const said=b.classList.contains('yes');box.querySelector('.ask-yn').classList.add('locked');b.classList.add('sel');
      rlater(api,()=>{A.hidden=false;A.textContent=r.a;box.querySelector('.askmonty img').src='dream/img/monty-'+(r.yes?'happy':'wave')+'.webp';
        say(r.a,'monty',()=>rlater(api,()=>{if(said===r.yes)api.win('Yes!');else api.win('Good try!',`Good try! Monty says ${r.yes?'yes':'no'}.`)},400))},500)});
    api.body.append(box);
  },{auto:false});
}
function actTower(area,ctx){
  const T=S.tower||{a:0,b:0,i:0};S.tower=T;
  const v=h(`<div class="tower"><div class="team a"><div class="tname">Team 1</div><div class="stack"></div><div class="tcount"></div></div><div class="tmid"><div class="tq"></div><div class="tcard"></div><div class="tturn"></div><div class="tbtns"><button class="bigbtn blue">${ic('son')} Listen</button><button class="bigbtn ok">${ic('check')} Correct</button><button class="bigbtn ghost bad">${ic('right')} Next team</button></div></div><div class="team b"><div class="tname">Team 2</div><div class="stack"></div><div class="tcount"></div></div></div>`);
  area.append(v);
  const cup=()=>`<svg viewBox="0 0 120 90" class="cup"><path d="M14 6 h92 l-12 80 h-68z" fill="#FFD43B" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M28 18 h20" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/></svg>`;
  function draw(){['a','b'].forEach(t=>{const st=v.querySelector(`.team.${t} .stack`);st.innerHTML='';for(let i=0;i<T[t];i++)st.append(h(cup()));v.querySelector(`.team.${t} .tcount`).textContent=T[t]})}
  function turn(){draw();if(T.i>=TOWER.length){end();return}const id=TOWER[T.i],team=T.i%2?'b':'a';
    v.querySelectorAll('.team').forEach(x=>x.classList.toggle('now',x.classList.contains(team)));
    v.querySelector('.tq').textContent='What have you got?';v.querySelector('.tcard').innerHTML=pic(id);v.querySelector('.tturn').textContent=(team==='a'?'Team 1':'Team 2')+'!';
    say(`${team==='a'?'Team 1':'Team 2'}! What have you got?`);
    const tb=v.querySelector('.tbtns');tb.classList.remove('locked');
    v.querySelector('.blue').onclick=()=>say(gotSent(id));
    v.querySelector('.ok').onclick=()=>{tb.classList.add('locked');T[team]++;T.i++;save();tone([[523,.1,0],[784,.16,.08]]);cheer('Great!',gotSent(id));later(turn,1600)};
    v.querySelector('.bad').onclick=()=>{tb.classList.add('locked');T.i++;save();sfx.soft();say('Oh no! Next team!');later(turn,1200)}}
  function end(){const w=T.a===T.b?'It\'s a draw!':(T.a>T.b?'Team 1 wins!':'Team 2 wins!');v.querySelector('.tmid').innerHTML=`<div class="finish"><svg class="fs" viewBox="0 0 24 24">${IC.star}</svg><div class="ft" style="font-size:72px">${w}</div><div class="fb"><button class="bigbtn ghost">${ic('replay')} Again</button><button class="bigbtn orange">Next ${ic('right')}</button></div></div>`;
    v.querySelector('.fb .ghost').onclick=()=>{S.tower={a:0,b:0,i:0};save();area.innerHTML='';actTower(area,ctx)};v.querySelector('.fb .orange').onclick=()=>ctx.next();ctx.done();sparkle();say(T.a===T.b?"It's a draw! Well done, everyone!":w+' The highest tower wins!')}
  turn();
}
function actOdd(area,ctx){
  roundGame(area,ctx,'odd',ODD,(r,api)=>{
    api.prompt('Odd one out!','Look! Which one is the odd one out?');
    const items=shuffle([...r.s.map(x=>({k:x})),{k:r.x,sch:true}]);
    const row=h('<div class="objrow"></div>');
    items.forEach(it=>{const b=it.sch?schBtn(it.k,270):picBtn(it.k,270);b.onclick=()=>{if(it.sch){b.classList.add('right');badge(b,'star');row.classList.add('locked');api.win('Yes!',`Yes! ${cap(art(SCHW(it.k)))}! It's not a body part.`)}else{api.wrong(b);say(it.k==='fingers'?"They're fingers. They're body parts.":`That's ${art(BP[it.k].sg)}. It's a body part.`)}};row.append(b)});
    api.body.append(row);
  });
}
function actSayIt(area,ctx){
  const wrap=h('<div class="rg"><div class="rg-prompt"></div><div class="rg-body"></div><div class="rg-foot"><div></div><button class="nextbtn">Next '+ic('right')+'</button></div></div>');area.append(wrap);
  setPrompt(wrap.children[0],'Touch and say!','Touch and say!');
  const grid=h('<div style="display:grid;grid-template-columns:repeat(5,230px);gap:24px 40px"></div>');const seen=new Set();
  shuffle(SAYBOARD).forEach(id=>{const b=picBtn(id,210);b.onclick=()=>{
    const sent=gotSent(id);
    const m=h(`<div class="modal"><div class="sheet" style="width:auto;max-width:none;padding:50px 70px"><button class="xbtn" aria-label="Close">${ic('x')}</button><div class="sayit"><div class="big">${pic(id)}</div><div><div class="sent"></div><div style="margin-top:40px"><button class="bigbtn blue">${ic('son')} Listen</button></div></div></div></div></div>`);
    m.querySelector('.sent').textContent=sent;
    const close=()=>{m.remove();hush()};m.querySelector('.xbtn').onclick=close;m.onclick=e=>{if(e.target===m)close()};m.querySelector('.bigbtn').onclick=()=>say(sent);
    $('#stage').append(m);say(sent);
    if(!seen.has(b)){seen.add(b);b.append(h(`<div class="tick">${ic('check')}</div>`));if(seen.size===SAYBOARD.length){ctx.done();later(()=>{close();cheer('All done!','All done! Well done!');wrap.querySelector('.nextbtn').classList.add('pulse')},1800)}}
  };grid.append(b)});
  wrap.children[1].append(grid);wrap.querySelector('.nextbtn').onclick=()=>ctx.next();
}
function actMagic(area,ctx){
  let order=shuffle(SAYBOARD),k=0,busy=false;
  const v=h(`<div class="magic"><div class="bagwrap"><button class="bagbtn" aria-label="Magic bag"><img alt="" src="${IMG.bag}"></button></div><div class="magic-side"><div class="bubble" style="font-size:60px">What's inside?</div><div class="cap"></div><button class="bigbtn blue" hidden>${ic('son')} Listen</button><div class="dots"></div></div></div>`);
  const bag=v.querySelector('.bagbtn'),wrapB=v.querySelector('.bagwrap'),capE=v.querySelector('.cap'),lis=v.querySelector('.bigbtn'),bub=v.querySelector('.bubble'),D=v.querySelector('.dots');
  let cur=null;
  const dots=()=>{D.innerHTML='';order.forEach((_,j)=>D.append(h(`<span class="dot ${j<k?'past':''}"></span>`)))};dots();
  bag.onclick=()=>{if(busy)return;busy=true;const old=wrapB.querySelector('.popout');if(old)old.remove();capE.textContent='';lis.hidden=true;
    if(k>=order.length){order=shuffle(SAYBOARD);k=0;dots()}
    bag.classList.remove('shakebag');void bag.offsetWidth;bag.classList.add('shakebag');sfx.pop();bub.textContent="What's inside?";say("What's inside?");
    later(()=>{cur=order[k++];dots();sfx.open();const p=h(`<div class="popout">${pic(cur)}</div>`);wrapB.append(p);bub.textContent='Say it!';lis.hidden=false;later(()=>say('Say it!'),300);busy=false;S.stars++;save();updStars(true);if(k===order.length){ctx.done()}},800)};
  lis.onclick=()=>{if(!cur)return;const s=wordSent(cur);capE.textContent=s;say(s)};
  area.append(v);later(()=>say("What's inside? Touch the bag!"),400);
}
function actFind(area,ctx){roundGame(area,ctx,'find',FIND,findTask)}
function actWhat(area,ctx){
  roundGame(area,ctx,'what',WHAT,(r,api)=>{
    api.prompt("What's this?");
    const box=h(`<div style="display:flex;align-items:center;gap:80px"><div class="ob sil" style="--s:400px;pointer-events:none">${pic(r.t)}</div><div class="opts" style="display:flex;flex-wrap:wrap;gap:22px;width:620px"></div></div>`);
    const sil=box.querySelector('.sil'),O=box.querySelector('.opts');
    shuffle([r.t,...r.o]).forEach(k=>{const b=picBtn(k,180);
      b.onclick=()=>{if(k===r.t){sil.classList.add('show');b.classList.add('right');badge(b,'star');O.classList.add('locked');api.win('Yes!',`Yes! ${wordSent(k)}`)}else api.wrong(b)};O.append(b)});
    api.body.append(box);
  });
}
const TORCH=[{items:['head','ear','eye','nose','mouth','arm','hand','leg']},{items:['fingers','head','eye','ear','leg','arm','nose','mouth']}];
function actTorch(area,ctx){
  roundGame(area,ctx,'torch',TORCH,(rd,api)=>{
    const big=()=>S.torchBig!==false;const lab=id=>BP[id].sg;
    const top=h(`<div class="torch-top"><div class="wordtag"><span class="tw"></span><button class="spk" aria-label="Listen">${ic('son')}</button></div><span class="tprog"></span></div>`);
    api.P.innerHTML='';api.P.append(top);
    const TW=top.querySelector('.tw'),PR=top.querySelector('.tprog');
    const sc=h('<div class="scene"><div class="floor"></div><div class="dark"></div><div class="ring"></div></div>');api.body.append(sc);
    const dark=sc.querySelector('.dark'),ring=sc.querySelector('.ring');
    const cells=shuffle([...Array(8).keys()]);
    const items=rd.items.map((it,k)=>{const c=cells[k],col=c%4,row=Math.floor(c/4);const e=h(`<div class="hid">${pic(it)}</div>`);sc.insertBefore(e,dark);return {it,e,col,row,jx:(Math.random()-.5)*110,jy:(Math.random()-.5)*60,found:false}});
    const order=shuffle(items);let n=0,light={x:0,y:0},busy=false;
    function layout(){const W=sc.clientWidth,H=sc.clientHeight;items.forEach(o=>{o.x=Math.min(W-95,Math.max(95,W*(o.col+.5)/4+o.jx));o.y=Math.min(H-95,Math.max(95,H*(o.row+.5)/2+o.jy));o.e.style.left=o.x+'px';o.e.style.top=o.y+'px'})}
    function setLight(x,y){light={x,y};const r=big()?170:120;dark.style.background=`radial-gradient(circle at ${x}px ${y}px, rgba(10,12,40,0) 0, rgba(10,12,40,0) ${r-14}px, rgba(14,16,48,1) ${r}px)`;ring.style.width=ring.style.height=(2*r)+'px';ring.style.transform=`translate(${x-r}px,${y-r}px)`}
    const cur=()=>order[n];
    function ask(){TW.textContent=lab(cur().it);PR.textContent=`Round ${api.idx+1} of ${api.total} · ${n}/${order.length}`;later(()=>say(`Find ${theW(cur().it)}!`),300)}
    top.querySelector('.spk').onclick=()=>say(wordSent(cur().it));
    function local(ev){const r=sc.getBoundingClientRect(),k=r.width/sc.offsetWidth;return {x:(ev.clientX-r.left)/k,y:(ev.clientY-r.top)/k}}
    let st=null;
    sc.addEventListener('pointerdown',ev=>{ev.preventDefault();const p=local(ev);st={x:p.x,y:p.y,prev:{...light},moved:false};try{sc.setPointerCapture(ev.pointerId)}catch(_){}setLight(p.x,p.y)});
    sc.addEventListener('pointermove',ev=>{const p=local(ev);if(st){if(Math.hypot(p.x-st.x,p.y-st.y)>14)st.moved=true;setLight(p.x,p.y)}else if(ev.pointerType==='mouse')setLight(p.x,p.y)});
    const up=(ev,cancel)=>{if(!st)return;const s0=st;st=null;if(cancel||s0.moved||busy)return;
      const r=big()?170:120;const p=local(ev);const hit=items.find(o=>!o.found&&Math.hypot(p.x-o.x,p.y-o.y)<95);
      if(!hit)return;if(Math.hypot(hit.x-s0.prev.x,hit.y-s0.prev.y)>r-20)return;
      if(hit===cur()){busy=true;hit.found=true;hit.e.classList.add('found');badge(hit.e,'star');n++;
        if(n<order.length){cheer('Yes!',`Yes! ${cap(theW(hit.it))}!`);later(()=>{busy=false;ask()},1500)}
        else api.win('Well done!','Well done! You found them all!')}
      else{hit.e.classList.remove('shake');void hit.e.offsetWidth;hit.e.classList.add('shake');sfx.soft();toast('Try again!');say(`${cap(thatW(hit.it))}. Try again!`)}};
    sc.addEventListener('pointerup',ev=>up(ev,false));sc.addEventListener('pointercancel',ev=>up(ev,true));
    const foot=api.body.parentElement.querySelector('.rg-foot');foot.querySelector('.torch-side')?.remove();
    const side=h(`<div class="torch-side"><button class="tsize" data-b="1">Big light</button><button class="tsize" data-b="0">Small light</button></div>`);
    const upd=()=>side.querySelectorAll('.tsize').forEach(b=>b.classList.toggle('on',(b.dataset.b==='1')===big()));upd();
    side.querySelectorAll('.tsize').forEach(b=>b.onclick=()=>{S.torchBig=b.dataset.b==='1';save();upd();setLight(light.x,light.y)});
    foot.insertBefore(side,foot.lastElementChild);
    requestAnimationFrame(()=>{layout();setLight(sc.clientWidth/2,sc.clientHeight/2);ask()});
  });
}
function actMissing(area,ctx){roundGame(area,ctx,'missing',MISSING,missingTask)}
function actMove(area,ctx){roundGame(area,ctx,'move',MOVES,moveTask)}

