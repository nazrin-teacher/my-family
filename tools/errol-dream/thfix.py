import numpy as np,tts,tts2
from scipy.signal import butter,sosfilt
src=open('dream_gen.py').read().split('jobs=[')[0]; G={}; exec(src,G)
K=tts.kok()
def frames(a,sr,lo,hi):
    x=sosfilt(butter(4,[lo,hi],'bp',fs=sr,output='sos'),a);f=int(.01*sr);n=len(a)//f
    return np.sqrt((x[:n*f].reshape(n,f)**2).mean(1)),f
def th_shape(a,sr,att_db=14,gain_db=-4,word_end=None):
    # locate the last fricative (strong 4-9k, weak <1k) and turn the sibilant hiss into a softer, flatter /θ/
    H,f=frames(a,sr,4000,9000);L,_=frames(a,sr,80,1000)
    fric=(H>0.25*H.max())&(L<0.25*L.max())
    idx=np.where(fric)[0]
    if word_end is not None: idx=idx[idx*f<word_end]
    if not len(idx): return a,None
    e=idx[-1];s=e
    while s-1>=0 and fric[s-1]: s-=1
    s0,e0=s*f,(e+1)*f;seg=a[s0:e0].copy()
    hi=sosfilt(butter(4,3500,'hp',fs=sr,output='sos'),seg);lo=seg-hi
    seg2=(lo+hi*10**(-att_db/20))*10**(gain_db/20)
    # add a little broadband (flat) noise like a dental fricative
    rng=np.random.default_rng(1);nz=rng.standard_normal(len(seg))*np.abs(seg).mean()*0.6*10**(gain_db/20)
    nz=sosfilt(butter(2,[1500,7000],'bp',fs=sr,output='sos'),nz)
    out=a.copy();w=np.ones(len(seg));c=min(len(seg)//4,int(.005*sr));w[:c]=np.linspace(0,1,c);w[-c:]=np.linspace(1,0,c)
    out[s0:e0]=seg*(1-w)+(seg2+nz)*w
    return out,(s0/sr,e0/sr)
def shifted(text,sp=0.85,ph=False):
    a,sr=K.create(text,voice='af_bella',speed=sp,is_phonemes=ph,lang='en-us');a=tts2.trim2(np.asarray(a,np.float32),sr)
    return G['ff'](a,sr,'rubberband=pitch=1.18921:formant=preserved:pitchq=quality,'+G['LN']),24000
if __name__=='__main__':
    for t in ['Mouth!','One mouth!',"I've got one mouth."]:
        a,sr=shifted(t)
        for att,gd in [(0,0),(10,-3),(14,-4),(20,-6),(26,-8)]:
            b,seg=th_shape(a,sr,att,gd) if att else (a,None)
            print(t,att,gd,seg,tts2.check(b,sr,t)[1])
