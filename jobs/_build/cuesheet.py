import sys,json,csv
sys.path.insert(0,'/home/claude/wigu/data');import script as S
cues=json.load(open('/home/claude/wigu/data/cues2.json'))
R={r['id']:r for r in S.ROLES}
def stress(c):
    r=R.get(c['role'])
    if r:
        for k in ('prop','act','cost'):
            pass
        t=c['spoken'].lower();out=[]
        nm=r['name'].lower()
        if nm in t:out.append(nm)
        for k in ('prop','act','cost'):
            v=r[k].lower().replace('a ','').replace('an ','')
            w=v.split()[-1]
            if w in t and w not in out:out.append(w)
        if 'grow' in t:out.insert(0,'grow')
        return ', '.join(out)
    return ''
def emotion(c):
    if c['role']=='guide':return 'warm, encouraging'
    if c['take']=='chunk':return 'clear, friendly'
    if '?' in c['spoken']:return 'curious, inviting (hand-off)'
    return 'proud, happy'
gest={r['id']:r['g'] for r in S.ROLES};gest.update(teacher=S.TEACHER['g'],student=S.STUDENT['g'],all=S.ALL['g'])
with open('/home/claude/my-family/jobs/_build/cue-sheet.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow(['cue_id','take','role','display_text','spoken_text','accent','voice','pace_setting','words_per_minute','stressed_words','emotion','gesture','duration_s','file','asr_check','review_status'])
    for k,c in sorted(cues.items()):
        w.writerow([c['cue'],{'L':'learning','N':'natural','chunk':'chunk'}[c['take']],c['role'],c['display'],c['spoken'],'General American (synthetic)',c['voice'],c['speed'],c['wpm'],stress(c),emotion(c),gest.get(c['role'],''),c['dur'],'audio/'+c['file'],'pass' if c['asr_wer']==0 else 'check: heard "%s"'%c['heard'][0],'UNREVIEWED – needs a proficient English speaker'])
print('rows',len(cues))
