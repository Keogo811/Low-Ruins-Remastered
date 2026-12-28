"""Le Vitrier : des morceaux de ciel qui se tiennent debout. Dessous, rien. Devant, un masque qui sourit trop."""
from pieces import *
from voir import voir
r=np.random.default_rng(94)
def eclat(P,c,n,poly,ep,col,roul=0.):
    """Un morceau de verre : un polygone, son épaisseur, ses arêtes claires."""
    n=n/np.linalg.norm(n); m=len(poly); a=poly+n*ep/2; b=poly-n*ep/2; V=np.concatenate([a,b,a,b]); F=[(0,j,j+1) for j in range(1,m-1)]+[(m,m+j+1,m+j) for j in range(1,m-1)]+[q for j in range(m) for q in ((2*m+j,3*m+j,2*m+(j+1)%m),(2*m+(j+1)%m,3*m+j,3*m+(j+1)%m))]; C=np.tile(np.r_[col,1.],(4*m,1)); C[2*m:,:3]=np.array([.42,.55,.72]); P.append((V,np.array(F,np.int32),C))
def pointe(P,p,e,L,l,ep=.007,col=(.05,.07,.13)):
    """Un éclat long, qui finit en aiguille."""
    e=e/np.linalg.norm(e); u=np.cross(e,r.normal(size=3)); u/=np.linalg.norm(u); n=np.cross(e,u); poly=np.array([p-e*L*.12+u*l*.35,p+e*L*.18+u*l*.5,p+e*L*.62+u*l*.30*(.6+.8*r.random()),p+e*L,p+e*L*.45-u*l*.5,p+e*L*.05-u*l*.42]); eclat(P,p,n,poly,ep,np.array(col)*(.5+1.2*r.random()))
def faire():
    P=[]; G=[]
    doigts=[[f'finger{a}-{b}_{c}',Z,(.18 if c=='R' else -.18)] for a in (2,3,4,5) for b in (1,2,3) for c in 'LR']
    pose=[g('upperarm01',Z,-.30),d('upperarm01',Z,.42),g('upperarm01',X,-.35),g('lowerarm01',X,-1.0),d('upperarm01',X,.22),d('lowerarm01',X,-.35),['spine05',X,.10],['spine03',X,.20],['spine01',X,.22],['spine03',Z,.12],['neck01',X,.15],['head',Z,-.45],*doigts,g('upperleg01',X,-.42),g('lowerleg01',X,.55),d('upperleg01',X,.18),d('lowerleg01',X,.30),d('foot',X,-.3),g('upperleg01',Z,.10),d('upperleg01',Z,-.10)]
    V,F,B=humain(pose,'verre'); E=A(1.06,1.20,1.02); V=V*E; B={k:v*E for k,v in B.items()}; N_=normales(V.astype(np.float32),F); tete_=B['head']; 
    # dessous : le vide, qui a gardé la forme
    T=Terre(V.min(0)-.05,V.max(0)+.05,.0085); T.corps(V,F,'noir',.004); T.D+=.020; T.D=np.ascontiguousarray(T.D,np.float32); T.grain(.010,(24,24,24)); v,f=T.tirer(16000,60); C=np.zeros((len(v),4)); C[:,:3]=A(.0035,.004,.006); C[:,3]=.25; P.append((v,f,C))
    # la peau : on tire des points, chacun prend ce qui est plus près de lui que des autres
    tri=V[F]; ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); pp=ar*(tri.mean(1)[:,1]<tete_[1]+.02); k=r.choice(len(F),60000,p=pp/pp.sum()); w=r.random((60000,2)); w=np.where(w.sum(1,keepdims=True)>1,1-w,w); S=tri[k,0]+(tri[k,1]-tri[k,0])*w[:,:1]+(tri[k,2]-tri[k,0])*w[:,1:]; Ns=N_[F[k]].mean(1); Ns/=np.linalg.norm(Ns,axis=1)[:,None]
    main_=np.min([np.linalg.norm(S-B[f'finger3-1_{c}'],axis=1) for c in 'LR'],axis=0)<.17; graines=[]; 
    for i_ in r.permutation(len(S))[:9000]:
        rr=(.026 if main_[i_] else .050+.055*r.random()**2)
        if all(np.linalg.norm(S[i_]-S[q])>rr or Ns[i_]@Ns[q]<.1 for q in graines): graines.append(i_)
    print(len(graines),'éclats'); g_=np.array(graines); _,qui=cKDTree(np.c_[S[g_],Ns[g_]*.05]).query(np.c_[S,Ns*.05])
    from scipy.spatial import ConvexHull
    for j,i_ in enumerate(g_):
        p=S[qui==j]
        if len(p)<8: continue
        c=p.mean(0); n=Ns[qui==j].mean(0); n/=np.linalg.norm(n); u=np.cross(n,(.1,1,.2)); u/=np.linalg.norm(u); v_=np.cross(n,u); q=np.stack([(p-c)@u,(p-c)@v_],1)
        try: h=ConvexHull(q)
        except Exception: continue
        hv=q[h.vertices]; m=np.r_[True,np.linalg.norm(np.diff(hv,axis=0),axis=1)>.006]; hv=hv[m]; pas=max(1,len(hv)//7); hv=hv[::pas]*(.90+.14*r.random(len(hv[::pas])))[:,None]
        if len(hv)<3: continue
        ti=rot(r.normal(size=3),r.normal()*.13); poly=(hv[:,:1]*u+hv[:,1:]*v_)@ti.T+c+n*(.004+.022*r.random()**2.5); eclat(G,c,ti@n,poly,.0045,A(.035,.055,.11)*(.4+1.5*r.random()))
    # ce qui dépasse : le dos, les avant-bras, les épaules
    for q_ in range(125):
        i_=int(r.random()*len(S)); 
        if S[i_][1]<.30: continue
        dos=Ns[i_][2]<-.2; br=any(np.linalg.norm(S[i_]-B[f'lowerarm01_{c}'])<.20 for c in 'LR')
        if not (dos or br or r.random()<.12): continue
        e=Ns[i_]+A(0,.75 if dos else .2,-.4)+r.normal(size=3)*.25; pointe(G,S[i_],e,(.10+.38*r.random()**2)*(1.25 if dos and S[i_][1]>1.2 else .8),.030+.045*r.random())
    # les doigts : cinq lames par main, beaucoup trop longues
    for c in 'LR':
        for f_ in range(1,6):
            a=B[f'finger{f_}-2_{c}']; b=B.get(f'finger{f_}-3_{c}',a); e=b-B[f'finger{f_}-1_{c}']; e/=np.linalg.norm(e); pointe(G,b-e*.02,e+r.normal(size=3)*.05,(.30 if f_>1 else .17)*(.85+.3*r.random()),.024,.006,(.08,.11,.18)); pointe(G,b-e*.03,e+r.normal(size=3)*.12,.14,.018,.006)
    # des morceaux qui ne sont pas encore revenus
    for q_ in range(95):
        a=r.random()*6.283; t=r.random(); R_=.34+.85*r.random()**1.4; p=A(np.sin(a)*R_,.15+2.2*t,np.cos(a)*R_*.8-.18); s=.012+.045*r.random()**2; n=r.normal(size=3); n/=np.linalg.norm(n); u=np.cross(n,(.3,1,.2)); u/=np.linalg.norm(u); v_=np.cross(n,u); m=int(3+3*r.random()); w=np.sort(r.random(m))*6.283; eclat(G,p,n,p+(np.cos(w)[:,None]*u+np.sin(w)[:,None]*v_)*(s*(.6+.8*r.random(m)))[:,None],.004,A(.035,.055,.11)*(.4+1.5*r.random()))
    # le masque : un sourire d'une oreille à l'autre, et du verre à la place des dents
    c_=tete_+A(0,.085,.045); R=rot(Z,-.45)@rot(X,.30); k_=1.46; K,pt=coquille(c_,R,k_,77,True,1.15,((.060,.062,.06,.030),),.8,h_=.0036); v,f,C=tirer_masque(K,pt,k_,15000,False); C[:,:3]*=1.12; P.append((v,f,C))
    for x in np.linspace(-.056,.056,23):
        y=-.052+.030*1.15*(abs(x)/.05)**2; z=.103-1.05*abs(x)**1.35*8*.12
        for s in (-1,1): p=pt(x,y+s*.0085,z-.002); e=R@A(.12*r.normal(),-s,.18); pointe(G,p,e,(.0135+.006*r.random())*k_,.0115*k_,.003,(.12,.15,.22))
    for q_ in range(46): # une couronne d'éclats, là où il n'a pas de crâne
        a=r.random()*6.283; e=A(np.cos(a),np.sin(a)*1.2+.25,-.6-.5*r.random()); p=c_+R@(A(np.cos(a)*.066,np.sin(a)*.098,-.01-.03*r.random())*k_); pointe(G,p,R@e,.09+.24*r.random()**1.6,.022+.03*r.random())
    return joindre(*P),joindre(*G)
if __name__=='__main__':
    (V,F,C),(Vg,Fg,Cg)=faire(); m=min(V[:,1].min(),Vg[:,1].min()); m=max(m,-.05); V[:,1]-=m; Vg[:,1]-=m; Vg[:,1]=np.maximum(Vg[:,1],.004); ecrire('vitrier.bin',V,F,C); ecrire('vitrier_verre.bin',Vg,Fg,Cg); W=joindre((V,F,C),(Vg,Fg,Cg)); voir(*W,[(.3,1.2,4.2,38),(.1,1.9,1.3,36),(1.5,1.2,3.8,38),(2.9,1.2,4.2,38)],'vitrier.jpg',600,640)
