#!/usr/bin/env python3
"""Compiles ./sources into ./data/*.js. Every text keeps its source; see SOURCES.md."""
import json,re,math,os,glob,gzip,sys
sys.path.insert(0,'tools')
import gloss
from collections import Counter,defaultdict
S='sources/';out='data/'
os.makedirs(out,exist_ok=True)
for f in glob.glob(out+'*.js'): f.endswith('words.js') or os.remove(f)
J=lambda p:json.load(open(S+p,encoding='utf8'))
def emit(name,obj):
    with open(out+name+'.js','w',encoding='utf8') as f:
        f.write('BAYAN(%s,%s)\n'%(json.dumps(name),json.dumps(obj,ensure_ascii=False,separators=(',',':'))))
MARK=re.compile('[\u064b-\u065f\u0670\u0640\u06d6-\u06ed]')
def norm(s):
    s=re.sub('<[^>]+>','',s).replace('ﷺ','صلى الله عليه وسلم');s=MARK.sub('',s)
    s=re.sub('[أإآٱ]','ا',s).replace('ى','ي').replace('ة','ه');return re.sub('[^ء-ي ]',' ',s).split()

# ---------- Qur'an words ----------
W=defaultdict(list);cur=None
for pg in J('words.json'):
  for p in pg:
    for l in p['ayahs']:
      for w in l['words']:
        if w['type']!='word':continue
        m=re.match(r'wbw/(\d+)_(\d+)_(\d+)',w['audio'] or '')
        if m:cur=(int(m[1]),int(m[2]));n=int(m[3])
        else:n=0
        W[cur].append([w['uth'],'','',n])
M=defaultdict(dict)
for line in open(S+'morphology.txt',encoding='utf8'):
    loc,f,p,t=line.rstrip('\n').split('\t');s,a,w,_=map(int,loc.split(':'))
    M[(s,a)].setdefault(w,[]).append((f,p,t))
for k in M: assert len(M[k])==len(W[k]),(k,len(M[k]),len(W[k]))
def qe(k):return json.load(gzip.open(glob.glob(S+'qe/'+k+'-*.gz')[0]))
QE={k:qe(k) for k in ('saheeh','rwwad','moyassar','mokhtasar')}
ver=lambda f:{(int(c),int(v)):x['text'].strip() for c,d in QE[f]['verses'].items() for v,x in d.items()}
sah,rwd,muy,mok=ver('saheeh'),ver('rwwad'),ver('moyassar'),ver('mokhtasar')
fnote=lambda f:{(int(c),int(v)):x['footnotes'].strip() for c,d in QE[f]['verses'].items() for v,x in d.items()}
sfn,rfn=fnote('saheeh'),fnote('rwwad')
meta=J('quran.json')

# ---------- vocabulary ----------
fix=dict(l.split() for l in open('content/lemma-fixes.txt',encoding='utf8') if l.strip())
def clean(x):
    x=re.sub(r'\([^)]*\)|\[[^\]]*\]','',x);return re.sub(r'\s+',' ',x).strip(' ,.;:!?"-').lower()
cnt=Counter();gl=defaultdict(Counter);solo=defaultdict(Counter);refs=defaultdict(list);wl={}
for k in sorted(M):
    for i in range(1,len(M[k])+1):
        seg=M[k][i];T=[(f,p,t.split('|')) for f,p,t in seg]
        st=[x for x in T if 'PREF' not in x[2] and 'SUFF' not in x[2] and any(y.startswith('LEM:') for y in x[2])] or [x for x in T if any(y.startswith('LEM:') for y in x[2])][-1:]
        if not st:continue
        f,p,t=st[-1];d=dict(y.split(':',1) for y in t if ':' in y);key=(d['LEM'],p,d.get('ROOT',''))
        cnt[key]+=1;refs[key].append((k[0],k[1],i));wl[(k[0],k[1],i)]=key
hand={tuple(l.rstrip('\n').split('\t')[:3]):l.rstrip('\n').split('\t')[3] for l in open('content/glosses.tsv',encoding='utf8') if l.strip()}
TG=lambda x:{y for f,p,t in x for y in t.split('|')}
NOOF={'all','every','other than','like','some','before','after','behind','with','between','above','under','which','each','when','around','from the presence of','than','besides','no','what','who','alone','near'}
for k in M:
    n=len(M[k])
    for i in range(1,n+1):
        raw=M[k][i];seg=[(f,p,t.split('|')) for f,p,t in raw];nxt=M[k].get(i+1,[]);tn=TG(nxt)
        if any('INL' in x[2] for x in seg):W[k][i-1][1]='letters, Allah knows their meaning';W[k][i-1][2]=gloss.letters(W[k][i-1][0]);continue
        g=gloss.word(seg,lambda t,p,l,r:hand.get((l,p,r),''));st=seg[-1]
        lem=[y[4:] for x in seg for y in x[2] if y.startswith('LEM:')]
        if st[1]=='P' and 'NEG' in st[2] and lem[-1]=='لا' and any(x[1]=='V' for x in nxt):
            g=re.sub(r'\bno$','do not' if 'MOOD:JUS' in tn else 'not',g)
        if st[1]=='N' and not {'INDEF','PRON','PN','REL','DEM','INTG','COND','T','LOC'}&set(st[2]) and not any('DET' in x[2] for x in seg) and nxt and not any('CONJ' in x[2] or x[1]=='P' and 'DET' not in x[2] for x in nxt) and ('GEN' in tn or 'REL' in tn and 'GEN' in st[2]) and not any((' '+g).endswith(' '+z) for z in NOOF) and not re.search('( who | that |^one |^those )',' '+g+' ') and not ({'GEN','ADJ'}<=tn and not any('DET' in x[2] for x in nxt)):
            g=('in the name' if lem[0]=='ب' and lem[-1]=='اسْم' else g)+' of'
        if lem and lem[-1]=='دِين' and i>1 and 'LEM:يَوْم' in TG(M[k][i-1]):g='the Judgement'
        if not g:g='perhaps' if k==(15,2) and i==1 else '(adds emphasis)'
        W[k][i-1][1]=g;W[k][i-1][2]=gloss.translit(W[k][i-1][0])
def tidy(l,p):
    if p=='V' and l[0] not in 'ي':
        l=re.sub('(تْ|ت)$','',l) if l.endswith('َتْ') else l
        l=re.sub('[ُْ]$','َ',l)
        if re.search('[ء-ي]$',l) and l[-1] not in 'اىو':l+='َ'
    return l
order=cnt.most_common();vid={}
vocab=[]
for i,(key,n) in enumerate(order):
    lem,p,root=key;vid[key]=i
    g=hand[key]
    # example: shortest ayah containing the word
    ex=min(refs[key],key=lambda r:(abs(len(W[(r[0],r[1])])-6),r))
    r=refs[key];step=max(1,len(r)//24)
    vocab.append([tidy(fix.get(lem,lem),p),p,root,n,g,'%d:%d:%d'%ex,['%d:%d:%d'%x for x in r[::step][:24]] if i<4781 else []])
total=sum(cnt.values())
emit('core',{'surahs':[[m['name'],m['transliteration'],m['type'],m['total_verses']] for m in meta],'vocab':vocab,'total':total})

# ---------- packed surah files ----------
def pack(limit,build,prefix):
    index={};cur={};size=0;n=0
    def flush():
        nonlocal cur,size,n
        if cur:emit('%s%d'%(prefix,n),cur);n+=1
        cur={};size=0
    for s in range(1,115):
        o=build(s);z=len(json.dumps(o,ensure_ascii=False).encode())
        if size and size+z>limit:flush()
        cur[s]=o;size+=z;index[s]=n
    flush();return [index[s] for s in range(1,115)]
def qs(s):
    res=[]
    for a in range(1,meta[s-1]['total_verses']+1):
        k=(s,a);ws=[]
        for i,w in enumerate(W[k],1):
            ws.append([w[0],w[1],w[2],'~'.join('%s;%s;%s'%x for x in M[k][i]),vid.get(wl.get((s,a,i)),-1),w[3]])
        res.append([ws,sah[k],rwd[k],sfn[k],rfn[k]])
    return res
def ts(s):
    N=meta[s-1]['total_verses'];return {'mu':[muy[(s,a)] for a in range(1,N+1)],'mk':[mok[(s,a)] for a in range(1,N+1)]}
qi=pack(900_000,qs,'q');ti=pack(1_900_000,ts,'t')
emit('index',{'q':qi,'t':ti})

# ---------- hadith: HadeethEnc.com, text unchanged ----------
def he(l):
    d=json.load(gzip.open(glob.glob(S+'he/'+l+'-*.gz')[0]));return d,{r[0]:dict(zip(d['fields'],r)) for r in d['rows']}
AD,AR=he('ar');ED,EN=he('en');XF=AD['extraFields']
ids=sorted(AR,key=int);assert set(EN)<=set(AR)|set(EN)
cat={c[0]:[c[1],'',AD['parents'].get(c[0]) or '0',0] for c in AD['categories']}
for c in ED['categories']:
    if c[0] in cat:cat[c[0]][1]=c[1]
idx=[];chunk={};size=0;nc=0;hg={};inv=defaultdict(list)
def flush():
    global chunk,size,nc
    if chunk:emit('h%d'%nc,chunk);nc+=1
    chunk={};size=0
for k in sorted(set(AR)|set(EN),key=int):
    a=AR.get(k);e=EN.get(k);ex=dict(zip(XF,AD['extra'].get(k,['','',[]])))
    cs=[c for c in (ex['categories'] or []) if c in cat]
    at=a['hadith_text'] if a else e['hadith_text_ar']
    row=[at,e['hadith_text'] if e else '',e['explanation'] if e else '',a['explanation'] if a else e['explanation_ar'],e['benefits'] if e else '',a['benefits'] if a else e['benefits_ar'],a['word_meanings'] if a else '',(e['grade'],e['takhrij']) if e else ('',''),(a['grade'],a['takhrij']) if a else (e['grade_ar'],e['takhrij_ar']),ex['reference']]
    chunk[k]=row;size+=len(json.dumps(row,ensure_ascii=False).encode())
    g=8 if re.search('متفق عليه',row[8][1]) else 4 if re.search('رواه (البخاري|مسلم)',row[8][1]) else 0
    idx.append([int(k),(e['title'] if e else '').strip(),(a['title'] if a else e['title_ar']).strip(),cs,nc,g])
    w=norm(at);hg[k]=set(zip(w,w[1:],w[2:]));hg[k,'n']=len(w)
    for x in hg[k]:inv[x].append(k)
    if size>1_000_000:flush()
flush()
for i in idx:
    seen=set()
    for c in i[3]:
        while c and c!='0' and c not in seen:seen.add(c);cat[c][3]+=1;c=cat[c][2]
emit('hidx',{'list':idx,'cat':{k:v for k,v in cat.items() if v[3]},'v':[AD['version'],ED['version'],AD['updated'][:10],ED['updated'][:10]]})
print('hadith',len(idx),'with English',len(EN),'chunks',nc)
def match(w,floor):
    g=set(zip(w,w[1:],w[2:]))
    if len(g)<3:return None
    sc=Counter();T=0
    for t in g:
        wt=math.log(4000/len(inv.get(t,[0])));T+=wt
        for i in inv.get(t,[]):sc[i]+=wt
    if not sc:return None
    i,_=max(sc.items(),key=lambda z:(z[1]/T)-0.0006*hg[z[0],'n']+(.05 if z[0] in EN else 0))
    r=sc[i]/T;return (r,i) if r>=floor else None
printed=' '.join(norm(open(S+'umdah-print.txt',encoding='utf8').read().split('#META#Header#End#')[-1]))
um=[];unver=[]
for h in J('umdah.json'):
    txt=re.sub(r'\s+',' ',re.sub('<[^>]+>','',h['content'])).strip();w=norm(txt)
    fo=[' '.join(w[i:i+4]) for i in range(max(1,len(w)-3))];cov=sum(x in printed for x in fo)/len(fo)
    if cov<.6:unver.append(h['id'])
    m=match(w,.5)
    if not m:
        mt=' '.join(re.findall('«(.*?)»',txt));m=match(norm(mt),.62)
    um.append([h['id'],h['kitab_name'],h['bab_name'],h['rawi'],txt,h['hint'],int(m[1]) if m else 0,1 if cov>=.6 else 0])
print('umdah',len(um),'explained',sum(1 for x in um if x[6]),'in English',sum(1 for x in um if str(x[6]) in EN),'not confirmed against print',unver)
NT=open('content/nawawi-titles.txt',encoding='utf8').read().strip().split('\n');nw=[]
for h in J('nawawi.json')['hadiths']:
    t=re.sub(r'\s+',' ',h['arabic']).strip();t=re.sub('صلى الله عليه و ?سلم','ﷺ',t)
    c=[m.start() for m in re.finditer('رَوَاهُ|\\[رَوَاهُ',t)]
    if c and c[-1]>len(t)*.45:t=t[:c[-1]].strip(' ."\'[')
    t=re.sub(r'"([^"]*)"',r'«\1»',t.replace('“','"').replace('”','"'));t=re.sub(r'«\s+','«',t);t=re.sub(r'\s+»','»',t)
    t=re.sub(r'[\s.،"\[«]+$','',re.sub(r'(حَدِيثٌ حَسَنٌ|حديث حسن|بهذا اللفظ|، ، في «صحيحيهما» بهذه الحروف)[\s.،]*$','',t.strip(' .،')).strip());t=t+'.'
    m=match(norm(t),.3);nw.append([h['idInBook'],NT[h['idInBook']-1],t,int(m[1]) if m else 0,round(m[0],2) if m else 0])
print('nawawi',[(x[0],x[3],x[4],str(x[3]) in EN) for x in nw if x[4]<.6 or str(x[3]) not in EN])
sy=open(S+'siyar.txt',encoding='utf8').read().split('\n');bios={}
for e in json.load(open('content/siyar.json',encoding='utf8')):
    i=next(i for i,l in enumerate(sy) if l.startswith('###') and e['line'] in l);t=[]
    for l in sy[i+1:i+3000]:
        if re.search(r'^### \|\|\| AUT \d+ - ',l) and 'NOTMATCH' not in l:break
        t.append(l)
    t='\n'.join(t);v,p=re.search(r'PageV(\d+)P(\d+)',t).groups()
    t=re.sub(r'__________.*?(?=PageV|\Z)','',t,flags=re.S);t=' '.join(re.sub(r'PageV\d+P\d+|ms\d+|[#~]+|\(\d+\)',' ',t).split())
    for x in e['parts']:assert x in t,(e['id'],x)
    bios[e['id']]=[[x.replace('-صلى الله عليه وسلم-','ﷺ') for x in e['parts']],e['en'],int(v),int(p)]
emit('hadith',{'umdah':um,'nawawi':nw,'siyar':bios})


# ---------- authentic hadith for ayahs and stories ----------
def skel(t):
    # alif-free skeleton, so the Uthmani and the ordinary spelling agree
    t=re.sub('<[^>]+>','',t).replace('ٰ','ا');t=MARK.sub('',t);t=re.sub('[أإآٱءئؤ]','ا',t).replace('ى','ي').replace('ة','ه')
    return re.sub('ا','',re.sub('[^ا-ي ]',' ',t)).split()
grams=defaultdict(set);alen={}
for m in meta:
    for v in m['verses']:
        w=skel(v['text']);alen[(m['id'],v['id'])]=len(w)
        for i in range(len(w)-3):grams[' '.join(w[i:i+4])].add((m['id'],v['id']))
A={}
for b in ('bukhari','muslim'):
    en={h['hadithnumber']:h for h in J('h-eng-%s.json'%b)['hadiths']}
    for h in J('h-ara-%s.json'%b)['hadiths']:
        e=en.get(h['hadithnumber'])
        num=str((e or h).get('arabicnumber',h['hadithnumber'])).split('.')[0] if b=='muslim' else str(h['hadithnumber']).split('.')[0]
        t=re.sub(r'\s+',' ',re.sub('<[^>]+>','',h['text'])).strip()
        if len(t)>len(A.get(b+' '+num,'')) and len(t)<9000 or b+' '+num not in A:A[b+' '+num]=t
found=defaultdict(dict)
for k in sorted(set(AR)|set(EN),key=int):
    c=Counter();w=skel(AR[k]['hadith_text'] if k in AR else EN[k]['hadith_text_ar'])
    for i in range(len(w)-3):
        g=grams.get(' '.join(w[i:i+4]))
        if g and len(g)<=2:
            for a in g:c[a]+=1
    for a,n in c.items():
        if n>=2 or alen[a]<=5:found[a][k]=n
ay={'%d:%d'%a:[int(k) for k,_ in sorted(d.items(),key=lambda x:(x[0] not in EN,-min(x[1],6),int(x[0])))[:5]] for a,d in found.items()}
used={}
def use(k):
    assert k in A,k
    m=match(norm(A[k]),.42);used[k]=[A[k],int(m[1]) if m else 0];return k
stories=json.load(open('content/stories.json',encoding='utf8'));sh=json.load(open('content/surah-hadith.json'))
for x in stories:
    for k in x[4]:use(k)
for v in sh.values():
    for k in v:use(k)
emit('sunnah',{'h':used,'a':ay,'s':sh,'stories':stories})
print('ayahs with hadith',len(ay),'cited',len(used),'explained',sum(1 for v in used.values() if v[1]))

# ---------- al-Raghib, Mufradat alfaz al-Qur'an ----------
def rk(x):return re.sub('[ىيوا]$','ي',re.sub('[أإآءئؤا]','ا',MARK.sub('',x)))
roots=Counter(v[2] for v in vocab if v[2]);idx=defaultdict(list)
for r in roots:idx[rk(r)].append(r)
def stripform(h):
    h=MARK.sub('',h);h=re.sub('^ال','',h) if len(h)>4 else h;return h
cur=None;rag=defaultdict(list);on=False
for l in open(S+'raghib.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if l.startswith('### |'):
        h=l.strip('#| ').strip();
        if h.startswith('كتاب الألف'):on=True
        if not on:continue
        w=re.sub('[^ء-ي ]','',MARK.sub('',h)).split()
        cur=None
        if len(w)==1:
            c=stripform(w[0]);cand=[c,c+c[-1] if len(c)==2 else c]
            if len(c)==3 and c[1] in 'اوي':cand+=[c[0]+'و'+c[2],c[0]+'ي'+c[2]]
            for x in cand:
                if rk(x) in idx:cur=idx[rk(x)][0];break
    elif on and cur:rag[cur].append(l)
R={}
for r,ls in rag.items():
    t=' '.join(ls);t=re.sub(r'PageV\d+P\d+|ms\d+|«\d+»|[#~|]+|\(\d+\)',' ',t);t=re.sub(r'__________.*','',t)
    t=re.sub(r'\s+',' ',t).strip()
    if len(t)>1500:
        c=max(t.rfind('،',0,1500),t.rfind('.',0,1500));t=t[:c]+' …'
    if len(t)>30:R[r]=t
emit('raghib',R)
print('raghib roots',len(R),'of',len(roots),'word coverage',round(sum(v[3] for v in vocab if v[2] in R)/sum(v[3] for v in vocab if v[2]),3))

# ---------- Buckwalter dictionary (Arabic Morphological Analyzer 1.0) ----------
def table(f):return sorted({' '.join(l.split()) for l in open(S+'aramorph/'+f,encoding='latin-1') if l.strip() and l[0]!=';'})
cats={}
def cid(c):return cats.setdefault(c,len(cats))
def dic(f):
    d=defaultdict(list);root=''
    for l in open(S+'aramorph/'+f,encoding='latin-1'):
        if l.startswith(';--- '):root=l.split()[1];continue
        if l[0]==';' or not l.strip():continue
        a=l.rstrip('\n').split('\t')
        if len(a)<4:continue
        g=re.sub(r'\s*<pos>.*','',a[3]).strip();e=[a[1],cid(a[2]),g]
        if f=='dictStems':
            e.append(root)
            if '/NOUN_PROP' in a[3]:e.append(1)
        if e not in d[a[0]]:d[a[0]].append(e)
    return d
P,ST,SU=dic('dictPrefixes'),dic('dictStems'),dic('dictSuffixes')
tb={t:sorted({cid(x.split()[0])*2000+cid(x.split()[1]) for x in table('table'+t)}) for t in('AB','AC','BC')}
items=list(ST.items());half=len(items)//2
emit('dict0',{'P':P,'S':SU,'T':tb,'stems':dict(items[:half])});emit('dict1',{'stems':dict(items[half:])})
print('vocab',len(vocab),'words',total,'cats',len(cats),'stems',len(ST))
print('size MB',round(sum(os.path.getsize(f) for f in glob.glob(out+'*'))/1e6,1),len(glob.glob(out+'*')))
