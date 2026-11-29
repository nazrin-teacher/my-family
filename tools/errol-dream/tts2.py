import numpy as np, soundfile as sf, subprocess, tempfile, tts, asr
def trim2(a,sr):
    # gentle trim: threshold relative to peak (-40 dB), keep 150 ms before and 250 ms after so soft f/th/sh survive
    pk=np.abs(a).max() or 1
    env=np.convolve(np.abs(a),np.ones(int(0.01*sr))/int(0.01*sr),'same')
    on=np.where(env>pk*0.01)[0]
    if len(on)==0: return a
    s=max(0,on[0]-int(0.15*sr)); e=min(len(a),on[-1]+int(0.25*sr))
    a=a[s:e].copy(); f=int(0.008*sr); a[:f]*=np.linspace(0,1,f); a[-int(0.05*sr):]*=np.linspace(1,0,int(0.05*sr)); return a
def render(text,voice='af_heart',speed=0.9,lang='en-us'):
    a,sr=tts.synth(text,voice=voice,speed=speed,lang=lang); a=trim2(a,sr)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name,a,sr)
        out=subprocess.run(['ffmpeg','-v','quiet','-i',t.name,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','24000','-ac','1','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(out,np.float32),24000
def check(a,sr,ref):
    import scipy.signal as ss
    x=ss.resample_poly(a,2,3).astype(np.float32)
    h=asr.transcribe(x); return asr.wer(ref,h[0])+asr.wer(ref,h[1]),h
def mp3(a,sr,out):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name,a,sr); subprocess.run(['ffmpeg','-v','quiet','-y','-i',t.name,'-b:a','64k',out],check=True)

def norm_mp3(a,sr):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name,a,sr)
        out=subprocess.run(['ffmpeg','-v','quiet','-i',t.name,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','24000','-ac','1','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(out,np.float32)
