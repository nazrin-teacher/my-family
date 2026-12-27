import json,subprocess,os,sys
sys.path.insert(0,'.');import vox
p='/home/claude/wigu/data/cues2.json';r=json.load(open(p));A='/home/claude/wigu/audio2/'
for k,v in r.items():
    f=A+v['file'];I,P=vox.lufs(f)
    if I is None:continue
    g=-16-I
    if abs(g)<1.0 and P<-1.0:v['lufs'],v['peak']=I,P;continue
    tmp=A+'_t.mp3'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-af',f'volume={g:.2f}dB,alimiter=limit=0.7:level=false:attack=2:release=40','-ac','1','-ar','24000','-b:a','64k',tmp],check=True)
    os.replace(tmp,f);v['lufs'],v['peak']=vox.lufs(f)
json.dump(r,open(p,'w'),indent=1)
I=[v['lufs'] for v in r.values()];P=[v['peak'] for v in r.values()]
print('LUFS',min(I),max(I),'peak max',max(P))
