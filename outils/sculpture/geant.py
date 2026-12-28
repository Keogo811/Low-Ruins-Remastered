"""Le géant qui joue : une statue antique drapée, haute comme une maison. Un seul corps, des os, un visage trop calme."""
from pieces import *
from vitrier import os_de,SEG
from voir import voir
r=np.random.default_rng(17); MAT['drap']=([.40,.375,.32],.12); MAT['mousse']=([.10,.12,.055],.35)
def faire():
    P=[]; V,F,B=humain([*bas],'geant0'); H=B['head']
    lo,hi=V.min(0)-.12,V.max(0)+.30; T=Terre(lo,hi,.0095); T.corps(V,F,'platre',.004); T.D=np.ascontiguousarray(T.D-.010,np.float32)
    # le drapé : un pagne long et lourd, et un pan de toge jeté sur l'épaule
    b_=B.get('pelvis',A(0,1.0,0)); y0=1.02; T.boule(A(0,y0,.0),(.205,.13,.165),'drap',.03); T.boule(A(0,y0-.12,.0),(.235,.15,.185),'drap',.04)
    for k_ in range(30):
        w=k_/30*6.283; o=A(np.sin(w)*.215,0,np.cos(w)*.172); T.fil([A(o[0]*.93,y0+.09,o[2]*.93),A(o[0]*1.04,y0-.06,o[2]*1.05),A(o[0]*1.10+.012*r.normal(),y0-.17,o[2]*1.12),A(o[0]*1.12+.02*r.normal(),y0-.29-.03*r.random(),o[2]*1.14)],.017+.007*r.random(),.012,'drap',.012)
    for k_ in range(9): u=k_/8-.5; T.fil([T.vers(A(0,1.15+.25*t,0),A(.95*(2*t-1)*-1+.3*u,0,.8 if q_ else -.8),.004,.5)+A(0,u*.10,0) for q_ in (1,) for t in np.linspace(0,1,14)],.020,.017,'drap',.014)
    for k_ in range(9): u=k_/8-.5; T.fil([T.vers(A(0,1.15+.25*t,0),A(.95*(2*t-1)*-1+.3*u,0,-.8),.004,.5)+A(0,u*.10,0) for t in np.linspace(0,1,14)],.020,.017,'drap',.014)
    # ce que le temps a pris : des éclats, des fissures ouvertes
    for q in range(34):
        i_=int(r.random()*len(V)); 
        if V[i_][1]>1.45: continue
        T.boule(V[i_],np.array([.030,.022,.030])*(.5+1.2*r.random()),'chair',.006,-1,rot(r.normal(size=3),r.random()*3))
    c=A(0,1.0,0)
    for q in range(22):
        e=r.normal(size=3); e/=np.linalg.norm(e); u=np.cross(e,r.normal(size=3)); u/=np.linalg.norm(u); o=A(0,.35+1.0*r.random(),0)
        T.fil([T.vers(o,e*np.cos(w)+u*np.sin(w),.0,.5)+r.normal(size=3)*.006 for w in np.linspace(0,.9+.5*r.random(),12)],.0062,.0035,'gorge',.003,-1)
    T.os(A(.0,1.44,.0),H+A(0,.05,0),.060,.062,'platre',.03); T.grain(.006,(18,18,18)); T.grain(.003,(60,60,60)); v,f=T.tirer(56000); C,_=peindre(T,v,['platre','chair','gorge','drap'],.004,0,{'drap':([.40,.375,.32],.12),'platre':([.46,.44,.39],.10),'chair':([.30,.28,.24],.1),'gorge':([.05,.045,.04],.2)})
    a,_=os_de(v,B); a0_,_=os_de(V,B); from scipy.spatial import cKDTree as KD
    br=np.isin(a,[3,4,5,6,7,8]); d_,_i=KD(V[a0_>=3][:]).query(v); d_,_i=KD(V[np.isin(a0_,[3,4,5,6,7,8])]).query(v); loin=br&(d_>.026)&(v[:,1]<1.44); a=np.where(loin,np.where(v[:,1]>1.17,1,0),a); hem=(v[:,1]>.66)&(v[:,1]<1.16)&~np.isin(a,[3,4,5,6,7,8]); a=np.where(hem,0,a); ok=~((a[f]==0).any(1)&(a[f]>=3).any(1))&~((a[f]==1).any(1)&(a[f]>=3).any(1)&(v[f][:,:,1].max(1)<1.40)); ok&=~((a[f]>=3).any(1)&(a[f]<9).all(1)&(v[f][:,:,1].min(1)<1.40)&(a[f]>=3).any(1)); P.append((v,f[ok],C)); IDS=[a]
    # les cuisses, entières, sous l'étoffe
    a2,_=os_de(V,B); g2=(a2[F]>=9).all(1); g3=np.isin(a2[F],[3,4,5,6,7,8]).any(1); y2=V[F][:,:,1].max(1); f2=F[(g2&(y2>.60))|g3]; u=np.unique(f2); m2=-np.ones(len(V),int); m2[u]=np.arange(len(u)); v2=V[u]; c2=np.zeros((len(u),4)); c2[:,:3]=A(.46,.44,.39)*(.6+.6*bruit(v2,(9,9,9)))[:,None]; c2[:,3]=.1; P.append((v2,m2[f2].astype(np.int32),c2)); IDS.append(a2[u])
    # la tête : un masque calme, entier devant ; derrière, il manque la moitié du crâne
    k=1.30; h=H+A(0,.095,.030)
    def avant(K,pt):
        for s_ in (-1,1): K.boule(pt(s_*.036,.020,.080),np.array([.022,.015,.018])*k,'platre',.03); K.fil([pt(s_*.036+x,.008+9*x*x-.004,.103-abs(x)*.4) for x in np.linspace(-.021,.021,9)],.0042,.0034,'gorge',.003,-1)
        K.fil([pt(x,-.058+5.5*x*x,.108-9*x*x) for x in np.linspace(-.026,.026,9)],.0038,.0030,'gorge',.002,-1)
    K,pt=coquille(h,rot(X,.10),k,77,False,0,((.055,.10,.0,.045),(-.06,.02,.05,.018)),.80,0,h_=.0044,avant=avant); v,f,C=tirer_masque(K,pt,k,20000,False); C[:,:3]*=A(.46,.44,.39)/A(.5,.475,.43); P.append((v,f,C))
    N_=trimesh.creation.icosphere(4,1.); nv=np.array(N_.vertices)*A(.078,.102,.080)*k; P.append((h+nv+A(0,-.004,-.018)*k,np.array(N_.faces,np.int32),np.array([.035,.032,.030,.15])))
    # la mousse et les coulures
    V_,F_,C_=joindre(*P); n=normales(V_.astype(np.float32),F_); m=liss(.50,.66,bruit(V_,(7,4,7))*.6+bruit(V_,26)*.4)*liss(-.1,.6,n[:,1]); cou=liss(.55,.75,bruit(V_,(22,2.2,22)))*.55; C_=C_.copy(); C_[:,:3]*=(1-cou)[:,None]; C_[:,:3]=C_[:,:3]*(1-.75*m[:,None])+A(.10,.12,.055)*.75*m[:,None]*(.6+.8*bruit(V_,50))[:,None]
    return V_,F_,C_,B,np.concatenate(IDS+[np.full(len(V_)-sum(map(len,IDS)),2)])
if __name__=='__main__':
    V,F,C,B,a0=faire(); m=V[:,1].min(); a,J=os_de(V,B); a=np.where((V[:,1]>B['head'][1]+.02),2,a0); V[:,1]-=m; ecrire('geant.bin',V,F,C,a); print({k:[round(float(x),3) for x in v-A(0,m,0)] for k,v in J.items()}); voir(V,F,C,[(.3,1.05,4.6,36),(.2,1.72,1.3,36),(2.7,1.2,4.6,36)],'geant.jpg',600,640)
