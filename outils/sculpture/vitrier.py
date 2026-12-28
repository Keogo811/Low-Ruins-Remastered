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
def prisme(P,p,e,L,l,col=(.05,.07,.13)):
    """Un quartz : six faces, une pointe de travers. Comme ceux qui poussent dans la salle."""
    e=e/np.linalg.norm(e); u=np.cross(e,r.normal(size=3)); u/=np.linalg.norm(u); n=np.cross(e,u); a=np.arange(6)/6*6.283+r.normal()*.2; ra=l*.5*(1+.22*r.normal(size=6)); c=u[None]*np.cos(a)[:,None]*ra[:,None]+n[None]*np.sin(a)[:,None]*ra[:,None]; b=p-e*L*.10; m=p+e*L*(.62+.14*r.random(6))[:,None]; s_=p+e*L+u*l*.12*r.normal(); V=[];F=[]
    for q in range(6):
        w=(q+1)%6; k=len(V); V+=[b+c[q]*.72,b+c[w]*.72,m[w]+c[w],m[q]+c[q],m[q]+c[q],m[w]+c[w],s_]; F+=[(k,k+1,k+2),(k,k+2,k+3),(k+4,k+5,k+6)]
    P.append((np.array(V),np.array(F,np.int32),np.r_[np.array(col)*(.5+1.2*r.random()),1.]))
SEG=[('bassin','spine05','spine03'),('torse','spine03','neck01'),('tete','neck01','head'),('ed','upperarm01_D','lowerarm01_D'),('cd','lowerarm01_D','wrist_D'),('md','wrist_D','finger3-3_D'),('eg','upperarm01_G','lowerarm01_G'),('cg','lowerarm01_G','wrist_G'),('mg','wrist_G','finger3-3_G'),('hd','upperleg01_D','lowerleg01_D'),('gd','lowerleg01_D','foot_D'),('pd','foot_D','toe'),('hg','upperleg01_G','lowerleg01_G'),('gg','lowerleg01_G','foot_G'),('pg','foot_G','toe')]
def os_de(p,B):
    """L'os le plus proche de chaque point. L'indice 0 du squelette du jeu est à x négatif : c'est la droite, D."""
    dr='R' if B['upperarm01_R'][0]<0 else 'L'; n_=lambda k:k.replace('_D','_'+dr).replace('_G','_'+('L' if dr=='R' else 'R')); D=[]
    for nom,a,b in SEG:
        a_=B[n_(a)]; b_=a_+A(0,-.03,.16) if b=='toe' else (a_+A(0,.22,0) if nom=='tete' else B[n_(b)]); t=np.clip(((p-a_)@(b_-a_))/((b_-a_)@(b_-a_)),0,1); D.append(np.linalg.norm(p-(a_+t[...,None]*(b_-a_)),axis=-1)*(1.25 if nom[0]=='h' else 1))
    return np.argmin(np.array(D),0),{nom:B[n_(a)] for nom,a,b in SEG}
def faire():
    P=[]; G=[]
    doigts=[[f'finger{a}-{b}_{c}',Z,(.18 if c=='R' else -.18)] for a in (2,3,4,5) for b in (1,2,3) for c in 'LR']
    pose=[*bas,*[x for x in doigts]]
    V,F,B=humain(pose,'verre2'); E=A(1.06,1.20,1.02); V=V*E; B={k:v*E for k,v in B.items()}; N_=normales(V.astype(np.float32),F); tete_=B['head']; 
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
    for q_ in range(170):
        i_=int(r.random()*len(S)); 
        if S[i_][1]<.30: continue
        dos=Ns[i_][2]<-.2; br=any(np.linalg.norm(S[i_]-B[f'lowerarm01_{c}'])<.20 for c in 'LR')
        if not (dos or br or r.random()<.12): continue
        e=Ns[i_]+A(0,.75 if dos else .2,-.4)+r.normal(size=3)*.25; (prisme if r.random()<.72 else pointe)(G,S[i_],e,(.09+.34*r.random()**2)*(1.35 if dos and S[i_][1]>1.2 else .8),.034+.060*r.random()**1.5)
    # les doigts : cinq lames par main, beaucoup trop longues
    for c in 'LR':
        for f_ in range(1,6):
            a=B[f'finger{f_}-2_{c}']; b=B.get(f'finger{f_}-3_{c}',a); e=b-B[f'finger{f_}-1_{c}']; e/=np.linalg.norm(e); pointe(G,b-e*.02,e+r.normal(size=3)*.05,(.30 if f_>1 else .17)*(.85+.3*r.random()),.024,.006,(.08,.11,.18)); pointe(G,b-e*.03,e+r.normal(size=3)*.12,.14,.018,.006)
    # des morceaux qui ne sont pas encore revenus
    for q_ in range(0):
        a=r.random()*6.283; t=r.random(); R_=.34+.85*r.random()**1.4; p=A(np.sin(a)*R_,.15+2.2*t,np.cos(a)*R_*.8-.18); s=.012+.045*r.random()**2; n=r.normal(size=3); n/=np.linalg.norm(n); u=np.cross(n,(.3,1,.2)); u/=np.linalg.norm(u); v_=np.cross(n,u); m=int(3+3*r.random()); w=np.sort(r.random(m))*6.283; eclat(G,p,n,p+(np.cos(w)[:,None]*u+np.sin(w)[:,None]*v_)*(s*(.6+.8*r.random(m)))[:,None],.004,A(.035,.055,.11)*(.4+1.5*r.random()))
    # le masque : un sourire d'une oreille à l'autre, et du verre à la place des dents
    c_=tete_+A(0,.085,.045); R=rot(X,.06); k_=1.46; K,pt=coquille(c_,R,k_,77,True,1.15,((.060,.062,.06,.030),),.8,h_=.0036); v,f,C=tirer_masque(K,pt,k_,15000,False); C[:,:3]*=1.12; P.append((v,f,C))
    for x in np.linspace(-.056,.056,23):
        y=-.052+.030*1.15*(abs(x)/.05)**2; z=.103-1.05*abs(x)**1.35*8*.12
        for s in (-1,1): p=pt(x,y+s*.0085,z-.002); e=R@A(.12*r.normal(),-s,.18); pointe(G,p,e,(.0135+.006*r.random())*k_,.0115*k_,.003,(.12,.15,.22))
    for q_ in range(46): # une couronne d'éclats, là où il n'a pas de crâne
        a=r.random()*6.283; e=A(np.cos(a),np.sin(a)*1.2+.25,-.6-.5*r.random()); p=c_+R@(A(np.cos(a)*.066,np.sin(a)*.098,-.01-.03*r.random())*k_); prisme(G,p,R@e,.09+.27*r.random()**1.6,.026+.040*r.random())
    ids=[]; J=None
    for L_ in (P,G):
        o=[]
        for k,(v,f,c) in enumerate(L_):
            if L_ is P and k==0: a,J=os_de(v,B)
            elif L_ is P: a=np.full(len(v),2) # le masque
            else: a,J=os_de(v.mean(0)[None],B); a=np.full(len(v),a[0]) # un morceau, un os : le verre ne plie pas
            o.append(a)
        ids.append(np.concatenate(o))
    return joindre(*P),joindre(*G),ids,J
if __name__=='__main__':
    (V,F,C),(Vg,Fg,Cg),(a,b),J=faire(); m=max(min(V[:,1].min(),Vg[:,1].min()),-.05); V[:,1]-=m; Vg[:,1]-=m; Vg[:,1]=np.maximum(Vg[:,1],.004); ecrire('vitrier.bin',V,F,C,a); ecrire('vitrier_verre.bin',Vg,Fg,Cg,b); print({k:[round(float(x),3) for x in v-A(0,m,0)] for k,v in J.items()}); W=joindre((V,F,C),(Vg,Fg,Cg)); voir(*W,[(.3,1.2,4.2,38),(.3,1.75,1.1,36),(1.4,1.2,4.2,38),(3.1,1.2,4.2,38)],'vitrier.jpg',600,640)
