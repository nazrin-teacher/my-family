import re, subprocess, numpy as np, soundfile as sf, os, tempfile
from kokoro_onnx import Kokoro
import sherpa_onnx
M='/home/claude/models/'
_k=None
def K():
    global _k
    if _k is None:_k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
    return _k
def render(text,voice,speed):
    a,sr=K().create(text,voice=voice,speed=speed,lang='en-us')
    a=np.asarray(a,dtype=np.float32)
    # trim silence, keep 60 ms head / 180 ms tail
    th=0.01*np.max(np.abs(a));idx=np.where(np.abs(a)>th)[0]
    if len(idx):a=a[max(0,idx[0]-int(.06*sr)):min(len(a),idx[-1]+int(.18*sr))]
    return a,sr
_w=_p=None
def _rec():
    global _w,_p
    if _w is None:
        d=M+'sherpa-onnx-whisper-base.en/'
        _w=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',language='en',task='transcribe',num_threads=2)
        d=M+'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'
        _p=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',joiner=d+'joiner.int8.onnx',tokens=d+'tokens.txt',model_type='nemo_transducer',num_threads=2)
    return _w,_p
NUM={'one':'1','two':'2','three':'3'}
SAME={'ill':'i will','im':"i am",'colour':'color','coloured':'colored','okay':'ok','t shirt':'tshirt','tshirt':'tshirt'}
def norm(s):
    s=s.lower().replace("’","'").replace('-',' ')
    s=re.sub(r"[^a-z0-9' ]+",' ',s).replace("'",'')
    s=' '.join(s.split())
    for a,b in SAME.items():s=re.sub(r'\b'+a+r'\b',b,s)
    return s.replace('t shirt','tshirt').split()
def wer(ref,hyp):
    r,h=norm(ref),norm(hyp);d=list(range(len(h)+1))
    for i in range(1,len(r)+1):
        p=d[:];d[0]=i
        for j in range(1,len(h)+1):d[j]=min(p[j]+1,d[j-1]+1,p[j-1]+(r[i-1]!=h[j-1]))
    return d[len(h)]/max(1,len(r))
def asr(a,sr):
    out=[]
    for r in _rec():
        s=r.create_stream();s.accept_waveform(sr,a);r.decode_stream(s);out.append(s.result.text.strip())
    return out
def check(a,sr,ref):
    hs=asr(a,sr);return min(wer(ref,h) for h in hs), max(wer(ref,h) for h in hs), hs
def save_mp3(a,sr,path):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name,a,sr)
        # two-pass-ish loudnorm to ~-16 LUFS, true peak -1.5 dBTP
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',t.name,'-af','loudnorm=I=-16:TP=-1.5:LRA=11,aresample=24000','-ac','1','-b:a','64k',path],check=True)
def lufs(path):
    r=subprocess.run(['ffmpeg','-i',path,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    I=re.findall(r'I:\s+(-?[\d.]+) LUFS',r);P=re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r)
    return float(I[-1]) if I else None,float(P[-1]) if P else None

def render2(text,voice,speed,clause=0.12,sentence=0.35,fix=None):
    """continuous render with real pauses at commas/sentence ends; optional phoneme fixes {from:to}"""
    k=K();ph=k.tokenizer.phonemize(text,'en-us')
    for a,b in (fix or {}).items():ph=ph.replace(a,b)
    a,sr=k.create(ph,voice=voice,speed=speed,lang='en-us',is_phonemes=True,clause_pause=clause,sentence_pause=sentence)
    a=np.asarray(a,np.float32)
    env=np.convolve(np.abs(a),np.ones(240)/240,'same');th=0.06*np.max(env);idx=np.where(env>th)[0]
    return a[max(0,idx[0]-int(.04*sr)):idx[-1]+int(.2*sr)],sr
def render_short(text,voice,speed,carrier='Okay,'):
    """short items: render after a carrier word + pause, then keep only the part after the pause (avoids Kokoro's onset vowel on very short inputs)"""
    k=K();a,sr=k.create(carrier+' '+text,voice=voice,speed=speed,lang='en-us',clause_pause=0.6)
    a=np.asarray(a,np.float32);env=np.convolve(np.abs(a),np.ones(240)/240,'same');th=0.02*np.max(env)
    quiet=env<th;best=(0,0);i=0;n=len(a)
    while i<n:
        if quiet[i]:
            j=i
            while j<n and quiet[j]:j+=1
            if j-i>best[1]-best[0] and i>int(.1*sr) and j<n-int(.1*sr):best=(i,j)
            i=j
        else:i+=1
    a=a[max(0,best[1]-int(.03*sr)):]
    idx=np.where(np.abs(a)>0.02*np.max(np.abs(a)))[0]
    return a[max(0,idx[0]-int(.03*sr)):idx[-1]+int(.2*sr)],sr
