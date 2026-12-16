import json, re
d=json.load(open('notes.json'))
SECT={'1.1':(1,1,"15 Passages of the Holy Qur’an"),'1.2':(1,2,"History & Importance of the Qur’an"),'1.3':(1,3,"The Life of the Holy Prophet ﷺ"),'1.4':(1,4,"The First Islamic Community"),
 '2.1':(2,5,"20 Hadiths of the Holy Prophet ﷺ"),'2.2':(2,6,"History & Importance of Hadith"),'2.3':(2,7,"The 4 Rightly Guided Caliphs"),'2.4':(2,8,"Articles of Faith, Jihad & Pillars of Islam")}
def c(s):
    s=s.replace('\u202b','').replace('\u202c','').replace('\u200f','').replace('\u200e','')
    s=re.sub(r'\(\s*ﷺ\s*\)','ﷺ',s); s=re.sub(r'\s+',' ',s).strip()
    s=s.replace('Prophet(ﷺ','Prophet ﷺ').replace('Prophet ﷺ’s','Prophet’s ﷺ').replace('mes‐ sage','message').replace('‐ ','')
    return s
def caliph(num):
    return 'Hazrat Abu Bakr (R)' if num<=10 else 'Hazrat Umar (R)' if num<=18 else 'Hazrat Uthman (R)' if num<=23 else 'Hazrat Ali (R)' if num<=30 else 'All four Caliphs'
out=[]
for s,(paper,u,title) in SECT.items():
    ts=[]
    for t in d[s]['topics']:
        name=c(t['t']).replace('Hadith No 5: (','Hadith No 5 (').replace('Non- nancial','Non-financial').replace('ben- ets','benefits').replace('benets','benefits')
        k=[]
        paras=[re.sub(r'^\d+\s+','',c(p)) for p in (t.get('paras') or [])]
        paras=[p for p in paras if p and not re.match(r'(Introduction|Conclusion)$',p,re.I) and not re.search(r'refer|discussed already|previous',p,re.I) and len(p)>3]
        k+=paras[:9]
        q=t.get('q')
        if q:
            q=c(re.sub(r'([JNSW]\d{4}/P\d+/Q\d+[ab]?\s*)+','',q)); q=re.sub(r'^\(?a\)\s*','',q); q=re.sub(r'\s*Q\d+\s*\(a\).*$','',q)
            q=re.sub(r'PA R A \d.*$','',q).strip()
            if len(q)>25 and not q.lower().startswith(('refer','note')): k.append('Past paper question: '+q.rstrip(':'))
        pp=t.get('pp') or []
        if s not in ('1.1','2.1'):
            if pp: k.append('Came in '+str(len(pp))+' past paper'+('s' if len(pp)>1 else '')+': '+', '.join(pp[:6])+(' and more' if len(pp)>6 else ''))
        k.append(f"Sir Fazil’s notes {s}, page {t['page']}")
        grp=caliph(int(re.match(r'Q(\d+)',name).group(1))) if s=='2.3' and re.match(r'Q\d+',name) else None
        ts.append({'t':name,'k':k,'g':grp})
    out.append({'s':s,'p':paper,'u':u,'title':title,'topics':ts})
json.dump(out,open('notes-gen.json','w'),ensure_ascii=False)
for o in out: print(o['s'],o['title'],len(o['topics']))
print(json.dumps(out[2]['topics'][18],ensure_ascii=False)); print(json.dumps(out[6]['topics'][7],ensure_ascii=False)); print(json.dumps(out[5]['topics'][16],ensure_ascii=False))
