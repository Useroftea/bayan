import json,re
idx=json.loads(open('data/index.js').read().split(',',1)[1][:-2]);C={}
def q(s):
    n=idx['q'][s-1]
    if n not in C:C[n]=json.loads(open('data/q%d.js'%n).read().split(',',1)[1][:-2])
    return C[n][str(s)]
import sys
for f in sys.argv[1:]:
    for m in re.finditer(r"\['(\d+):(\d+):([\d,]+)','((?:[^'\\]|\\.)*)'",open(f).read()):
        a=q(int(m[1]))[int(m[2])-1][0]
        print('%s:%s'%(m[1],m[2]),' '.join(a[int(i)-1][0] if int(i)<=len(a) else '!!!' for i in m[3].split(',')),'|',m[4][:70])
