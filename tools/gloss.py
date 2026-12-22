"""English for one Qur'an word in its grammar: 'and they said', 'their Lord'. Built from content/glosses.tsv and the morphology tags."""
import re
IRR={}
for l in '''be was been|become became become|begin began begun|bite bit bitten|bind bound bound|break broke broken|bring brought brought|build built built|burn burnt burnt|buy bought bought|cast cast cast|catch caught caught|choose chose chosen|cling clung clung|come came come|cost cost cost|cut cut cut|dig dug dug|dive dived dived|do did done|draw drew drawn|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feel felt felt|fight fought fought|find found found|flee fled fled|fly flew flown|forbid forbade forbidden|forget forgot forgotten|forgive forgave forgiven|forsake forsook forsaken|get got got|give gave given|go went gone|grow grew grown|have had had|hear heard heard|hide hid hidden|hold held held|keep kept kept|know knew known|lay laid laid|lead led led|lean leaned leaned|leave left left|lend lent lent|let let let|lie lied lied|light lit lit|lose lost lost|make made made|meet met met|outdo outdid outdone|overcome overcame overcome|overpower overpowered overpowered|pay paid paid|put put put|quit quit quit|read read read|repay repaid repaid|ride rode ridden|rise rose risen|run ran run|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|shake shook shaken|shave shaved shaved|shed shed shed|shine shone shone|show showed shown|shrink shrank shrunk|sink sank sunk|sit sat sat|sleep slept slept|slip slipped slipped|slit slit slit|sow sowed sown|speak spoke spoken|spend spent spent|split split split|spoil spoilt spoilt|spread spread spread|stand stood stood|steal stole stolen|strike struck struck|strive strove striven|swear swore sworn|swell swelled swollen|swim swam swum|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|tread trod trodden|understand understood understood|wear wore worn|weep wept wept|withdraw withdrew withdrawn|write wrote written|bear bore borne|bequeath bequeathed bequeathed|overlook overlooked overlooked|beat beat beaten|arise arose arisen|breastfeed breastfed breastfed|bet bet bet|blow blew blown|wind wound wound|overflow overflowed overflowed|foretell foretold foretold|withhold withheld withheld|undertake undertook undertaken'''.split('|'):
    a,b,c=l.split();IRR[a]=(b,c)
DBL=set('worship travel quarrel cancel beg grab stop drag plot slip wrap drop admit permit rub pat stir commit prefer defer deter occur compel expel repel propel wag trap rob strip lag'.split())
def past(v):
    if v in IRR:return IRR[v]
    if v in DBL:x=v+v[-1]+'ed'
    elif v.endswith('e'):x=v+'d'
    elif re.search('[^aeiou]y$',v):x=v[:-1]+'ied'
    else:x=v+'ed'
    return x,x
def third(v):
    if v=='be':return 'is'
    if v=='have':return 'has'
    if re.search('(s|sh|ch|x|z|o)$',v):return v+'es'
    if re.search('[^aeiou]y$',v):return v[:-1]+'ies'
    return v+'s'
SUB={'3MS':'','3FS':'','3MP':'they','3FP':'they','3MD':'they both','3FD':'they both','2MS':'you','2FS':'you','2MP':'you all','2FP':'you all','2MD':'you both','2FD':'you both','2D':'you both','1S':'I','1P':'we'}
OBJ={'3MS':'him/it','3FS':'it','3MP':'them','3FP':'them','3D':'them both','3MD':'them both','2MS':'you','2FS':'you','2MP':'you all','2FP':'you all','2D':'you both','1S':'me','1P':'us'}
POS={'3MS':'his','3FS':'its','3MP':'their','3FP':'their','3D':'their','3MD':'their','2MS':'your','2FS':'your','2MP':'your','2FP':'your','2D':'your','1S':'my','1P':'our'}
ALONE={'3MS':'he','3FS':'she','3MP':'they','3FP':'they','3D':'they both','2MS':'you','2FS':'you','2MP':'you all','2FP':'you all','2D':'you both','1S':'I','1P':'we'}
PRE={'و':'and','ف':'so','ب':'with','ك':'like','س':'will','ل':'for','أ':'is it that','ت':'by','ي':'O','ها':''}
person=lambda t:next((x for x in t if re.fullmatch('[123][MF]?[SDP]',x)),'')
def first(g,verb=False):
    g=re.sub(r'\s*\([^)]*\)','',g);p=[x.strip() for x in g.split(',') if x.strip()];x=p[0]
    return re.sub('^to ','',x) if verb else x
def verb(g,t):
    if not g.startswith('to '):return first(g)
    x=first(g,True).rstrip('!');h,_,r=x.partition(' ');p=person(t);s=SUB.get(p,'');sg=p in('3MS','3FS');pas='PASS' in t;r=(' '+r) if r else ''
    if x=='not be':h,r='be',' not'
    if 'IMPV' in t:return x+'!'
    be=lambda pst:(('was' if sg or p=='1S' else 'were') if pst else ('is' if sg else 'am' if p=='1S' else 'are'))
    pst='PERF' in t
    if 'MOOD:JUS' in t and sg:
        be=lambda q:'be';fin=lambda v:v
    else:fin=third
    if h=='die' or h=='increase':pas=False
    if h=='be' or pas:
        m=r.strip() if h=='be' else past(h)[1]+r
        return f'{s} {be(pst)} {m}'
    return f'{s} {past(h)[0] if pst else fin(h) if sg else h}{r}'
IRP={'man':'men','woman':'women','child':'children','person':'people','foot':'feet','tooth':'teeth','ox':'oxen','people':'people','sheep':'sheep','fish':'fish','leaf':'leaves','life':'lives','wife':'wives','half':'halves','self':'selves','sister':'sisters','calf':'calves','thief':'thieves','wolf':'wolves','knife':'knives','himself':'themselves'}
def plural(g):
    m=re.match(r'(one|man|person) who (\w+)(.*)',g)
    if m:
        v=m[2];b={'is':'are','was':'were','has':'have','does':'do','goes':'go'}.get(v) or (v[:-3]+'y' if v.endswith('ies') and len(v)>4 else v[:-2] if re.search('(sh|ch|ss|x|zz)es$',v) else v[:-1] if v.endswith('s') and not v.endswith('ss') else v)
        return 'those who '+b+m[3]
    m=re.match(r'(one|one that) (will|that|being|given|to|for|in|with|at|near|heading|resting|afraid)\b(.*)',g)
    if m:return 'those '+m[2]+m[3]
    if ' ' in g or g.endswith('s') or g in IRP.values():return g
    if g in IRP:return IRP[g]
    if g not in NOUNS:return g
    if re.search('(s|sh|ch|x|z)$',g):return g+'es'
    if re.search('[^aeiou]y$',g):return g[:-1]+'ies'
    return g+'s'
NOUNS=set()
REL2={'before','after','behind','with','between','above','under','beneath','around','from the presence of','near','below','towards','in front of','besides','like','except','beyond','alone','at','other than'}
OFP={'which','all','some','both','each','every','most'}
BARE=lambda x:re.sub('[^ء-ي]','',x).replace('ٱ','ا')
MOVE=set('make put turn lead bring raise drive throw push cut set send hold keep let call carry take leave wipe ask pay strip give'.split())
def withobj(v,o):
    # 'make visible' + him = 'make him visible'
    ex=v.endswith('!');v=v.rstrip('!');w=v.split(' ')
    for i,x in enumerate(w):
        if base(x) in MOVE or x in PASTMOVE:
            if i+1<len(w) and w[i+1] not in('to','from','of','with','care','refuge','revenge','witness'):v=' '.join(w[:i+1]+[o]+w[i+1:]);break
            break
    else:v=v+' '+o
    if o not in v.split(' '):v=v+' '+o
    return v+('!' if ex else '')
PASTMOVE={IRR[x][0] for x in MOVE if x in IRR}|{'turned','raised','pushed','called','carried','wiped','asked','stripped'}
def word(seg,gl):
    """seg: [(form,pos,tags)], gl(tags,pos)->gloss of a lemma"""
    out=[];n=len(seg);stem=False
    for i,(f,p,t) in enumerate(seg):
        d=dict(x.split(':',1) for x in t if ':' in x);lem=d.get('LEM','')
        if 'PREF' in t:
            if any(x in t for x in('DIST','ADDR')):pass
            elif 'DET' in t:out.append('the')
            elif 'VOC' in t:out.append('O')
            elif 'EMPH' in t or 'RSLT' in t and lem=='ل':out.append('surely')
            elif 'PRP' in t:out.append('so that')
            elif 'IMPV' in t:out.append('let')
            elif 'CIRC' in t:out.append('while')
            elif 'EQ' in t or 'INTG' in t:out.append('is it that')
            else:
                x=PRE.get(lem,'');out.append(x)
            continue
        if 'DIST' in t or 'ADDR' in t and 'PREF' not in t:continue
        if 'PRON' in t:
            q=person(t) or next((x for x in t if x in('3D','2D')),'')
            if 'SUFF' not in t:
                out.append(OBJ.get(q,'') if i and 'P' in seg[i-1][2] and seg[i-1][1]=='P' else ALONE.get(q,''));continue
            pv=seg[i-1] if i else None
            if pv and pv[1]=='V':
                if person(pv[2])==q and not any('PRON' in s[2] for s in seg[:i]) and (f in('وا۟','ونَ','نَا','نَٰ','تُ','تَ','تِ','تُمْ','وا','ا','انِ','نَ','ينَ','و','تُنَّ','تُم','تُمَا','ى','وٓا۟','نَآ','تُمُ','وٓ','تُمْ','آ','وُا۟','وْا۟','تُّمْ','اْ','نَّا','نَّآ','اۡ','وْ','ونِ','وا۟ۗ','تُمُو','ون','نِ','ُوا۟')or q[0]!='3' and pv[2] and True):continue
                out[-1]=withobj(out[-1],OBJ.get(q,''));continue
            if pv and pv[1]=='P':
                out.append(ALONE.get(q,'') if any(x in pv[2] for x in('ACC','NEG','PREV')) or pv[2] and 'FAM:إِنّ' in pv[2] else OBJ.get(q,''));continue
            if pv and 'PRON' in pv[2]:
                if stem and any(x[1]=='V' for x in seg[:i]):out[-1]=withobj(out[-1],OBJ.get(q,''))
                else:out.append(OBJ.get(q,''))
                continue
            # possessive goes before the noun
            j=max([k for k,_ in enumerate(out) if out[k]] or [0]);w=out[j] if out else ''
            if stem and out[stemat] in REL2:out.append(OBJ.get(q,'').replace('/it',''));continue
            if stem and out[stemat] in OFP:out.append('of '+OBJ.get(q,''));continue
            if re.match('those who|one who|those |one ',w):out.append(OBJ.get(q,''))
            else:out.insert(stemat if stem else j,POS.get(q,''))
            continue
        g=gl(t,p,lem,d.get('ROOT',''));stem=True;stemat=len(out)
        if not g:out.append('');continue
        if lem=='ما' and p=='P':
            if 'PREV' in t:out=['only' if x=='indeed' else x for x in out];continue
            if 'NEG' not in t:out.append('what' if 'SUB' in t else '(adds emphasis)' if len(seg)==1 else '');continue
        if 'REL' in t and BARE(lem) in('الذي','التي','الذين'):out.append('those who' if any(x in t for x in('MP','FP')) else 'the two who' if any(x in t for x in('MD','FD')) else 'the one who');continue
        if 'DEM' in t:
            r=re.sub('[^ء-ي]','',''.join(x[0] for x in seg[i:]).replace('ٱ','ا').replace('ٰ',''))
            out.append('those' if re.search('^ا?و?لئك|أول?و?ل',r) or 'ئك' in r else 'these' if 'ؤلا' in r or any(x in t for x in('MP','FP','P')) else 'that' if re.search('[كڪ]',r) else 'this');continue
        if lem in('آخِر','ءاخِر') and 'DET' in seg[i-1][2] and re.search('ة|ت',f):out.append('Hereafter');continue
        if p=='V':out.append(verb(g,t).strip())
        elif p=='P':out.append(first(g))
        else:
            x=first(g)
            if 'PN' not in t and any(y in t for y in('MP','FP')):x=plural(x)
            if 'PN' not in t and any(y in t for y in('MD','FD')) and not re.match('two|both',x) and ' ' not in x:x='two '+plural(x)
            if x.startswith('the ') and out and out[-1]=='the':x=x[4:]
            if out and out[-1]=='the' and re.match('(one|those|a|what) ',x):out.pop();stemat=len(out)
            out.append(x)
    s=' '.join(x for x in out if x);s=re.sub(r'^will \((he|she)\) (\w+)',lambda m:f'({m[1]}) will '+base(m[2]),s)
    s=re.sub(r'\bwill (they both|you both|you all|they|you|we|I) ',r'\1 will ',s);s=re.sub(r'\bfor (him|her|it|them|us|you|me)\b',r'for \1',s)
    s=re.sub(r'\bwith the name\b','in the name',s).replace('for to','to').replace('O O','O').replace('will am ','will be ').replace('will are ','will be ').replace('will is ','will be ')
    s=re.sub(r'\b(you all|them|you|us)( \1\b)+',r'\1',s)
    return re.sub(r'\s+',' ',s).strip()
def base(v):
    if v=='is':return 'be'
    if v=='has':return 'have'
    return v[:-3]+'y' if v.endswith('ies') else v[:-2] if re.search('(sh|ch|ss|x|z|o)es$',v) else v[:-1] if v.endswith('s') else v

# ---------- transliteration ----------
NAMES={'ا':'alif','ل':'lām','م':'mīm','ص':'ṣād','ر':'rā','ك':'kāf','ه':'hā','ي':'yā','ى':'yā','ع':'ʿayn','ط':'ṭā','س':'sīn','ح':'ḥā','ق':'qāf','ن':'nūn'}
def letters(w):return ' '.join(NAMES[c] for c in w if c in NAMES)
C=dict(zip('ءأإؤئبتثجحخدذرزسشصضطظعغفقكلمنهويةٱا','ʾ ʾ ʾ ʾ ʾ b t th j ḥ kh d dh r z s sh ṣ ḍ ṭ ẓ ʿ gh f q k l m n h w y t'.split()+['','']))
V={'َ':'a','ُ':'u','ِ':'i','ً':'an','ٌ':'un','ٍ':'in','ࣰ':'an','ࣱ':'un','ࣲ':'in'}
SUN=set('تثدذرزسشصضطظلن')
def translit(w):
    w=re.sub('ـ([ًٌٍَُِٖٗٞ])ٔ',r'ء\1',w).replace('ْ','۟').replace('ٗ','ً').replace('ٞ','ٌ').replace('ٖ','ٍ')
    w=re.sub('[ۖ-ۜ۝۞۩ـۣ۪ۭ۫]','',w).replace('ۡ','ْ').replace('ۢ','').replace('ٓ','').replace('ٔ','ء').replace('ۥ','ُو').replace('ۦ','ِي').replace('ۧ','ي').replace('ۨ','ن').replace('ى','ي').strip()
    out=[];i=0;L=len(w)
    nx=lambda j:w[j] if j<L else ''
    while i<L:
        c=w[i];j=i+1;sh=False;v='';sm=False;tail=''
        while j<L and (nx(j) in V or nx(j) in 'ّْٰ۟۠'):
            z=nx(j)
            if z=='ّ':sh=True
            elif z in V:v=V[z]
            elif z=='ٰ':sm=True
            elif z in '۟۠':tail='x'
            j+=1
        if tail and c in 'اوي':i=j;continue
        if c=='آ':out.append('ʾā' if out else 'ā');i=j;continue
        if c=='ٱ' and i and nx(j)=='ل' and out:
            k=j+1;q=nx(k)
            if q in SUN and 'ّ' in w[k+1:k+3]:out.append(C[q]+'-');w=w[:k+1]+w[k+1:].replace('ّ','',1);L=len(w);i=k;continue
            if nx(k)=='ْ':out.append('l-');i=k+1;continue
            i=j;continue
        if c in 'اٱ':
            if sm:out.append('ā')
            elif c=='ٱ' and i==0:
                if nx(j)=='ل':
                    k=j+1;q=nx(k)
                    if q in SUN and 'ّ' in w[k+1:k+3]:out.append('a'+C[q]+'-');i=k;w=w[:k+1]+w[k+1:].replace('ّ','',1);L=len(w);continue
                    if nx(k)=='ْ' :out.append('al-');i=k+1;continue
                    if 'ّ' in w[k:k+2] and w[k+1:k+2]:pass
                    out.append('a')
                else:out.append('u' if 'ُ' in w[j+2:j+5] and 'ِ' not in w[j+2:j+4] else 'i')
            elif out and out[-1].endswith('a'):out[-1]=out[-1][:-1]+'ā'
            elif out and out[-1].endswith('an'):pass
            elif v:out.append(v)
            i=j;continue
        if c in 'وي' and not v and not sh and out:
            p=out[-1][-1:]
            if sm:out[-1]=(out[-1][:-1] if p=='a' else out[-1])+'ā';i=j;continue
            if c=='و' and p=='u':out[-1]=out[-1][:-1]+'ū';i=j;continue
            if c=='ي' and p=='i':out[-1]=out[-1][:-1]+'ī';i=j;continue
            if c=='ي' and p=='a' and j>=L and not 'ْ' in w[i:j]:out[-1]=out[-1][:-1]+'ā';i=j;continue
            if c=='ي' and out[-1].endswith('an'):i=j;continue
        k=C.get(c,'')
        if c=='ء' or c in 'أإؤئ':k='' if not out else 'ʾ'
        if sm:v='ā' if v in('','a') else v+'ā'
        out.append((k+k if sh and out else k)+v);i=j
    s=''.join(out);s=re.sub('tt?$','h',s) if w and re.search('ة$',w) else s
    s=re.sub('al-?lah','Allāh',s);s=re.sub('llah','llāh',s)
    return s.replace('aā','ā').replace('--','-')
NOUNS|=set('''abode angel animal ant appetite argument arm army associate aunt back bag balance barrier beast bed believer belly bird blessing body book boy branch brother bucket builder building bundle burden calamity calf caller camel captive caravan cave chain chapter cheek child city claim companion covenant covering cow creation creator creature criminal crow crowd cup daughter dawn day decree deed deceiver denier desire destination devil direction disbeliever disease disputant doer dog donkey door doubt dream drink drinker dwelling ear earthquake edge emigrant enemy envier error evening evildoer example excuse eye face faction family father favour fear female fig finger fire fish foot footstep forelock forenoon friend fruit garden gatherer generation gift glance god grain grave group guard guardian guest guide hand head heart heir helper hill home horse host hour house husband hypocrite idol inheritor intercessor journey judge keeper key king kinsman lamp land landmark leader leaf leg letter lesson liar lie life lion lip lord Lord loser magician maker male man mark martyr matter messenger minister mocker monastery month moon morning mosque mother mountain mouth name narrative nation neck need neighbour night nose number oath obligation observer offering opponent orphan outcome owner palace parent part partner party path people person pig place plain planner poet pledge polytheist portion possession price priest prison prophet protector provider punishment rank reason reckoner refuge region relative report reward ribbon river road rock roof root rope row ruler sacrifice scholar screen sea seat secret seeker servant share shepherd ship shirt side sight sign sin sinner sister skin sky slanderer slave smell snake son sorrow soul speaker spider spirit spouse spring stage star step stick stone story straight stranger street student surah sword symbol tablet teacher tear tent thief thing third fourth fifth sixth eighth thread throat throne thunderbolt time tongue tooth town trace trader transgressor traveller tree trench tribe trust tunnel valley verse vessel victor village vision visitor voice vow wall warner way weapon week well wife wind window wing witness wolf woman word world worshipper wound wrongdoer year hypocrite wish garment heaven earth account ayah benefit brother cousin evil hour debt vow lineage servant trustee veil successor scribe wrongdoer'''.split())
NOUNS-={'earth','evil'}
