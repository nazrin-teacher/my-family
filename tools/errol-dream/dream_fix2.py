import json,re,sys,numpy as np,tts,tts2,asr
from scipy.signal import butter,sosfilt
src=open('dream_gen.py').read().split('jobs=[')[0]; G={}; exec(src,G)
asr.SAME.update({'i':'eye','superstar':'super star','knows':'nose',"no's":'nose','forearms':'four arms'})
K=tts.kok()
rep=json.load(open('dream/gen.json'))
def mk(text,who,sp,ph=False,pitch=1.18921):
    a,sr=K.create(text,voice='af_bella' if who=='e' else 'am_fenrir',speed=sp,is_phonemes=ph,lang='en-us'); a=tts2.trim2(np.asarray(a,np.float32),sr)
    af=(f'rubberband=pitch={pitch}:formant=preserved:pitchq=quality,' if who=='e' else '')+G['LN']
    return G['ff'](a,sr,af),24000
def boost(a,sr,ms=280,g=2.5):
    n=int(ms/1000*sr);hi=sosfilt(butter(4,3000,'hp',fs=sr,output='sos'),a[-n:]);b=a.copy();b[-n:]+=hi*(g-1);return (b/max(1,np.abs(b).max()/0.97)).astype(np.float32)
targets=[k for k,v in rep.items() if re.search(r"mouth|^e\|Eye!|^e\|Yes! Eye!|^e\|Head!$|^e\|Eight!$|Errol",k)]
only=sys.argv[1:]
if only: targets=[k for k in targets if any(o in k for o in only)]
print(len(targets),targets,flush=True)
for k in targets:
    v=rep[k];who,t=k.split('|',1)
    if v['score']==0 and 'Errol' not in t and 'mouth' not in t: continue
    cur=asr.wer(t,v['heard'][0])+asr.wer(t,v['heard'][1])
    if cur==0: continue
    base=t.replace('Errol','Errel')
    ph=K.tokenizer.phonemize(base,'en-us')
    C=[]
    for sp in (0.85,0.75,0.95):
        C+= [(ph,sp,True,1.18921,False),(ph,sp,True,1.18921,True),(ph,sp,True,1.12246,True)]
        if 'ɛɹəl' in ph or 'ɛɹɛl' in ph or 'Errel' in base: C+=[(re.sub(r'ˈɛɹ\S*l','ˈɛɹəl',ph),sp,True,1.18921,False),(re.sub(r'ˈɛɹ\S*l','ˈɛɹɑl',ph),sp,True,1.18921,False)]
        if t.startswith('Eye') or 'Eye!' in t: C+=[(ph.replace('ˈaɪ','ˈɑːɪ'),sp,True,1.18921,False),('ˈaɪ.',sp,True,1.18921,False) if t=='Eye!' else (ph,sp,True,1.12246,False)]
    best=(cur,None)
    for p,sp,isph,pitch,bo in C:
        try: a,sr=mk(p,who,sp,isph,pitch)
        except Exception as e: print('ERR',e); continue
        if bo: a=boost(a,sr)
        sc,h=tts2.check(a,sr,t)
        if sc<best[0]: best=(sc,(p,sp,pitch,bo,h,a,sr))
        if sc==0: break
    if best[1]:
        p,sp,pitch,bo,h,a,sr=best[1];tts2.mp3(a,sr,'/home/claude/my-family/errol/'+v['file'])
        v.update(score=best[0],used='PH:'+p+f' pitch={pitch}'+(' +boost' if bo else ''),speed=sp,heard=h,dur=round(len(a)/sr,2))
    print(round(best[0],2),'(was',round(cur,2),')',k,v['heard'],flush=True)
    json.dump(rep,open('dream/gen.json','w'),indent=1)
