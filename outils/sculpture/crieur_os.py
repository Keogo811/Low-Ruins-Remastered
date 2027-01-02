"""Donne des os au Crieur : pour chaque point, à quel os il tient. Lit et réécrit modeles/crieur.gz."""
import gzip, json, struct, sys, numpy as np
F='modeles/crieur.gz'; d=gzip.open(F).read(); n=struct.unpack('<I',d[:4])[0]; h=json.loads(d[4:4+n]); corps=d[4+n:]
k=(h['n']*6+3)&~3; fin=k+h['n']*4+((h['f']*(4 if h['b'] else 2)+3)&~3); q=np.frombuffer(corps[:h['n']*6],'<u2').reshape(-1,3)/65535.; mi,ma=np.array(h['min']),np.array(h['max']); V=mi+q*(ma-mi)
A=lambda *a:np.array(a,float)
def seg(a,b): t=np.clip(((V-a)@(b-a))/((b-a)@(b-a)),0,1); return np.linalg.norm(V-a-t[:,None]*(b-a),axis=1),t
NOMS=['bassin','torse','cou','cou2','tete','ed','cd','md','eg','cg','mg','hd','gd','pd','hg','gg','pg','coted','coteg','tripes']; I={x:i for i,x in enumerate(NOMS)}
o=np.full(len(V),I['torse']); x,y,z=V.T; o[y<1.44]=I['bassin']
for s,c in ((1,'g'),(-1,'d')):
    S=A(s*.36,2.47,-.12);E=A(s*.92,2.40+.05*s,-.60);W=A(s*(1.08+.03*s),.215,.52-.14*s);H=A(s*.105,1.27,-.08);G=A(s*.235,.735,.235);C=A(s*.20,.118,-.10-.10*s)
    cote=(z>.14)&(s*x>np.maximum(.10,.25-.35*(z-.14)))&(y>1.40)&(y<2.64)&(s*x<.62); o[cote]=I['cote'+c]
    a,_=seg(S,E); b,_=seg(E,W); m=(a<.14)&(s*x>.40); o[m]=I['e'+c]; m=(b<.17)&(s*x>.78)&(b<=a+.02); o[m]=I['c'+c]; o[(y<.27)&(s*x>.72)]=I['m'+c]
    a,_=seg(H,G); b,_=seg(G,C); o[(a<.125)&(y<1.24)&(s*x>.085+.10*np.clip((1.24-y)/.5,0,1))&(a<=b)]=I['h'+c]; o[(b<.14)&(y<.80)&(s*x>.10)&(b<a)]=I['g'+c]; o[(y<.15)&(s*x>.02)&(s*x<.60)]=I['p'+c]
t=(y<1.56)&(y>.15)&(np.abs(x)<.30)&((o==I['bassin'])|(o==I['torse']))&(z>.03)&(y<1.5); o[t]=I['tripes']
L=[A(0,2.58,-.13),A(.01,2.78,-.08),A(.04,2.93,.06),A(.09,2.94,.24),A(.14,2.82,.36)]; D=np.min([seg(L[i],L[i+1])[0] for i in range(4)],0)
c=(D<.16)&(y>2.56)&(np.abs(x)<.45); o[c&(z<.06)]=I['cou']; o[c&(z>=.06)]=I['cou2']; o[(z>.33)&(y>2.30)&(np.linalg.norm(V-A(.15,2.66,.55),axis=1)<.50)&(z>.33)&((y>2.52)|(np.abs(x-.15)<.14))&(np.abs(x-.15)<.34)&(y>2.42)]=I['tete']
c=np.frombuffer(corps[k:k+4*h['n']],np.uint8).reshape(-1,4).astype(float); rouge=(c[:,0]-c[:,1]>42)&(y<1.46)&(y>.15)&(np.abs(x)<.34)&(z>-.02); j=np.isin(o,[I[n] for n in ('hd','gd','hg','gg')]); print('boyaux repris aux jambes',int((j&rouge).sum()),'sur',int(j.sum())); o[j&rouge]=I['tripes']
# les boyaux et les jambes se touchaient : on coupe ce qui les reliait, sinon la peau s'étire quand il marche
ix=np.frombuffer(corps[k+4*h['n']:k+4*h['n']+h['f']*(4 if h['b'] else 2)],'<u4' if h['b'] else '<u2').copy(); T_=ix.reshape(-1,3) if len(ix)%3==0 else None; J=np.isin(o,[I[n] for n in ('hd','gd','hg','gg','pd','pg')]); R_=o==I['tripes']
M=np.isin(o,[I[n] for n in ('ed','cd','md','eg','cg','mg')]); Q=np.isin(o,[I['tripes'],I['coted'],I['coteg']]); pont=(J[T_].any(1)&R_[T_].any(1))|(M[T_].any(1)&Q[T_].any(1)); T_[pont]=T_[pont][:,:1]; print('ponts coupés',int(pont.sum())); corps=corps[:k+4*h['n']]+T_.astype(ix.dtype).tobytes()+corps[k+4*h['n']+ix.nbytes:]
h['o']=1; e=json.dumps(h).encode(); e+=b' '*((-4-len(e))%4); open(F,'wb').write(gzip.compress(struct.pack('<I',len(e))+e+corps[:fin]+o.astype(np.uint8).tobytes(),9)); print({n:int((o==i).sum()) for n,i in I.items()},len(corps),fin)
