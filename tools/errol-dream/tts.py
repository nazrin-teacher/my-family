import numpy as np, soundfile as sf, subprocess, os, tempfile
from kokoro_onnx import Kokoro
D=os.path.dirname(os.path.abspath(__file__))+'/models/'
K=None
def kok():
    global K
    if K is None: K=Kokoro(D+'kokoro-v1.0.onnx',D+'voices-v1.0.bin')
    return K
def synth(text,voice='af_heart',speed=0.9,lang='en-us'):
    a,sr=kok().create(text,voice=voice,speed=speed,lang=lang)
    return np.asarray(a,np.float32),sr
def trim(a,sr,thr=0.01,pad=0.06):
    on=np.where(np.abs(a)>thr)[0]
    if len(on)==0: return a
    s=max(0,on[0]-int(pad*sr)); e=min(len(a),on[-1]+int(pad*sr*2))
    a=a[s:e].copy(); f=int(0.01*sr); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f); return a
def save_mp3(a,sr,out):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name,a,sr)
        subprocess.run(['ffmpeg','-v','quiet','-y','-i',t.name,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','24000','-ac','1','-b:a','64k',out],check=True)
def make(text,out,**kw):
    a,sr=synth(text,**kw); a=trim(a,sr); save_mp3(a,sr,out); return out
