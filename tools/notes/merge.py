import json, re
# Section 2.2: the notes ask "Sources of Islamic Law" as Q16 to Q23; Sir wants it as one topic (17 Dec 2026)
n=json.load(open('notes-gen.json'))
sec=next(b for b in n if b['s']=='2.2'); ts=sec['topics']
if not any(t['t'].startswith('Q16–Q23') for t in ts):   # already merged: run again safely
    i=next(k for k,t in enumerate(ts) if t['t'].startswith('Q16 ·')); j=next(k for k,t in enumerate(ts) if t['t'].startswith('Q23 ·'))
    grp=ts[i:j+1]
    pp=[]; pages=[]
    for t in grp:
        for k in t['k']:
            m=re.match(r'Came in \d+ past papers?: (.+?)( and more)?$',k)
            if m: pp+= [x.strip() for x in m.group(1).split(',')]
            m=re.search(r'page (\d+)$',k)
            if m: pages.append(int(m.group(1)))
    # the past papers printed on those pages (the parser misses Q17's list)
    txt=open('d8c012ca-DOC-20261207-WA0029.txt').read()
    for p in txt.split('\f'):
        pg=re.search(r'PAG\s?E\s+(\d+)',p)
        if pg and min(pages)<=int(pg.group(1))<=max(pages) and 'Section 2.2' in p: pp+=[x.replace(' ','') for x in re.findall(r'[JNSW] ?\d{4}/P\d+/Q\d+',p)]
    pp=list(dict.fromkeys(pp))
    merged={'t':'Q16–Q23 · Sources of Islamic Law','k':[
      'Hadith Qudsi and Hadith Nabawi: the difference',
      'How the Qur’an and Hadith are used together in law-making',
      'Ijma and Qiyas, and how they are used',
      'How the four sources of Islamic law are used together in law-making',
      'Came in %d past papers: %s%s'%(len(pp),', '.join(pp[:6]),' and more' if len(pp)>6 else ''),
      'Sir Fazil’s notes 2.2, pages %d to %d'%(min(pages),max(pages))],'g':None}
    if not ts[i]['t'].startswith('Q16–Q23'):
        sec['topics']=ts[:i]+[merged]+ts[j+1:]
# Section 1.2 Q1 to Q3 are the stages of the Qur'an's compilation; say so in the name (17 Dec 2026)
REN={'Q1 · Stage 1 and 2':'Q1 · Stage 1 and 2 compilation','Q2 · Stage 2 and 3':'Q2 · Stage 2 and 3 compilation','Q3 · Stage 1, 2 and 3':'Q3 · Stage 1, 2 and 3 compilation'}
for t in next(b for b in n if b['s']=='1.2')['topics']: t['t']=REN.get(t['t'],t['t'])
json.dump(n,open('notes-gen.json','w'),ensure_ascii=False,indent=1)
print(len(sec['topics']))

# Section 1.1 is the 15 passages; the handout line and the three themes are not questions. The themes become the
# heading (g) of the passages under them, so 1.1 has 15 topics and topic n is passage n (17 Dec 2026)
s11=next(b for b in n if b['s']=='1.1')
if any(not t['t'].startswith('Passage #') for t in s11['topics']):
    out=[]; g=None
    for t in s11['topics']:
        if t['t'].startswith('Handout'): continue
        if not t['t'].startswith('Passage #'): g=t['t'].replace('Allah in himself','Allah in Himself'); continue
        t['g']=g; out.append(t)
    s11['topics']=out
json.dump(n,open('notes-gen.json','w'),ensure_ascii=False,indent=1)
print('1.1', len(s11['topics']), sorted(set(t['g'] for t in s11['topics'])))
