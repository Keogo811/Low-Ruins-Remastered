"""Le Maçon : il bouche les trous avec ce qu'il trouve. Il a muré son propre visage ; il reste un œil, au fond. Sur son dos, la charge : des morts, pris dans le mortier."""
from pieces import *
from vitrier import os_de,SEG
from voir import voir
r=np.random.default_rng(57); MAT['cuir']=([.085,.055,.036],.25); MAT['mortier']=([.33,.31,.275],.10); MAT['platre']=([.44,.41,.36],.12)
E=A(1.34,1.0,1.34)
def faire():
    P=[];O=[]; ID=[n for n,_,_ in SEG]
    def mettre(v,f,c,o): P.append((v,f,np.broadcast_to(c,(len(v),4)))); O.append(np.full(len(v),ID.index(o)) if isinstance(o,str) else np.asarray(o))
    V,F,B=humain([*bas],'geant0'); V=V*E; B={k:v*E for k,v in B.items()}
    m=V[:,1]>1.02; V[m,0]*=(1+.16*liss(1.02,1.45,V[m,1])); # des épaules
    T=Terre(V.min(0)-.14,V.max(0)+.16,.0105); T.corps(V,F,'platre',.004,coupes=[(A(0,1.655,0),A(0,-1,0))]); T.D=np.ascontiguousarray(T.D-.026,np.float32)
    T.boule(A(0,1.16,.10),(.23,.20,.17),'platre',.06); T.boule(A(0,1.50,-.02),(.24,.13,.17),'platre',.05)
    # le tablier : du cuir, raide de mortier
    for q in range(27):
        u=q/26*2-1; x=u*.30; z=lambda y:np.interp(y,[.28,.62,1.0,1.2,1.42],[.33,.30,.27,.27,.21])*(1-.42*u*u); T.fil([A(x*np.interp(y,[.28,1.0,1.42],[1.12,1.0,.62]),y+.05*np.sin(q*1.7)*(y<.3),z(y)+.008*r.normal()) for y in np.linspace(.27+.05*r.random(),1.42,13)],.018,.014,'cuir',.012)
    for s_ in (-1,1): T.fil([A(s_*.17,1.42,.20),A(s_*.20,1.60,.06),A(s_*.12,1.55,-.16)],.016,.016,'cuir',.01)
    for q in range(26): e=r.normal(size=3); e/=np.linalg.norm(e); u=np.cross(e,r.normal(size=3)); u/=np.linalg.norm(u); o=A(0,.35+1.1*r.random(),0); T.fil([T.vers(o,e*np.cos(w)+u*np.sin(w),.0,.6) for w in np.linspace(0,.8,12)],.0068,.0035,'gorge',.003,-1)
    for q in range(60): i_=int(r.random()*len(V)); p=V[i_]; T.boule(p+r.normal(size=3)*.01,np.array([.05,.03,.05])*(.4+.8*r.random()),'mortier',.02) if .2<p[1]<1.5 else None
    T.grain(.007,(18,18,18)); T.grain(.0035,(60,60,60)); v,f=T.tirer(42000); C,_=peindre(T,v,['platre','cuir','gorge','mortier'],.004,0,{'platre':MAT['platre'],'cuir':MAT['cuir'],'gorge':([.05,.045,.04],.2),'mortier':MAT['mortier']}); C[:,:3]*=(.5+.95*bruit(v,(20,11,20)))[:,None]; C=saigner(C,v,[A(.1,.8,.3),A(-.12,1.1,.28),A(0,.5,.32)],.12,.8,.4)
    a,_=os_de(v,B); cu=liss(.22,.30,v[:,1]+.03*np.sin(v[:,0]*40))*liss(1.13,1.09,v[:,1])*~np.isin(a,[3,4,5,6,7,8]); cu=cu*(C[:,0]>.13); C[:,:3]=C[:,:3]*(1-cu[:,None])+(A(.060,.055,.050)*(.5+1.0*bruit(v,(40,9,40)))[:,None])*cu[:,None]; bras_=np.isin(a,[3,4,5,6,7,8]); d_,_i=cKDTree(V[np.isin(os_de(V,B)[0],[3,4,5,6,7,8])]).query(v); loin=bras_&((d_>.078)|(np.abs(v[:,0])<.155))&(v[:,1]<1.44); a=np.where(loin,np.where(v[:,1]>1.17,1,0),a); hem=(v[:,1]>.60)&(v[:,1]<1.16)&(v[:,2]>.16)&(np.abs(v[:,0])<.34)&~np.isin(a,[3,4,5,6,7,8]); a=np.where(hem,0,a); lo_=(v[:,1]<=.60)&(v[:,2]>.20)&(np.abs(v[:,0])<.36); a=np.where(lo_,0,a); a=np.where(a==2,1,a)
    K_=a[f]; ok=~((np.isin(K_,[0,1,9,10,11,12,13,14]).any(1)&np.isin(K_,[4,5,7,8]).any(1))|(np.isin(K_,[0,9,10,12,13]).any(1)&np.isin(K_,[3,6]).any(1))|((K_==1).any(1)&np.isin(K_,[3,6]).any(1)&(v[f][:,:,1].mean(1)<1.36))); print('ponts coupés',int((~ok).sum())); mettre(v,f[ok],C,a)
    # la tête : des briques, et il en manque une
    h=A(0,1.80,.075)
    for et in range(6):
        y=-.155+et*.062; ra=np.interp(et,[0,2,4,5],[.125,.150,.140,.095]); n_=8 if et<5 else 5
        for j in range(n_):
            w=(j+.5*(et%2))/n_*6.283; 
            if et==3 and abs(np.arctan2(np.sin(w),np.cos(w)))<.42: continue
            b=trimesh.creation.box((.100*ra/.14,.052,.070)); b=b.subdivide().subdivide(); q=np.array(b.vertices); q+=r.normal(size=q.shape)*.0022; q=q@rot(Y,w).T@rot(r.normal(size=3),.10*r.random()).T; p=h+A(np.sin(w)*ra,y+.004*r.normal(),np.cos(w)*ra*1.05); g=.55+.7*r.random(); C=np.zeros((len(q),4)); C[:,:3]=A(.150,.085,.062)*g*(.6+.8*bruit(q+p,60))[:,None]; C[:,3]=.1; mettre(q+p,np.array(b.faces,np.int32),C,'tete')
    N_=trimesh.creation.icosphere(3,1.); n=np.array(N_.vertices)*A(.128,.176,.128); n+=n/np.linalg.norm(n,axis=1)[:,None]*(bruit(n,30)[:,None]-.5)*.03; c=np.zeros((len(n),4)); c[:,:3]=A(.28,.26,.23)*(.5+.9*bruit(n,26))[:,None]; tr=(np.abs(n[:,0])<.045)&(n[:,2]>.05)&(np.abs(n[:,1]-.03)<.036); n[tr]*=A(1,1,.35); c[tr,:3]=.003; mettre(n+h+A(0,.0,0),np.array(N_.faces,np.int32),c,'tete')
    Q=[]; oeil(Q,h+A(0,.031,.125),A(0,0,1),.030,r,A(0,0,0),True,(.16,.05,.035,.95)); [mettre(*q,'tete') for q in Q]
    # la charge
    D0=A(0,1.52,-.30); K=Terre(D0-.50,D0+.52,.011); K.boule(D0,(.33,.34,.20),'mortier'); K.boule(D0+A(.05,.26,.02),(.24,.18,.17),'mortier',.05); K.boule(D0+A(0,-.18,.05),(.28,.20,.16),'mortier',.06)
    for q in range(40): e=r.normal(size=3); e/=np.linalg.norm(e); K.boule(K.vers(D0,e,.02,.5),np.array([.07,.05,.07])*(.5+.9*r.random()),'mortier',.02,1 if q%3 else -1)
    K.grain(.010,(16,16,16)); K.grain(.004,(55,55,55)); v,f=K.tirer(9000); C,_=peindre(K,v,['mortier'],.004,0,{'mortier':MAT['mortier']}); C[:,:3]*=(.45+.95*bruit(v,(20,14,20)))[:,None]; n=normales(v.astype(np.float32),f); mettre(v,f,C,'torse')
    for j,(dx,dy,dz,ki) in enumerate(((.50,-.05,-1.0,1.05),(-.50,.02,-1.0,1.10),(.02,-.52,-1.0,1.0),(-.95,.25,-.45,1.0),(.95,-.02,-.42,1.02),(-.25,.95,-.15,.95))):
        e=A(dx,dy,dz); e/=np.linalg.norm(e); p=K.vers(D0,e,-.0,.6); z=e; x=np.cross((0,1,0),z); x/=np.linalg.norm(x); y=np.cross(z,x); R=np.stack([x,y,z],1)@rot(Z,r.normal()*.5); M_,pt=coquille(p-z*.03,R,ki,300+j,True,[0,1.3,0,0,0,1.5][j],(),1.,[.6,0,.9,.35,.8,0][j],h_=.0046); v,f,c=tirer_masque(M_,pt,ki,4200,True); mettre(v,f,c,'torse')
    for q in range(13): # des bras qui en sortent, et qui n'ont pas fini
        e=r.normal(size=3); e[2]=-abs(e[2])*.8-.15; e/=np.linalg.norm(e); e=e if e@A(0,.287,-.958)<.80 else A(e[0]*3+.6*np.sign(e[0]),-.5,-.5)/1.2; e/=np.linalg.norm(e); S=K.vers(D0,e,.05,.6); E_=S+e*.05; W=E_+(e+A(0,-.5*r.random(),0)+r.normal(size=3)*.35)*.21; v,f,t=bras(E_-e*.06,W,r.normal(size=3),'R' if q%2 else 'L',1.05,1.18,900); c=chair(v,(.42,.39,.34),.12,.7); mettre(v,f,c,'torse')
    # la clef : une pierre plus claire, qui tient tout ; elle est fendue
    p=K.vers(D0,A(0,.30,-1),-.03,.6); b=trimesh.creation.icosphere(3,.105); q=np.array(b.vertices)*A(1,1.25,.7); q+=q/np.linalg.norm(q,axis=1)[:,None]*(bruit(q,22)[:,None]-.5)*.03; c=np.zeros((len(q),4)); fe=liss(.07,.015,np.abs(bruit(q,16)-.5)); c[:,:3]=A(.20,.13,.09)*(1-fe)[:,None]+A(.95,.20,.03)*fe[:,None]; c[:,3]=.6; mettre(q+p,np.array(b.faces,np.int32),c,'torse'); print('CLEF',(p).round(3).tolist())
    # la truelle, scellée dans sa main droite
    W=B['wrist_R'] if B['wrist_R'][0]<0 else B['wrist_L']; g=W+A(.01,-.10,.10); v,f=tube([g+A(0,.07,-.07),g+A(0,-.05,.06)],.019,8); mettre(v,f,A(.07,.045,.03,.2),'md'); s=np.array([[-.10,0,0],[.10,0,0],[.07,0,.20],[0,0,.34],[-.07,0,.20]]); v=np.concatenate([s+A(0,.006,0),s-A(0,.006,0)]); f=[(0,2,1),(0,3,2),(0,4,3),(5,6,7),(5,7,8),(5,8,9)]+[x for i in range(5) for x in ((i,(i+1)%5,i+5),((i+1)%5,(i+1)%5+5,i+5))]; v=v@rot(X,.75).T+g+A(0,-.07,.09); mettre(v,np.array(f,np.int32),A(.24,.22,.20,.35),'md')
    V_,F_,C_=joindre(*P); return V_,F_,C_,np.concatenate(O),B
if __name__=='__main__':
    V,F,C,o,B=faire(); m=V[:,1].min(); V[:,1]-=m; _,J=os_de(V[:1],B); print('M',m,{k:[round(float(x),3) for x in v-A(0,m,0)] for k,v in J.items()}); ecrire('/home/claude/sculpt2/macon.bin',V,F,C,o); voir(V,F,C,[(.35,1.05,5.0,32),(.0,1.72,1.7,30),(2.6,1.3,4.2,30),(3.5,1.55,2.6,30)],'/home/claude/sculpt2/macon.jpg',500,640)
