import json,os,re,sys,subprocess,tempfile,numpy as np,soundfile as sf,tts,tts2,sonset
OUT='/home/claude/my-family/errol/dream/audio/'
L=json.load(open('dream/lines.json'))
REP='dream/gen.json'
rep=json.load(open(REP)) if os.path.exists(REP) else {}
def slug(t): return (re.sub(r"[^a-z0-9]+",'_',t.lower().replace("'",'')).strip('_')[:60] or 'x')
def ff(a,sr,af):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name,a,sr)
        out=subprocess.run(['ffmpeg','-v','quiet','-i',t.name,'-af',af,'-ar','24000','-ac','1','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(out,np.float32).copy()
LN='loudnorm=I=-16:TP=-1.5:LRA=11'
def make(text,who,speed):
    if who=='e':
        a,sr=tts.synth(text,voice='af_bella',speed=speed); a=tts2.trim2(a,sr)
        if re.match(r"^(s|sh)",text.strip().lower()):
            a2,_=sonset.clean_s(a,sr); a=a2 if a2 is not None else a
        return ff(a,sr,'rubberband=pitch=1.18921:formant=preserved:pitchq=quality,'+LN),24000
    a,sr=tts.synth(text,voice='am_fenrir',speed=speed); a=tts2.trim2(a,sr)
    return ff(a,sr,LN),24000
def ttsText(t):
    t={'3':'Three!','2':'Two!','1':'One!'}.get(t,t)
    return t
jobs=[('e',t) for t in L['e']]+[('m',t) for t in L['m']]
used={}
for i,(who,t) in enumerate(jobs):
    key=who+'|'+t; fn=slug(t); n=2
    while (who,fn) in used and used[(who,fn)]!=t: fn=slug(t)+'_'+str(n); n+=1
    used[(who,fn)]=t
    if key in rep and os.path.exists(OUT+rep[key]['file'].split('audio/')[1]): continue
    base=ttsText(t); stem=re.sub(r'[.!?]+$','',base); p=base[len(stem):] or '.'
    variants=[base]
    if 'Errol' in base: variants=[base.replace('Errol','Errel'),base.replace('Errol','Erroll'),base]
    tries=[(v,0.9) for v in variants]+[(re.sub(r'[.!?]+$','',v)+q,sp) for v in variants for sp in (0.85,0.95,0.8) for q in dict.fromkeys([p,'!','.'])]
    best=None
    for tt,sp in tries:
        a,sr=make(tt,who,sp); sc,h=tts2.check(a,sr,t)
        if best is None or sc<best[0]: best=(sc,tt,sp,h,a,sr)
        if sc==0: break
    os.makedirs(OUT+who,exist_ok=True)
    tts2.mp3(best[4],best[5],OUT+who+'/'+fn+'.mp3')
    rep[key]=dict(text=t,file='dream/audio/'+who+'/'+fn+'.mp3',score=best[0],used=best[1],speed=best[2],heard=best[3],dur=round(len(best[4])/best[5],2))
    if i%10==0: json.dump(rep,open(REP,'w'),indent=1); print(i,len(jobs),flush=True)
json.dump(rep,open(REP,'w'),indent=1)
vm={('e|' if k.startswith('e|') else 'm|')+v['text']:v['file'] for k,v in rep.items()}
json.dump(vm,open('dream/voice_map.json','w'),ensure_ascii=False,indent=0)
bad=[(v['score'],k,v['heard']) for k,v in rep.items() if v['score']>0]
print('done',len(rep),'imperfect',len(bad));[print(x) for x in sorted(bad,reverse=True)[:40]]
