import numpy as np,tts,tts2
from thfix import frames,K,G
def raw(text,sp=0.85,ph=False,v='af_bella'):
    a,sr=K.create(text,voice=v,speed=sp,is_phonemes=ph,lang='en-us');return np.asarray(a,np.float32),sr
def last_fric(a,sr):
    H,f=frames(a,sr,2500,9000);L,_=frames(a,sr,80,900)
    fr=(H>0.15*H.max())&(L<0.2*L.max());idx=np.where(fr)[0]
    if not len(idx):return None
    e=idx[-1];s=e
    while s>0 and fr[s-1]:s-=1
    return s*f,(e+1)*f
def first_fric(a,sr):
    H,f=frames(a,sr,2500,9000);L,_=frames(a,sr,80,900);on=np.where(np.abs(a)>0.01*np.abs(a).max())[0][0]//f
    fr=(H>0.15*H.max())&(L<0.2*L.max());i=on
    while i<len(fr) and not fr[i]:i+=1
    s=i
    while i<len(fr) and fr[i]:i+=1
    return s*f,i*f
def make_mouth(text,sp=0.85,donor='thin',gain=1.0,ext=1.0):
    a,sr=raw(text,sp)
    seg=last_fric(a,sr)
    d,_=raw(donor,sp);ds,de=first_fric(d,sr);th=d[ds:de]*gain
    if ext>1:th=np.concatenate([th,th[::-1]])[:int(len(th)*ext)]
    c=int(.006*sr);th=th.copy();th[:c]*=np.linspace(0,1,c);th[-c:]*=np.linspace(1,0,c)
    s,e=seg;out=np.concatenate([a[:s],th,a[e:]]).astype(np.float32)
    out=tts2.trim2(out,sr)
    return G['ff'](out,sr,'rubberband=pitch=1.18921:formant=preserved:pitchq=quality,'+G['LN']),24000
if __name__=='__main__':
    for t in ['Mouth!','One mouth!',"I've got one mouth.",'Find the mouth!']:
        for donor in ['thin','think','thank you']:
            for g in (0.7,1.0,1.4):
                b,sr=make_mouth(t,donor=donor,gain=g);print(t,donor,g,tts2.check(b,sr,t)[1])
