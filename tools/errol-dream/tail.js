/* ================= activity list ================= */
const ACTS=[
 {id:'hello',en:'Hello, Monty!',tr:'Selamlaşma · Monty ile tanışma',min:2,th:{m:'wave'},run:actHello,tip:'Errol kendini tanıtır ve “What is your name?” diye sorar; Monty “Hello! My name is Monty!” der. Monty’ye dokununca konuşur. Çocuklarla birlikte “Hello, Monty!” deyin. Kitaptaki peluş oyuncak etkinliğinin (Ders 9, “My name is Monkey.”) tahtadaki karşılığıdır; bir peluş oyuncakla da aynı diyaloğu kurabilirsiniz.'},
 {id:'words',en:'Look & Listen',tr:'Vücut bölümleri',min:3,th:{p:'ear'},run:actWords,tip:'Dokuz kelime: head, ear, eye, nose, mouth, arm, hand, fingers, leg. Önce kelimeyi dinletip söyletin, sonra mavi düğmeyle cümleyi (“I’ve got two ears.”) tekrar ettirin. Söylerken çocuklar ilgili vücut bölümünü kendi üzerlerinde göstersin. Next ile sonraki kelimeye geçin.'},
 {id:'rapid',en:'Rapid Reaction',tr:'Dinle ve dokun (Ders 7)',min:3,th:{p:'hand'},run:actRapid,tip:'Kitaptaki “Rapid Reaction” oyunu. Çocuklar yarım daire oturur. Davul sesiyle birlikte “Touch, touch, touch… arms!” der; çocuklar duydukları yere hızlıca dokunur. Resim birkaç saniye sonra (Slow: ~2,3 sn, Fast: ~1,5 sn) çıkar; böylece önce dinlemeleri gerekir. 8 tur. Çocuklar alıştıkça bir öğrenciyi “öğretmen” yapın.'},
 {id:'point',en:'Point to Lucy & Dan',tr:'Göster ve say (Ders 7)',min:3,th:{kid:'dan'},run:actPoint,tip:'Kitaptaki ilk etkinlik. Her turda önce “This is Dan!” / “This is Lucy!” denir. Bir öğrenciyi tahtaya çağırın; yönergeyi dinlesin (“Point to Dan’s nose!”), resimde göstersin. Siz “We pointed!” düğmesine basınca soru gelir: “How many noses has Dan got?” Öğrenci sayıyı seçer.'},
 {id:'next',en:"What's next?",tr:'Örüntü (Etkinlik 3)',min:3,th:{p:'eye'},run:actNext,tip:'Etkinlik kitabındaki Etkinlik 3 ile aynı. İlk üç tur kitaptaki sorular: ears, eyes, ears → eyes · nose, nose, mouth → mouth · fingers, hands, hands → fingers. Örüntüyü parmakla gösterip ritimle söyleyin, sonra “What’s next?” diye sorun. Kitapta çizerek tamamlamadan önce burada pekiştirin.'},
 {id:'find',en:'Find it!',tr:'Bul ve dokun',min:3,th:{p:'nose'},run:actFind,tip:'Yönergeyi dinletin: “Find the nose!” Önce çocuklar o bölümü kendi üzerlerinde göstersin, sonra bir öğrenci tahtada doğru resme dokunsun. Doğru cevaptan sonra kendiliğinden ilerler; Next ile istediğiniz an geçebilirsiniz.'},
 {id:'torch',en:'Flashlight',tr:'El feneriyle bul',min:3,th:{torch:true},run:actTorch,tip:'Ekran karanlık; çocuk ışığı parmağıyla gezdirip üstte yazan ve seslendirilen vücut bölümünü arar. Resim ışığın içindeyken dokunulursa seçilir. Big light / Small light ile zorluğu ayarlayın.'},
 {id:'monster',en:'Make a Monster',tr:'Canavar çiz (Ders 8)',min:4,th:{m:'happy'},run:actMonster,tip:'Kitaptaki canavar çizme etkinliği. Yönerge: “Three eyes!” Çocuk doğru parçaya o sayı kadar dokunur, parçalar canavara eklenir ve sayılır. Canavar bitince soru gelir: “How many ears can you see?” Sınıfta isterseniz aynı anda kâğıda kendi canavarlarını çizdirin.'},
 {id:'memory',en:'Memory Game',tr:'Hafıza oyunu (Ders 8)',min:4,th:{img:'face'},run:actMemory,tip:'Kitaptaki 4×4 hafıza oyunu (“Find a pair!”): 16 kart (6 vücut bölümü + 2 sayı, her birinden iki tane); tahtaya sığması için 8×2 dizildi. Öğrenci bir kart açar ve resmi söyler, sonra ikinci kartı açar. Aynıysa kartlar onda kalır. Sıra saat yönünde sonraki öğrenciye geçer.'},
 {id:'ask',en:'Ask Monty',tr:'Have you got…? (Ders 9)',min:3,th:{m:'talk'},run:actAsk,tip:'Errol, Monty’ye soru sorar: “Have you got legs?” Çocuklar Monty’nin resmine bakıp tahmin eder (Yes / No), sonra Monty cevap verir: “Yes, I have! I’ve got two legs.” Sonra soruları çocuklar sorsun, siz Monty olun (kitaptaki oyuncak etkinliği).'},
 {id:'tower',en:'Tower Game',tr:'Kule oyunu (Ders 9)',min:5,th:{tower:true},run:actTower,tip:'Kitaptaki “Tower Game”. Sınıfı iki takıma ayırın. Sırası gelen takımdan bir öğrenci kartı görür ve soruyu cevaplar: “What have you got?” → “I’ve got one nose.” Doğruysa Correct’e basın; takımın kulesine bir bardak eklenir. Yanlışsa “Next team” ile sıra diğer takıma geçer (bardak eklenmez). Listen doğru cümleyi okur. 10 kart sonunda kulesi en yüksek takım kazanır. Gerçek plastik bardaklarla da oynayabilirsiniz.'},
 {id:'odd',en:'Odd one out',tr:'Farklı olan (Etkinlik 4)',min:3,th:{o:['pencil','yellow']},run:actOdd,tip:'Etkinlik kitabındaki Etkinlik 4. İlk üç tur kitaptaki sorular (pencil, rubber, schoolbag). Her resmi tek tek söyletin: “head, ear, pencil, nose”. Sonra sorun: “Which one is the odd one out?” Vücut bölümü olmayan resme dokunulur.'},
 {id:'say',en:'Say it!',tr:'Söyle (I’ve got…)',min:3,th:{p:'fingers'},run:actSayIt,tip:'Çocuk bir resme dokunur; büyük resim ve “I’ve got ten fingers.” cümlesi çıkar. Önce çocuk söylesin, sonra Listen ile model cümleyi dinletin. Dokunulan resimler ✓ alır. Hepsi bitince yıldız kazanılır.'},
 {id:'magic',en:'Magic Bag',tr:'Sihirli çanta',min:2,th:{img:'bag'},run:actMagic,tip:'“What’s inside?” diye sorun, bir çocuk çantaya dokunsun. Çıkan resmi önce sınıf söylesin, sonra Listen ile doğrusunu dinleyin.'},
 {id:'what',en:"What's this?",tr:'Gölge tahmini',min:2,th:{p:'leg',sil:true},run:actWhat,tip:'Gölgeye bakıp tahmin ettirin: “What’s this?” Doğru resme dokunulunca gölge renklenir. 8 tur.'},
 {id:'missing',en:"What's missing?",tr:'Eksik olan ne?',min:4,th:{p:'head'},run:actMissing,tip:'Önce kartlara dokunarak isimleri tekrar ettirin. “Ready?” ile kartlar kapanır, biri eksik olarak açılır. Düşünme süresi verin, sonra alttan eksik resmi seçtirin. 6 tur.'},
 {id:'move',en:'Move!',tr:'Hareket molası',min:2,th:{e:'🙌'},run:actMove,tip:'Yönergeyi gösterip birlikte yapın: “Touch your nose!”, “Clap your hands!” Hareket bitince Done düğmesine siz basın.'},
 {id:'wheel',en:'Body Wheel',tr:'Çark ve zarflar',min:5,th:{wheel:true},run:actWheel,tip:'SPIN’e basın; çark bir renkte durur ve o rengin 3 zarfı açılır. Pink: söyle (I’ve got…), Blue: bul, Yellow: eksik olan, Green: hareket. Açılan zarf ✓ alır. Sağdaki satırlara dokunarak bir rengi doğrudan da açabilirsiniz. “Yeni zarflar” o rengin zarflarını yeniler.'},
 {id:'dance',en:'Dance Break',tr:'Hareket molası (Freeze Dance / Level Up)',min:4,th:{e:'🕺'},run:actDance,tip:'Çocuklar sıkılınca açın; üst çubuktaki nota düğmesi her ekrandan buraya getirir. FREEZE DANCE: müzik durunca donarlar; bazı donmalarda vücut görevi çıkar (Touch your nose! / Hands on your head!). LEVEL UP: 8 seviye hareket. Müzik tarayıcıda üretilir, internet gerekmez.'},
 {id:'bye',en:'Goodbye!',tr:'Vedalaşma',min:1,th:{img:'bye'},run:actBye,tip:'Alkışlarla kutlayın. Her satıra dokunup birlikte söyleyin: Great job! Goodbye! See you!'}
];

/* ================= home ================= */
function thumb(t){
  const box=(src,cls='')=>`<span class="thbox ${cls}"><img alt="" src="${src}"></span>`;
  if(t.m)return box(`dream/img/monty-${t.m}.webp`);
  if(t.kid)return box(`dream/img/${t.kid}.webp`);
  if(t.p)return box(PIC(t.p),t.sil?'sil':'');
  if(t.img)return `<img alt="" src="${IMG[t.img]}">`;
  if(t.o)return obj(...t.o);
  if(t.torch)return `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#F3EEDD 0 30%,#0E1030 34%)"></div><span class="thbox" style="inset:30% 36%"><img alt="" src="${PIC('ear')}"></span>`;
  if(t.wheel)return `<div style="width:84%;aspect-ratio:1;max-height:92%;">${wheelSVG()}</div>`;
  if(t.tower)return `<svg viewBox="0 0 120 120" style="height:84%"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${[0,1,2,3].map(k=>`<path d="M30 ${100-k*24} h60 l-6 -22 h-48z" fill="${['#FFD43B','#FF7EB6','#4A90FF','#3FCB6E'][k]}"/>`).join('')}</g></svg>`;
  return `<span style="font-size:90px">${t.e}</span>`}
function home(area){
  const v=h(`<div class="home"><div class="home-top"><h1>Errol the Eagle in a Dream Adventure<small>Lessons 7–9 · Body parts & numbers · ${ACTS.length} etkinlik</small></h1><span class="sp"></span>
    <a class="tbtn" href="./">Lesson 10</a>
    <div class="seg" role="group" aria-label="Breaks"><span>Mola</span><button data-b="1">Açık</button><button data-b="0">Kapalı</button></div><button class="tbtn warn" id="bReset">Sıfırla</button><button class="bigbtn orange" style="height:76px;font-size:34px;padding:0 30px">Start ${ic('right')}</button></div><div class="tiles"></div></div>`);
  const T=v.querySelector('.tiles');T.style.setProperty('--cols',ACTS.length>15?(ACTS.length>18?7:6):5);if(ACTS.length>15)T.style.setProperty('font-size','14px');
  ACTS.forEach((a,i)=>{const d=!!S.done[a.id];const t=h(`<button class="tile ${d?'isdone':''}"><div class="th">${thumb(a.th)}</div><div class="tt"><span class="n">${i+1}</span><span class="en">${a.en}</span></div><div class="tr">${a.tr}</div>${d?`<svg class="done" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#3FCB6E"/><path d="M13 25l7 7 15-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`:''}</button>`);t.onclick=()=>go(i);T.append(t)});
  const brB=v.querySelectorAll('[data-b]');const brU=()=>brB.forEach(b=>b.classList.toggle('on',(b.dataset.b==='1')===(S.breaks!==false)));brU();brB.forEach(b=>b.onclick=()=>{S.breaks=b.dataset.b==='1';save();brU()});
  v.querySelector('.bigbtn').onclick=()=>{const n=ACTS.findIndex(a=>!S.done[a.id]);go(n<0?0:n)};
  v.querySelector('#bReset').onclick=confirmReset;
  area.append(v);
}
function confirmReset(){
  const m=h(`<div class="modal"><div class="sheet" style="max-width:760px"><h2>Her şey sıfırlansın mı?</h2><p>Yıldızlar, tamamlanan etkinlikler, tur konumları, kule puanları ve açılmış zarflar silinir. Ses ayarı korunur.</p><div class="row"><button class="tbtn">Vazgeç</button><button class="tbtn warn">Evet, sıfırla</button></div></div></div>`);
  m.querySelector('.tbtn').onclick=()=>m.remove();
  m.querySelector('.warn').onclick=()=>{S={cur:-1,stars:0,done:{},pos:{},sound:S.sound,word:'rubber',wheel:{R:0,q:{},sets:{}}};save();m.remove();updStars();go(-1);toast('Reset!')};
  $('#stage').append(m);
}
function help(){
  const a=ACTS[S.cur];
  const m=h(`<div class="modal"><div class="sheet"><button class="xbtn" aria-label="Kapat">${ic('x')}</button><h2>${a?`${S.cur+1}. ${a.en} · ${a.tr}`:'Öğretmen menüsü'}</h2><p>${a?a.tip:'Bir etkinliğe dokunarak doğrudan açın. “Start” tamamlanmamış ilk etkinliği açar. “Lesson 10” düğmesi okul eşyaları ve renkler bölümüne gider.'}</p>
   <ul><li><b>Üst çubuk:</b> Ana menü · önceki / sonraki etkinlik · yıldız sayısı · dans molası · baştan oyna · ses aç/kapat · bu yardım · tam ekran.</li><li><b>Turuncu Next:</b> etkinlik içinde bir sonraki tura geçer. Noktalar ile istediğiniz tura atlayabilirsiniz.</li><li><b>Errol Break:</b> Bir etkinlikten sonrakine geçerken kısa bir sürpriz çıkar. Next ile hemen atlanabilir; ana menüdeki “Mola” ile kapatılabilir.</li><li><b>Sesler:</b> Errol (çocuk sesi) ve Monty (kalın, sevimli ses) kayıtlıdır; bir kayıt yüklenemezse cihazın İngilizce sesi kullanılır. Mavi hoparlör düğmesi yönergeyi tekrar okur.</li><li>İlerleme bu sekme açık kaldığı sürece korunur (sayfa yenilense bile). Ana menüdeki “Sıfırla” her şeyi temizler.</li></ul></div></div>`);
  m.querySelector('.xbtn').onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};$('#stage').append(m);
}

