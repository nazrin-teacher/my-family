import sys,json,os,re,numpy as np
sys.path.insert(0,'/home/claude/wigu/data')
import script as S, vox
OUT='/home/claude/wigu/audio2/';os.makedirs(OUT,exist_ok=True)
REP='/home/claude/wigu/data/cues2.json'
rep=json.load(open(REP)) if os.path.exists(REP) else {}
V={'f':'af_bella','m':'am_michael','t':'af_sarah','s':'am_puck','all':'af_kore','g':'af_heart'}
FIX={'lˈɔɪɚ':'lˈɔːjɚ'}
TAKE={'L':(0.58,0.30,0.75),'N':(0.70,0.12,0.35)}  # speed, comma pause, sentence pause (s)
def twice(w,v,sp):
    k=vox.K();ph=k.tokenizer.phonemize(w+' '+w,'en-us')
    for x,y in FIX.items():ph=ph.replace(x,y)
    a,sr=k.create(ph,voice=v,speed=sp,lang='en-us',is_phonemes=True,sentence_pause=0.8)
    a=np.asarray(a,np.float32);env=np.convolve(np.abs(a),np.ones(480)/480,'same');q=env<0.01*env.max()
    n=len(a);best=(0,0);i=int(.2*n)
    while i<int(.85*n):
        if q[i]:
            j=i
            while j<n and q[j]:j+=1
            if j-i>best[1]-best[0]:best=(i,j)
            i=j
        else:i+=1
    b=a[best[1]-int(.02*sr):];idx=np.where(np.abs(b)>0.02*np.max(np.abs(b)))[0]
    if len(b)<int(.3*sr) or not len(idx):return None,sr
    return b[max(0,idx[0]-int(.03*sr)):idx[-1]+int(.2*sr)],sr
def job(cid,role,text,voice,take=None,display=None):
    key=cid+('_'+take if take else '')
    if key in rep and os.path.exists(OUT+rep[key]['file']):return
    short=take is None
    tries=[]
    if short:
        sp0=0.8 if voice=='af_heart' else 0.74
        tries=[('direct',sp0),('direct',sp0-0.06)] if os.environ.get('NOTWICE') else [('twice',sp0),('direct',sp0),('twice',sp0-0.08)]
    else:
        sp0,cp,spp=TAKE[take]
        tries=[('line',sp0),('line',sp0-0.04),('line',sp0+0.03)]
    best=None
    for meth,sp in tries:
        if meth=='twice':
            t2=text[0].upper()+text[1:];a,sr=twice(t2,voice,sp)
            if a is None:continue
        elif meth=='direct':a,sr=vox.render2(text,voice,sp,fix=FIX)
        else:a,sr=vox.render2(text,voice,sp,clause=cp,sentence=spp,fix=FIX)
        lo,hi,hs=vox.check(a,sr,text)
        if best is None or hi<best[0]:best=(hi,sp,hs,a,sr,meth)
        if hi==0:break
    hi,sp,hs,a,sr,meth=best;fn=key.replace('.','_')+'.mp3';vox.save_mp3(a,sr,OUT+fn)
    I,P=vox.lufs(OUT+fn);d=len(a)/sr;words=len(text.split())
    rep[key]=dict(cue=cid,take=take or 'chunk',role=role,display=display or text,spoken=text,voice=voice,speed=sp,method=meth,file=fn,dur=round(d,2),wpm=round(words/d*60),asr_wer=round(hi,2),heard=hs,lufs=I,peak=P,review='unreviewed')
    json.dump(rep,open(REP,'w'),indent=1)
    print(key,round(hi,2),round(d,2),rep[key]['wpm'],meth,'|',hs[0] if hi else '',flush=True)
G=V['g']
guide=["Listen.","Who is it?","Find it!","You found it!","Look!","Your turn!","Well done!","Great job!","Listen again.","Show me!","Act it out!","What's missing?","Find a pair!","Whose is it?","Pack the bag!","Build the line!","Now the whole line!","Who is next?","Pass the turn!","Spin the wheel!","Slow, like a turtle.","Fast, like a rabbit.","Let's go!","Thank you!","Let's start the show!","Use the flashlight!","Finish the sentence!","Take the microphone!","Try this one.","Open the box!","Put the cars in order!","Here is a hint.","Look at the stage.","Close your eyes!","Open your eyes!"]
def slug(t):return re.sub(r'[^a-z0-9]+','_',t.lower().replace("'",'')).strip('_')
for t in guide:job('g.'+slug(t),'guide',t,G)
allr=S.ROLES
for r in allr:
    job(f"g.word.{r['id']}",'guide',r['name'].lower()+'.',G,display=r['name'].lower())
    job(f"g.this.{r['id']}",'guide',f"This is {r['a']} {r['name'].lower()}.",G)
for r in allr:
    v=V[r['v']];i=r['id'];nm=r['name'].lower()
    job(i+'.a',i,f"{r['a']} {nm}.",v,display=f"{r['a']} {nm}")
    job(i+'.want',i,f"I want to be {r['a']} {nm}.",v)
    job(i+'.prop',i,r['prop']+'.',v,display=r['prop'])
    job(i+'.act',i,r['act']+'.',v,display=r['act'])
    job(i+'.cost',i,r['cost']+'.',v,display=r['cost'])
    for tk in 'LN':
        for k,t in (('l1',r['l'][0]),('l2',r['l'][1]),('l3',r['l'][2]),('intro',' '.join(r['l'])),('c',r['c'])):job(f'{i}.{k}',i,t,v,tk)
        if r['h']:job(i+'.h',i,r['h'],v,tk)
        if r.get('h_alt'):job(i+'.h_alt',i,r['h_alt'],v,tk)
T=S.TEACHER;v=V['t']
for sec in ('opening','clothes','closing'):
    for n,t in enumerate(T[sec]):
        for tk in 'LN':job(f'teacher.{sec}{n+1}',  'teacher',t,v,tk)
for c,t in (('a','a teacher.'),('prop','books.'),('cost','glasses.')):job('teacher.'+c,'teacher',t,v,display=t[:-1])
for n,t in enumerate(S.STUDENT['lines']):
    for tk in 'LN':job(f'student.line{n+1}','student',t,V['s'],tk)
for k in ('dreams','work','bye'):
    for tk in 'LN':job('all.'+k,'all',S.ALL[k],V['all'],tk)
job('g.word.teacher','guide','teacher.',G,display='teacher')
job('g.word.student','guide','student presenter.',G,display='student presenter')
job('g.word.all','guide','all students.',G,display='all students')
for vk in ('f','m','t','s'):
    v=V[vk]
    job(f'v{vk}.grow','voice-'+vk,'When I grow up,',v,display='When I grow up,')
    job(f'v{vk}.iwant','voice-'+vk,'I want to be...',v,display='I want to be')
    job(f'v{vk}.stem','voice-'+vk,'When I grow up, I want to be...',v,display='When I grow up, I want to be …')
    job(f'v{vk}.have','voice-'+vk,"I'll have...",v,display="I'll have")
print('DONE',len(rep))
