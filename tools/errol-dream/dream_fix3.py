import json,re,numpy as np,tts2,asr
from thfix import K,G
from thsplice import raw,last_fric,first_fric
asr.SAME.update({'i':'eye','superstar':'super star','knows':'nose',"no's":'nose','forearms':'four arms'})
rep=json.load(open('dream/gen.json'))
SH='rubberband=pitch=1.18921:formant=preserved:pitchq=quality,'+G['LN']
DON={}
def donor(name,sp):
    if (name,sp) not in DON:
        d,sr=raw(name,sp);s,e=first_fric(d,sr);th=d[s:e].copy();c=int(.006*sr);th[:c]*=np.linspace(0,1,c);th[-c:]*=np.linspace(1,0,c);DON[(name,sp)]=th
    return DON[(name,sp)]
def chunk_mouth(text,sp,dn):
    parts=re.split(r'(?<=[.!?])\s+',text.strip());out=[]
    for p in parts:
        a,sr=raw(p,sp);a=a[np.where(np.abs(a)>0.003)[0][0]:]
        if re.sub(r'[^a-z]','',p.lower()).endswith('mouth'):
            s,e=last_fric(a,sr);a=np.concatenate([a[:s],donor(dn,sp),a[e:]])
        a=a[:np.where(np.abs(a)>0.003)[0][-1]+1]
        out+= [a.astype(np.float32),np.zeros(int(.22*sr),np.float32)]
    a=tts2.trim2(np.concatenate(out[:-1]),sr);return G['ff'](a,sr,SH),24000
def eye(sp=0.85,cut=150):
    a,sr=raw('Eye!',sp);on=np.where(np.abs(a)>0.02*np.abs(a).max())[0][0];b=a[on+int(cut/1000*sr):].copy();f=int(.006*sr);b[:f]*=np.linspace(0,1,f)
    b=tts2.trim2(np.concatenate([np.zeros(int(.12*sr),np.float32),b]),sr);return G['ff'](b,sr,SH),24000
for k,v in rep.items():
    who,t=k.split('|',1)
    if who!='e':continue
    cur=asr.wer(t,v['heard'][0])+asr.wer(t,v['heard'][1])
    if cur==0: continue
    C=[]
    if t=='Eye!': C=[(lambda sp=sp,c=c:eye(sp,c),f'eye-cut sp{sp} c{c}') for sp,c in [(0.85,150),(0.9,130),(0.85,130),(0.9,150)]]
    elif 'mouth' in t.lower(): C=[(lambda sp=sp,dn=dn:chunk_mouth(t,sp,dn),f'th-splice {dn} sp{sp}') for sp in (0.85,0.9,0.8) for dn in ('thank you','thin','think')]
    else: continue
    best=(cur,None)
    for fn,desc in C:
        a,sr=fn();sc,h=tts2.check(a,sr,t)
        if sc<best[0]:best=(sc,(desc,h,a,sr))
        if sc==0:break
    if best[1]:
        desc,h,a,sr=best[1];tts2.mp3(a,sr,'/home/claude/my-family/errol/'+v['file']);v.update(score=best[0],used=desc,heard=h,dur=round(len(a)/sr,2))
    print(round(best[0],2),'(was',round(cur,2),')',t,v['heard'],flush=True)
    json.dump(rep,open('dream/gen.json','w'),indent=1)
print('FIX3_DONE')
