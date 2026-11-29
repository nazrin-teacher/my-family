"""Two independent speech recognisers (Parakeet TDT + Whisper small.en) used to check that every
recorded clip says exactly the intended sentence, plus simple signal checks (silence, clipping, gaps)."""
import re, subprocess, numpy as np, sherpa_onnx, os
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')

def _para():
    d = M + '/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx', decoder=d+'decoder.int8.onnx',
        joiner=d+'joiner.int8.onnx', tokens=d+'tokens.txt', model_type='nemo_transducer', num_threads=4)
def _whis():
    d = M + '/sherpa-onnx-whisper-small.en/'
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'small.en-encoder.int8.onnx', decoder=d+'small.en-decoder.int8.onnx',
        tokens=d+'small.en-tokens.txt', language='en', task='transcribe', num_threads=4)
R = None
def recs():
    global R
    if R is None: R = (_para(), _whis())
    return R

def load(path, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def transcribe(x, sr=16000):
    pad = np.zeros(int(0.3*sr), np.float32)
    x = np.concatenate([pad, x, pad])
    out = []
    for r in recs():
        s = r.create_stream(); s.accept_waveform(sr, x); r.decode_stream(s); out.append(s.result.text.strip())
    return out

NUM = {'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten',
       '11':'eleven','12':'twelve','13':'thirteen','14':'fourteen','15':'fifteen','16':'sixteen','17':'seventeen','18':'eighteen',
       '19':'nineteen','20':'twenty'}
SAME = {'ant':'aunt',"aren't":'aunt','arent':'aunt','auntie':'aunt','to':'two','too':'two','for':'four','ate':'eight','mom':'mum','mommy':'mummy',
        'okay':'ok','grandpa':'grandpa','granddad':'grandpa','grandad':'grandpa','gran':'grandma','mama':'mum','momo':'momo',
        'colour':'color','colours':'colors','favourite':'favorite','yay':'yay','hooray':'hooray','hurray':'hooray','pip':'pip',
        'its':"it's",'thats':"that's",'whats':"what's",'lets':"let's",'hes':"he's",'shes':"she's",'im':"i'm",'theyre':"they're",
        'heres':"here's",'theres':"there's",'youre':"you're",'dont':"don't",'cant':"can't",'mr':'mister'}
EXP = {"what's":'what is',"it's":'it is',"that's":'that is',"he's":'he is',"she's":'she is',"i'm":'i am',"let's":'let us',
       "they're":'they are',"here's":'here is',"there's":'there is',"you're":'you are',"don't":'do not',"can't":'cannot',
       "who's":'who is',"where's":'where is',"we're":'we are',"isn't":'is not',"i've":'i have',"you've":'you have',
       "we've":'we have',"i'll":'i will',"we'll":'we will',"you'll":'you will',"it'll":'it will',"didn't":'did not'}
def norm(t):
    t = t.lower().replace('’', "'").replace('-', ' ')
    t = re.sub(r"[^a-z0-9' ]", ' ', t)
    w = []
    for x in t.split():
        x = x.strip("'")
        if not x: continue
        x = NUM.get(x, x); x = SAME.get(x, x); x = EXP.get(x, x)
        w += x.split()
    return w

def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = list(range(len(h)+1))
    for i in range(1, len(r)+1):
        p, d[0] = d[0], i
        for j in range(1, len(h)+1):
            p, d[j] = d[j], min(d[j]+1, d[j-1]+1, p + (r[i-1] != h[j-1]))
    return d[len(h)] / max(1, len(r))

def signal(x, sr=16000):
    """Leading/trailing silence, peak, longest internal pause (s)."""
    a = np.abs(x)
    if len(a) == 0: return dict(dur=0, lead=0, tail=0, peak=0, gap=0)
    fr = int(0.02*sr); n = len(a)//fr
    env = a[:n*fr].reshape(n, fr).max(1) if n else np.array([a.max()])
    on = np.where(env > 0.02)[0]
    if len(on) == 0: return dict(dur=len(x)/sr, lead=len(x)/sr, tail=0, peak=float(a.max()), gap=0)
    lead = on[0]*0.02; tail = (n-1-on[-1])*0.02
    gaps = np.diff(on); gap = float((gaps.max()-1)*0.02) if len(gaps) else 0.0
    return dict(dur=round(len(x)/sr, 2), lead=round(lead, 2), tail=round(tail, 2), peak=round(float(a.max()), 3), gap=round(gap, 2))
