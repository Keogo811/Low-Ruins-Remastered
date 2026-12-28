"""La Ronde : six sœurs de pierre, un drap mouillé sur le visage, et la bouche ouverte dessous. Leurs mains ont fondu ensemble."""
from pieces import *
from voir import voir
from scipy.ndimage import gaussian_filter
r=np.random.default_rng(72)
def fente(x,larg=.010,h0=-.13,h1=.12):
    def f(K,pt): K.fil([pt(x+.012*np.sin(i*2.1),h0+(h1-h0)*i/11,.10-.35*(h0+(h1-h0)*i/11)**2*8) for i in range(12)],larg*1.3,larg*1.3,'gorge',.003,-1); K.fil([pt(x+.012*np.sin(i*2.1),h0+(h1-h0)*i/11,.07) for i in range(12)],larg*1.3,larg*1.3,'gorge',.003,-1)
    return f
def bouche(l,h_,y=-.066,z=.11):
    def f(K,pt): K.os(pt(-l,y,z),pt(l,y,z),h_*1.3,h_*1.3,'gorge',.006,-1); K.os(pt(-l,y,z-.05),pt(l,y,z-.05),h_*1.3,h_*1.3,'gorge',.006,-1)
    return f
def sans_yeux(K,pt): # la pierre s'est refermée dessus, puis on a creusé, une fois, au milieu
    for s_ in (-1,1): K.boule(pt(s_*.036,.016,.083),np.array([.024,.019,.014])*1.3,'platre',.030)
    K.boule(pt(.0,.050,.13),np.array([.019,.030,.08])*1.3,'gorge',.010,-1); bouche(.016,.010)(K,pt)
VISAGES=[dict(ouvre=.95,etire=2.5,casse=((.055,.075,.06,.028),)), # le cri, qui n'en finit pas de descendre
 dict(sourire=1.5,dents=(0,.092,-.034,-.052,15),casse=((-.05,.10,.05,.034),)), # le sourire, et des dents d'homme
 dict(avant=lambda K,pt:(fente(.004)(K,pt),bouche(.012,.008)(K,pt)),ouvre=.25,etire=1.25,casse=((.06,-.02,.06,.030),(-.06,.05,.05,.024))), # fendu de haut en bas
 dict(yeux=False,avant=sans_yeux,etire=1.35), # un seul trou
 dict(casse=((0,.075,.08,.052),(.04,.04,.09,.036),(-.035,.05,.09,.040)),ouvre=.55,etire=1.7,dents=(0,.05,-.050,-.112,9)), # plus rien au-dessus de la bouche
 dict(ouvre=.5,etire=1.5,larg=.92,oeil=(-.036,.020,.074,.021),casse=((.04,-.06,.07,.026),))] # il en reste un, dedans
def soeur(j,ang,R0,ht,ouvre,pench):
    """Une sœur, debout en (0,0), tournée vers -z (vers le centre)."""
    P=[]; k=1.30; h=A(0,ht+.01,.035); R=rot(Z,pench)@rot(X,.16)
    # la tête a fait un demi-tour : le dos prie, le visage regarde dehors. Un masque de statue, et derrière, rien
    V=VISAGES[j]; K,pt=coquille(h,R,k,140+j*7,V.get('yeux',True),V.get('sourire',0),V.get('casse',()),1.0,V.get('ouvre',0),h_=.0040,larg=V.get('larg',1.),avant=V.get('avant'))
    v,f,C=tirer_masque(K,pt,k,17000,V.get('yeux',True)); q=(v-h)@R/k; e=V.get('etire',1.); bas_=np.maximum(0,-.030-q[:,1]); q[:,1]-=bas_*(e-1); q[:,2]-=bas_*(e-1)*.16; v=h+(q*k)@R.T; C[:,:3]*=.80; P.append((v,f,C))
    N_=trimesh.creation.icosphere(4,1.); nv=np.array(N_.vertices)*A(.074,.104,.066)*k; nv[:,1]=np.where(nv[:,1]<0,nv[:,1]*(1+.62*(e-1)),nv[:,1]); P.append((h+(nv+A(0,-.004,-.012)*k)@R.T,np.array(N_.faces,np.int32),np.array([.0035,.003,.003,.35])))
    if V.get('dents'): # des dents d'homme, dans une bouche de pierre
        o,l_,y0,y1,n_=V['dents']
        for q_ in range(n_):
            x=(q_/(n_-1)-.5)*l_; z=.100-9*x*x
            for y,s_ in ((y0,-1),(y1,1)): D=trimesh.creation.icosphere(1,1.); d_=np.array(D.vertices)*A(.0037,.0095+.004*r.random(),.0034)+A(x+.001*r.normal(),y+s_*.006,z+.002*r.normal()); P.append((h+(d_*k)@R.T,np.array(D.faces,np.int32),np.array([.42,.33,.19,.7])*(.6+.5*r.random())))
    if V.get('oeil'): x,y,z,ra=V['oeil']; oeil(P,h+R@(A(x,y,z)*k),R@A(0,.0,1),ra*k,r,A(0,0,0),True,None)
    # le voile, puis la robe
    pl=r.random()*9
    def voile(u,v): a=(u-.5)*5.35; t=v; ra=k*(.108+.02*t)+.17*t**1.5; pli=.012*np.sin(a*13+pl+2*t)*t**.6+.006*np.sin(a*27+pl); y=h[1]+k*.125*np.cos(np.minimum(t*3.4,1.571))-.52*np.maximum(0,t-.25); ra=np.where(t<.46,k*.128*np.sin(np.minimum(t*3.4,1.571))+pli,k*.128+.21*np.maximum(0,t-.46)**1.1+pli); return np.stack([-np.sin(a)*ra*1.08,y+.015,-np.cos(a)*ra*1.02+.0],1)
    v_,f_=nappe(voile,90,34); P.append((v_,f_,'pierre'))
    def robe(u,v): a=(u-.5)*6.283; y=(ht-.17)*(1-v)-.0; e=v; ra=.165+.075*np.exp(-((e-.06)/.09)**2)-.02*np.exp(-((e-.30)/.12)**2)+.20*e**1.5; ra=ra*(1-.62*np.exp(-e*26)); p=(.018*np.sin(a*9+pl)+.012*np.sin(a*17+pl*2+3*e))*e**.6; tr=.10*np.maximum(0,e-.86)*7*(.5+.5*np.sin(a*3+pl)); return np.stack([np.sin(a)*(ra*1.06+p+tr*.3),y+.02*np.sin(a*5+pl)*(e>.98),np.cos(a)*(ra*.88+p+tr*.3)],1)
    v_,f_=nappe(robe,130,56); P.append((v_,f_,'pierre'))
    return P
def faire():
    P=[]; n=6; R0=1.02; nœuds=[]; hts=[1.66,1.74,1.60,1.70,1.64,1.78]
    pose_=lambda p,a: np.array(p)@rot(Y,a).T
    for j in range(n):
        a=j/n*2*np.pi; o=A(np.sin(a)*R0,0,np.cos(a)*R0); pr=[.10,-.28,.05,.34,-.12,.18][j]
        for v_,f_,c in soeur(j,a,R0,hts[j]-.02,[1.0,.75,1.15,.9,1.1,.8][j],pr):
            W=pose_(v_,a)+o; C=(chair(W+j,(.25,.245,.235),.10,.8) if isinstance(c,str) else c).copy()
            if isinstance(c,str): t=liss(.45,.02,W[:,1])*liss(.40,.62,bruit(W+j,(10,3,10))); C[:,:3]=C[:,:3]*(1-.85*t[:,None])+A(.06,.006,.005)*.85*t[:,None]; C[:,3]=np.maximum(C[:,3],.8*t)
            P.append((W,f_,C))
    # les bras : d'une sœur à l'autre, les mains prises ensemble
    for j in range(n):
        a,b=j/n*2*np.pi,(j+1)/n*2*np.pi; m=(a+b)/2; M=A(np.sin(m)*R0*.93,.96+.03*r.normal(),np.cos(m)*R0*.93); T=Terre(M-.17,M+.17,.0056)
        for q,(w,s) in enumerate(((a,1),(b,-1))):
            o=A(np.sin(w)*R0,0,np.cos(w)*R0); tg=A(np.cos(w),0,-np.sin(w))*s; S=o+tg*.20+A(0,hts[(j+q)%n]-.33,0); E=S+tg*.13+A(0,-.24,0)+A(np.sin(m),0,np.cos(m))*.07; d_=(M-E)/np.linalg.norm(M-E); W=M-d_*.095; V,F,tt=bras(E,W,A(0,-.2 if q else .2,1.)@rot(Y,m).T,'L' if q else 'R',1.02,1.22,1100); C=chair(V+j,(.27,.265,.25),.12,.7); C=saigner(C,V,[M],.11,.8,.1); P.append((V,F,C))
            def manche(u,v,S=S,E=E): c_=S[None]*(1-v[:,None])+(S+(E-S)*1.28)[None]*v[:,None]; an=(u-.5)*6.283; e=(E-S)/np.linalg.norm(E-S); x_=np.cross(e,A(np.sin(m),0,np.cos(m))); x_/=np.linalg.norm(x_); y_=np.cross(e,x_); ra=.070+.055*v+.008*np.sin(an*7+j)*v; return c_+x_[None]*(np.cos(an)*ra)[:,None]+y_[None]*(np.sin(an)*ra)[:,None]
            v_,f_=nappe(manche,34,16); P.append((v_,f_,chair(v_+j,(.25,.245,.235),.10,.8)))
        # la chair de l'une dans l'autre, et un chapelet serré autour
        T.boule(M,(.050,.046,.050),'chair',.02)
        for q in range(9): e=r.normal(size=3); e/=np.linalg.norm(e); T.fil([M+e*.03,M+e*.055,M+e*.075+A(0,-.03,0)],.012,.004,'tendon' if q%2 else 'chair',.014)
        T.grain(.006,(40,40,40)); V,F=T.tirer(2600); C,_=peindre(T,V,['chair','tendon'],.004,.5); C[:,:3]*=(.35+.8*bruit(V,40))[:,None]; P.append((V,F,C)); u=A(np.cos(m),0,-np.sin(m)); w=np.linspace(0,6.283*3.2,58); g=A(np.sin(m),0,np.cos(m)); l=M+u[None]*((w/20.1-.5)*.13)[:,None]+(np.cos(w)[:,None]*A(0,1,0)+np.sin(w)[:,None]*g)*(.052+.004*np.sin(w*3))[:,None]
        for q in range(0,58,2): s_=trimesh.creation.icosphere(1,.0092); P.append((np.array(s_.vertices)+l[q],np.array(s_.faces,np.int32),np.array([.030,.018,.012,.8])))
        d=[M+A(0,-.05,0)-A(0,.021*q,0)+g*.004*np.sin(q) for q in range(11)]
        for p in d: s_=trimesh.creation.icosphere(1,.0088); P.append((np.array(s_.vertices)+p,np.array(s_.faces,np.int32),np.array([.030,.018,.012,.8])))
        p=d[-1]-A(0,.05,0); v_,f_=tube([p+A(0,.04,0),p-A(0,.05,0)],.0065,6); P.append((v_,f_,np.array([.12,.10,.07,.6]))); v_,f_=tube([p-u*.028+A(0,-.018,0),p+u*.028+A(0,-.018,0)],.0065,6); P.append((v_,f_,np.array([.12,.10,.07,.6])))
    return joindre(*P)
if __name__=='__main__':
    V,F,C=faire(); V[:,1]-=V[:,1].min(); ecrire('ronde.bin',V,F,C); np.savez('/tmp/ronde.npz',V=V,F=F,C=C); voir(V,F,C,[(.0,1.1,4.6,38)]+[(i*np.pi/3,1.50,2.15,24) for i in range(6)],'ronde.jpg',420,620)
