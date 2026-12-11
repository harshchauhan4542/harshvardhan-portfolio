"""Trains the digit network shown on the home page. Run:
  node tools/pen-digits.mjs pen.json
  python tools/train-digits.py src/data pen.json [pen-test.json]
"""
import numpy as np, json, sys
from scipy.ndimage import affine_transform
from sklearn.datasets import load_digits
rng=np.random.default_rng(4542)
X,y=load_digits(return_X_y=True); X=X.reshape(-1,8,8)/16.
# the dataset lists writers in order, so the last 360 are mostly unseen hands
Xtr,ytr,Xte,yte=X[:-360],y[:-360],X[-360:],y[-360:]
pen=lambda f:(lambda d:(np.array(d['x'])/16.,np.array(d['y'])))(json.load(open(f)))
Xp,yp=pen(sys.argv[2])
def aug(x):
    n=len(x); o=np.empty((n,8,8))
    for i in range(n):
        a=rng.normal(0,.13); s=rng.uniform(.86,1.14); sh=rng.normal(0,.12); sx=s*rng.uniform(.85,1.2)
        M=np.array([[np.cos(a)/s,np.sin(a)/s],[-np.sin(a)/sx+sh,np.cos(a)/sx]]); c=np.array([3.5,3.5])
        o[i]=affine_transform(x[i],M,c-M@(c+rng.normal(0,.4,2)),order=1)
    o=np.clip(o*rng.uniform(.8,1.35,(n,1,1))+rng.normal(0,.03,(n,8,8))*(o>.02),0,1)
    return o.reshape(n,-1)
L=[64,24,16,10]; W=[rng.normal(0,np.sqrt(2/a),(a,b)) for a,b in zip(L,L[1:])]; B=[np.zeros(b) for b in L[1:]]
P=W+B; m=[np.zeros_like(p) for p in P]; v=[np.zeros_like(p) for p in P]; t=0
def fwd(x):
    A=[x]
    for i in range(3):
        z=A[-1]@W[i]+B[i]; A.append(np.maximum(z,0) if i<2 else z)
    return A
acc=lambda x,q:(fwd(x)[-1].argmax(1)==q).mean()
E=150
for e in range(E):
    xa=np.vstack([aug(Xtr),aug(Xtr),Xp]); ya=np.concatenate([ytr,ytr,yp]); idx=rng.permutation(len(xa)); lr=.004*(1+np.cos(np.pi*e/E))/2+1e-5
    for k in range(0,len(idx),48):
        j=idx[k:k+48]; A=fwd(xa[j]); z=A[-1]-A[-1].max(1,keepdims=True); p=np.exp(z); p/=p.sum(1,keepdims=True)
        T=np.full_like(p,.005); T[np.arange(len(j)),ya[j]]=.955; d=(p-T)/len(j); gW=[0]*3; gB=[0]*3
        for i in (2,1,0):
            gW[i]=A[i].T@d+2e-5*W[i]; gB[i]=d.sum(0)
            if i: d=(d@W[i].T)*(A[i]>0)
        t+=1
        for q,g in enumerate(gW+gB):
            m[q]=.9*m[q]+.1*g; v[q]=.999*v[q]+.001*g*g
            P[q]-=lr*(m[q]/(1-.9**t))/(np.sqrt(v[q]/(1-.999**t))+1e-8)
    if e%30==29: print(e+1,'train',round(acc(Xtr.reshape(len(Xtr),-1),ytr),4),'test',round(acc(Xte.reshape(360,-1),yte),4),flush=True)
q=[np.round(p,2) for p in P]; P_=[p.copy() for p in P]
for p,r in zip(P,q): p[...]=r
print('rounded test',acc(Xte.reshape(360,-1),yte),'numbers',sum(p.size for p in P),'dead',[(fwd(Xtr.reshape(len(Xtr),-1))[i]>0).mean(0).min().round(3) for i in(1,2)])
if len(sys.argv)>3: Xq,yq=pen(sys.argv[3]); print('pen test',acc(Xq,yq))
f=lambda a:','.join('%g'%v for v in a)
rows=lambda q:''.join('  ['+f(p.round(2).ravel())+'],\n' for p in q)
open(sys.argv[1]+'/digitNet.js','w',newline='\n').write('// A small network that reads handwritten digits: 64 inputs, layers of 24 and 16, 10 outputs.\n// Made by tools/train-digits.py. Weights are stored row by row.\nexport const sizes = [64, 24, 16, 10];\nexport const weights = [\n'+rows(W)+'];\nexport const biases = [\n'+rows(B)+'];\n')
