import re,json,os,sys
D=os.path.dirname(os.path.abspath(__file__))
src=open('/home/claude/my-family/errol/index.html',encoding='utf-8').read()
rd=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
def cut(s,a,b,new,incl_b=False):
    i=s.index(a); j=s.index(b,i)
    if incl_b: j+=len(b)
    return s[:i]+new+s[j:]
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:80],s.count(a)); return s.replace(a,b)
s=src
s=rep(s,'<title>Lesson 10 · School things & colours</title>','<title>Dream Adventure · Lessons 7–9</title>')
s=rep(s,"textContent=a?a.en:'Lesson 10';","textContent=a?a.en:'Dream Adventure';")
s=rep(s,'</style>',rd('extra.css')+'</style>')
# IMG: keep only what this section uses
m=re.search(r"const IMG=\{(.*?)\};",s,re.S)
items=dict(re.findall(r"(\w+):'([^']*)'",m.group(1)))
keep={k:items[k] for k in ['hello','bag','bye','face']}
s=s[:m.start()]+'const IMG={'+','.join(f"{k}:'{v}'" for k,v in keep.items())+'};'+s[m.end():]
s=rep(s,"const KEY='errol-l10-v1';","const KEY='errol-dream-v1';")
s=cut(s,'/* ================= sound ================= */','let actx=null;',rd('sound.js'))
s=cut(s,'/* ================= shared task builders','const ORDER=',rd('acts.js')+'let RUNsort=0;\n/* ---------- colour wheel + envelopes ---------- */\n')
# dance freezes: body-part tasks
s=re.sub(r"const DFREEZE=\[.*?\];","const DFREEZE=[{t:'Freeze!',p:'statue'},{t:'Freeze! Touch your nose!',bp:'nose',p:'point'},{t:'Freeze! Hands on your head!',p:'head'},{t:'Freeze like a statue!',p:'statue'},{t:'Freeze on one leg!',p:'oneleg'},{t:'Freeze! Touch your ears!',bp:'ear',p:'point'},{t:'Freeze! Show me your hands!',bp:'hand',p:'show'},{t:'Freeze! Close your eyes!',bp:'eye',p:'statue'},{t:'Freeze! Open your mouth!',bp:'mouth',p:'statue'},{t:'Freeze! Wiggle your fingers!',bp:'fingers',p:'show'},{t:'Freeze! Touch your legs!',bp:'leg',p:'point'}];",s,count=1,flags=re.S)
s=rep(s,"function vis(x){if(x.o)return obj(...x.o);","function vis(x){if(x.bp)return pic(x.bp);if(x.o)return obj(...x.o);")
s=rep(s,"${task?`<div class=\"task\">${(f.o||f.c||f.e)?","${task?`<div class=\"task\">${(f.bp||f.o||f.c||f.e)?")
s=rep(s,"const over=hold?`<span class=\"holdobj\">${obj(...hold)}</span>`:'';","const over=hold?`<span class=\"holdobj\">${typeof hold==='string'?pic(hold):obj(...hold)}</span>`:'';")
s=cut(s,'/* ================= activity list ================= */','/* ================= navigation ================= */',rd('tail.js'))
s=rep(s,"const api={body:B,P,idx:i,total:list.length,","const api={body:B,P,idx:i,total:list.length,alive:()=>my===tok,")
s=rep(s,"$('#tMeta').textContent=a?`${i+1}/${ACTS.length}`:'Lesson 10';","$('#tMeta').textContent=a?`${i+1}/${ACTS.length}`:'Lessons 7–9';")
s=rep(s,"if(a.id==='wheel'){S.wheel.sets={}};","if(a.id==='wheel'){S.wheel.sets={}};if(a.id==='tower')S.tower={a:0,b:0,i:0};")
# voices
vf=os.path.join(D,'voice_map.json')
if os.path.exists(vf):
    vm=json.load(open(vf)); s=re.sub(r"/\*VOICE\*/\{\}/\*/VOICE\*/","/*VOICE*/"+json.dumps(vm,ensure_ascii=False,separators=(',',':'))+"/*/VOICE*/",s)
out='/home/claude/my-family/errol/dream.html'
open(out,'w',encoding='utf-8').write(s); print(out,len(s))
