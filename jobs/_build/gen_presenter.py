# TV Presenter clips (synthetic child voice, Qwen3-TTS) and the two guide clips that name the role. usage: gen_presenter.py speak|finish
import os,sys,json,re,glob,numpy as np,soundfile as sf
B=os.path.dirname(os.path.abspath(__file__));J=os.path.dirname(B);W=os.path.dirname(os.path.dirname(J));V=W+'/when-i-grow-up/voice';TK=W+'/work/presenter_takes';os.makedirs(TK,exist_ok=True)
sys.path[:0]=[B,V];import script as S
R=next(r for r in S.ROLES if r['id']=='presenter');nm=S.low(R);LINE={'presenter.l1':R['l'][0],'presenter.l2':R['l'][1],'presenter.l3':R['l'][2],'presenter.c':R['c'],'presenter.h':R['h'],'presenter.line1':R['t'][0],'presenter.line2':R['t'][1]}
SHORT={'presenter.a':(f"{R['a']} {nm}.",f"{R['a']} {nm}"),'presenter.want':(f"I want to be {R['a']} {nm}.",)*2,'presenter.prop':(R['prop']+'.',R['prop']),'presenter.act':(R['act']+'.',R['act']),'presenter.cost':(R['cost']+'.',R['cost']),'vs.grow':('When I grow up,',)*2,'vs.iwant':('I want to be...','I want to be'),'vs.stem':('When I grow up, I want to be...','When I grow up, I want to be …'),'vs.have':("I'll have...","I'll have")}
GUIDE={'g.word.presenter':(nm+'.',nm),'g.this.presenter':(f"This is {R['a']} {nm}.",)*2}
up=lambda t:t[0].upper()+t[1:]
if sys.argv[1]=='speak':
    import torch;from qwen_tts import Qwen3TTSModel
    m=Qwen3TTSModel.from_pretrained(W+'/tts/models/base',device_map='mps',dtype=torch.bfloat16,attn_implementation='sdpa')
    g=[sf.read(f'{J}/audio/g_this_{x}.mp3') for x in ('firefighter','police','ballet','photographer')];sr=g[0][1];sf.write(TK+'/guide_ref.wav',np.concatenate([np.concatenate([a,np.zeros(int(.25*sr))]) for a,_ in g]),sr)
    P=m.create_voice_clone_prompt(ref_audio=V+'/ref/Presenter_5.wav',ref_text=json.load(open(V+'/ref/Presenter.txt')));Q=m.create_voice_clone_prompt(ref_audio=TK+'/guide_ref.wav',ref_text='This is a firefighter. This is a police officer. This is a ballet dancer. This is a photographer.')
    for q,D in ((P,{**LINE,**{k:v[0] for k,v in SHORT.items()}}),(Q,{k:v[0] for k,v in GUIDE.items()})):
        for k,t in D.items():
            for n in range(4):
                f=f'{TK}/{k}~{n}.wav'
                if os.path.exists(f):continue
                torch.manual_seed(77*n+5);w,sr=m.generate_voice_clone(text=up(t),language='English',voice_clone_prompt=q,max_new_tokens=130);sf.write(f,w[0],sr);print(k,n,round(len(w[0])/sr,2),flush=True)
    print('SPEAK_DONE');sys.exit()
from dsp import *;from faster_whisper import WhisperModel
m=WhisperModel(W+'/tts/models/whisper',device='cpu',compute_type='int8',cpu_threads=6)
N=lambda s:re.sub(r"[^a-z' ]",' ',s.lower().replace('’',"'").replace('.','').replace('t v','tv')).split()
def wer(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[:];d[0]=i
        for j,y in enumerate(b,1):d[j]=min(p[j]+1,d[j-1]+1,p[j-1]+(x!=y))
    return d[len(b)]/max(1,len(a))
def hear(x):
    s,_=m.transcribe(resample_poly(x,1,3).astype(np.float32),beam_size=3,language='en',condition_on_previous_text=False);return ' '.join(q.text.strip() for q in s)
cues=json.load(open(B+'/cues.json'));cues={k:v for k,v in cues.items() if v['role']!='student' and k!='g.word.student' and not k.startswith('vs.')};best={};bad=[]
def save(key,cue,take,role,text,disp,x):
    x=np.asarray(x);x=x*10**((-16-lufs(x))/20);pk=np.abs(resample_poly(x,4,1)).max();lim=10**(-1.5/20)
    if pk>lim:x=np.tanh(x/lim*.9)*lim/np.tanh(max(1,pk/lim*.9)) if pk<lim*1.6 else x*lim/pk
    y=resample_poly(x,1,2).astype(np.float32);fn=key.replace('.','_')+'.mp3';sf.write(f'{J}/audio/{fn}',y,24000,format='MP3',bitrate_mode='CONSTANT',compression_level=.6)
    h=hear(x);e=wer(N(text),N(h));d=len(y)/24000
    if e:bad.append((key,h))
    cues[key]=dict(cue=cue,take=take,role=role,display=disp,spoken=text,voice='qwen3-tts guide match' if role=='guide' else 'qwen3-tts child',speed=1,method='designed synthetic voice',file=fn,dur=round(d,2),wpm=round(len(text.split())/d*60),asr_wer=round(e,2),heard=[h],lufs=round(lufs(x),1),peak=round(true_peak(x),1),review='unreviewed');print(key,round(d,2),cues[key]['wpm'],round(e,2),h)
def pick(k,t):
    c=[]
    for f in sorted(glob.glob(f'{TK}/{k}~*.wav')):
        x,sr=sf.read(f);x=trim(to48(x,sr),SR);w=len(t.split())/(len(x)/SR);c.append((wer(N(t),N(hear(x))),abs(w-2.3),x))
    return min(c,key=lambda z:z[:2])[2]
def pace(x,t,wps,mx):return stretch(x,min(mx,max(.92,len(t.split())/wps/(len(x)/SR-.14))))
for k,t in LINE.items():
    best[k]=pick(k,t)
    for tk,w,mx in (('L',2.0,1.28),('N',2.7,1.1)):save(f'{k}_{tk}',k,tk,'presenter',t,t,pace(best[k],t,w,mx))
for tk,w,mx,g in (('L',2.0,1.28,.6),('N',2.7,1.1,.3)):
    y=[]
    for k in ('l1','l2','l3'):y+=[pace(best['presenter.'+k],LINE['presenter.'+k],w,mx),np.zeros(int(g*SR))]
    t=' '.join(R['l']);save('presenter.intro_'+tk,'presenter.intro',tk,'presenter',t,t,np.concatenate(y[:-1]))
for D,role in ((SHORT,None),(GUIDE,'guide')):
    for k,(t,d) in D.items():save(k,k,'chunk',role or ('voice-s' if k[:3]=='vs.' else 'presenter'),t,d,pace(pick(k,t),t,2.2,1.2))
json.dump(cues,open(B+'/cues.json','w'),indent=1,ensure_ascii=False)
for f in glob.glob(J+'/audio/student_*.mp3')+[J+'/audio/g_word_student.mp3']:
    if os.path.exists(f):os.remove(f)
print('FINISH_DONE',len(cues),'to check:',bad)
