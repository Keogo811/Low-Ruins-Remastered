"""Des morceaux tout faits, à poser par dizaines : bras, yeux, masques."""
from tete import *
from corps import garder
import fast_simplification as fs
from scipy.spatial import cKDTree
_c={}
def _bras(cote,n):
    if (cote,n) in _c: return _c[cote,n]
    V,F,B=humain([],'apose'); E0,W0=B[f'lowerarm01_{cote}'],B[f'wrist_{cote}']; a=W0-E0; L0=np.linalg.norm(a); a=a/L0
    def f(p): t=(p-E0)@a; q=np.linalg.norm(p-E0-t[:,None]*a,axis=1); return (t>-.03)&(q<.13)&(t<L0+.26)
    v,g=garder(V,F,f); v,g=fs.simplify(v.astype(np.float32),g.astype(np.int32),max(0,1-n/len(g))); _c[cote,n]=(np.array(v,float),np.array(g,np.int32),E0,L0,a,B); return _c[cote,n]
def bras(E,W,paume,cote='R',grosseur=1.,main=1.2,n=900):
    """Un avant-bras seul, prêt à poser. Rend (V, F, t) : t va de 0 au coude à 1 au poignet, au-delà c'est la main."""
    v,g,E0,L0,a,B=_bras(cote,n); nn=B[f'finger2-1_{cote}']-B[f'finger5-1_{cote}']; nn=np.cross(nn,a); nn-=a*(nn@a); nn/=np.linalg.norm(nn)
    E,W=np.array(E,float),np.array(W,float); a1=W-E; L1=np.linalg.norm(a1); a1/=L1; n1=np.array(paume,float); n1=n1-a1*(n1@a1); n1/=np.linalg.norm(n1)+1e-9; R=np.stack([a1,n1,np.cross(a1,n1)],1)@np.stack([a,nn,np.cross(a,nn)],1).T
    p=v-E0; t=p@a; q=p-t[:,None]*a; k=grosseur*(1+(main/grosseur-1)*np.clip((t/L0-.75)/.3,0,1)); u=np.where(t<L0,t/L0*L1,L1+(t-L0)*main); return E+u[:,None]*a1+(q@R.T)*k[:,None],g,t/L0
def chair(V,base,mouille=.3,sale=.6,k=1.):
    """Une couleur, et tout ce qui l'a salie."""
    b=bruit(V*k,(9,7,9))*.6+bruit(V*k,34)*.4; C=np.zeros((len(V),4)); C[:,:3]=np.array(base)*((.55+.9*bruit(V*k,40))*(1-sale*liss(.50,.72,b)))[:,None]; C[:,3]=mouille*(.5+bruit(V*k,14)); return C
def oeil(P,p,n,ra,r,regard=None,humain=True,paupiere=(.13,.028,.022,.95),iris=None,ouvert=1.):
    n=np.array(n,float); n/=np.linalg.norm(n); c0=np.array(p,float)-n*ra*.25; s_=trimesh.creation.icosphere(6 if ra>.12 else 3 if ra>.022 else 2,ra); v_=np.array(s_.vertices); C_=np.zeros((len(v_),4)); C_[:,3]=1.
    if humain:
        g_=n+(r.normal(size=3)*.18 if regard is None else np.array(regard,float)); g_/=np.linalg.norm(g_); d_=v_@g_/ra; an=np.arccos(np.clip(d_,-1,1)); u=np.cross(g_,(.2,1,.1)); u/=np.linalg.norm(u); w=np.cross(g_,u); th=np.arctan2(v_@w,v_@u); ve=bruit(np.stack([np.cos(th)*4,np.sin(th)*4,an*2.2],1)+r.random()*50,2.2); C_[:,:3]=A(.55,.48,.38); ro=np.clip(liss(.45,1.5,an)*.9+liss(.10,.02,np.abs(ve-.5))*liss(.55,.9,an)*.9,0,1); C_[:,:3]=C_[:,:3]*(1-ro[:,None])+A(.30,.02,.015)*ro[:,None]
        ir=an<.62; co=np.array(iris if iris is not None else [(.12,.10,.03),(.05,.08,.10),(.08,.04,.015)][int(r.random()*3)]); C_[ir,:3]=(co*(.6+1.5*bruit(np.stack([np.cos(th)*14,np.sin(th)*14,an],1),1.)[:,None])*(1-.75*liss(.50,.62,an))[:,None])[ir]; C_[an<.26,:3]=0
    else: C_[:,:3]=A(.004,.003,.004)
    P.append((v_+c0,np.array(s_.faces,np.int32),C_))
    if paupiere is not None: u=np.cross(n,(.2,1,.1)); u/=np.linalg.norm(u); w_=np.cross(n,u); v_,f_=tube([c0+n*ra*.42+(u*np.cos(a)+w_*np.sin(a)*(.74 if humain else 1)*ouvert)*ra*1.02 for a in np.linspace(0,6.283,17)],ra*.23,5); P.append((v_,f_,np.array(paupiere)))
def coquille(h,R,k,graine=31,yeux=True,sourire=0.,casse=(),bord=1.,ouvre=0.,h_=.0042,larg=1.,avant=None):
    """Un masque de statue, creux, au bord arraché. Rend la terre, prête à tirer. `avant(K, pt)` : ce qu'on y grave."""
    h=np.array(h,float); K=Terre(h-.19*k,h+.19*k,h_); tete(K,R=R,c=(0,1.745,.06),o=h,ouvre=ouvre,k=k,cou=1.62,creux=.5,larg=larg,dents=False,yeux=False,mat='platre'); r5=np.random.default_rng(graine); Rt=np.array(R).T; pt=lambda x,y,z:h+R@(A(x,y,z)*k)
    if yeux:
        for s_ in (-1,1): K.os(pt(s_*.036,.018,.13),pt(s_*.034,.016,.02),.0135*k,.012*k,'gorge',.004,-1)
    if sourire>0:
        l=[pt(x,-.052+.030*sourire*(abs(x)/.05)**2,.110-1.05*abs(x)**1.35*8*.12) for x in np.linspace(-.062,.062,21)]
        for p in l: K.os(p+R@A(0,0,.03*k),p-R@A(0,0,.05*k),.0078*k,.0078*k,'gorge',.002,-1)
    if avant: avant(K,pt)
    K.boule(pt(0,.005,-.010),np.array([.066,.108,.094])*k,'gorge',.004,-1,Rt)
    for j in range(26): a=j/26*6.283; e=A(np.cos(a)*.088,np.sin(a)*.125,.016*r5.normal()); K.boule(pt(*e),np.array([.036,.036,.040])*k*bord*(.8+.6*r5.random()),'gorge',.003,-1,rot(r5.normal(size=3),r5.random()*3))
    K.boule(pt(0,.0,-.075),np.array([.12,.17,.092])*k,'gorge',.004,-1,Rt)
    for a,y,z,ra in casse: [K.boule(pt(a,y,z)+r5.normal(size=3)*.02*k,np.array([1,.8,1])*ra*k*(.6+.5*r5.random()),'gorge',.003,-1,rot(r5.normal(size=3),r5.random()*3)) for _ in range(4)]
    for _ in range(8):
        e=r5.normal(size=3); e[2]=abs(e[2])+.4; e/=np.linalg.norm(e); u=np.cross(e,r5.normal(size=3)); u/=np.linalg.norm(u); K.fil([K.vers(h,R@(e*np.cos(w)+u*np.sin(w)),.001,.18*k)+r5.normal(size=3)*.0022*k for w in np.linspace(0,1.1,11)],.0021*k,.0011*k,'gorge',.002,-1)
    K.grain(.0016*k,(80/k,80/k,80/k)); return K,pt
def tirer_masque(K,pt,k,n=16000,sang=True):
    V,F=K.tirer(n,int(n*.18)); C,_=peindre(K,V,['platre','gorge','chair'],.003,0,{'gorge':([.16,.13,.11],.1),'platre':([.50,.475,.43],.12)}); C[:,:3]*=(.45+.95*bruit(V,(26/k,11/k,26/k)))[:,None]
    if sang: C=saigner(C,V,[pt(0,-.055,.10)],.035*k,.9,.35); C=saigner(C,V,[pt(s_*.036,.012,.09) for s_ in (-1,1)],.018*k,.9,.5)
    return V,F,C
MAT['platre']=([.50,.475,.43],.12)
