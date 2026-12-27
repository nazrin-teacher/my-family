import sys,json,os,re,numpy as np
sys.path.insert(0,'/home/claude/wigu/data')
import script as S, vox
OUT='/home/claude/my-family/jobs/audio/';os.makedirs(OUT,exist_ok=True)
REP='/home/claude/wigu/data/cues.json'
rep=json.load(open(REP)) if os.path.exists(REP) else {}
V={'f':'af_bella','m':'am_michael','t':'af_sarah','s':'am_puck','all':'af_kore','g':'af_heart'}
TAKE={'L':(0.72,0.70),'N':(0.88,0.36)}  # speed, pause between sentences (s)
def sents(t):return [x for x in re.split(r'(?<=[.!?])\s+',t.strip()) if x]
def make(text,voice,speed,gap):
    parts=[];sr=24000
    for s in sents(text):
        a,sr=vox.render(s,voice,speed);parts+= [a,np.zeros(int(gap*sr),np.float32)]
    return np.concatenate(parts[:-1]),sr
def job(cid,role,text,voice,take=None,display=None):
    key=cid+('_'+take if take else '')
    if key in rep and os.path.exists(OUT+rep[key]['file']):return
    sp0,gap=TAKE[take or 'L']
    best=None
    for sp in (sp0,sp0-0.04,sp0+0.04,sp0-0.08):
        a,sr=make(text,voice,sp,gap);lo,hi,hs=vox.check(a,sr,text)
        if best is None or hi<best[0]:best=(hi,sp,hs,a,sr)
        if hi==0:break
    hi,sp,hs,a,sr=best;fn=key.replace('.','_')+'.mp3';vox.save_mp3(a,sr,OUT+fn)
    I,P=vox.lufs(OUT+fn);d=len(a)/sr;words=len(text.split())
    rep[key]=dict(cue=cid,take=take or 'chunk',role=role,display=display or text,spoken=text,voice=voice,speed=sp,file=fn,dur=round(d,2),wpm=round(words/d*60),asr_wer=round(hi,2),heard=hs,lufs=I,peak=P,review='unreviewed')
    json.dump(rep,open(REP,'w'),indent=1)
    print(key,round(hi,2),round(d,2),rep[key]['wpm'],'|',hs[0] if hi else '',flush=True)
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
