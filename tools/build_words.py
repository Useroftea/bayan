"""Everyday words, sentences and the list of recorded voices."""
import json,os,sys
T=[];W=[];ix={}
for l in open('content/themes.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if not l:continue
    if l[0]=='#':k=l[2:].split('|');ix[k[0]]=len(T);T.append(k)
    else:a,e,p=l.split('|');W.append([a,e,p,len(T)-1])
S=[[ix[a],b,c] for a,b,c in (l.rstrip('\n').split('|') for l in open('content/theme-sentences.txt',encoding='utf8') if l.strip())]
M=json.load(open('content/voice.json',encoding='utf8')) if os.path.exists('content/voice.json') else {}
M={k:v for k,v in M.items() if v and os.path.exists('voice/'+v)}
open('data/words.js','w',encoding='utf8').write('BAYAN("words",%s)\n'%json.dumps({'themes':T,'words':W,'sent':S,'voice':M},ensure_ascii=False,separators=(',',':')))
print(len(T),'topics',len(W),'words',len(S),'sentences',len(M),'recordings')
