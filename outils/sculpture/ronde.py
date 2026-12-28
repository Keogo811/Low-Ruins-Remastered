"""La Ronde : six sœurs de pierre, un drap mouillé sur le visage, et la bouche ouverte dessous. Leurs mains ont fondu ensemble."""
from pieces import *
from voir import voir
from scipy.ndimage import gaussian_filter
r=np.random.default_rng(72)
def soeur(j,ang,R0,ht,ouvre,pench):
    """Une sœur, debout en (0,0), tournée vers -z (vers le centre)."""
    P=[]; k=1.14; h=A(0,ht,-.02); R=rot(Y,np.pi)@rot(Z,pench)@rot(X,.18); K=Terre(h-.24*k,h+.26*k,.0044); tete(K,R=R,c=(0,1.745,.06),o=h,ouvre=ouvre,k=k,cou=1.60,creux=1.5,dents=False,yeux=False,mat='platre')
    # le drap : tout gonfle un peu, les creux se tendent
    r5=np.random.default_rng(90+j); pt=lambda x,y,z:h+R@(A(x,y,z)*k)
    K.boule(pt(0,-.070,.128),np.array([.021,.030*ouvre+.010,.034])*k,'gorge',.016,-1,np.array(R).T); K.D=np.ascontiguousarray(gaussian_filter(K.D-.004,2.1),np.float32)
    for s_ in (-1,1): K.boule(pt(s_*.037,.020,.112),np.array([.017,.014,.022])*k,'platre',.022,-1)
    for q_ in range(7): # le drap tombe du menton, et se tend sur les joues
        x=(q_-3)/3; K.fil([K.vers(h,R@A(x*.62,.55-1.25*t,1.),-.0015,.26*k) for t in np.linspace(.35+.25*abs(x),1.35,8)],.0025,.0062,'platre',.016)
    K.boule(pt(0,-.074,.118),np.array([.0165,.026*ouvre+.006,.040])*k,'gorge',.008,-1,np.array(R).T); K.grain(.0022,(26,40,26)); V,F=K.tirer(13000); C,_=peindre(K,V,['platre','gorge','chair'],.004,0,{'platre':([.27,.265,.25],.10),'gorge':([.006,.004,.004],.6)}); C[:,:3]*=((.45+.8*bruit(V+j,(11,7,11)))*(1-.6*liss(.5,.72,bruit(V+j*3,6)*.6+bruit(V,30)*.4)))[:,None]
    C=saigner(C,V,[pt(0,-.088,.12)],.028*k,.95,.55); C=saigner(C,V,[pt(s*.036,.012,.10) for s in (-1,1)],.014*k,.8,.4); P.append((V,F,C))
    # le voile, puis la robe
    pl=r.random()*9
    def voile(u,v): a=(u-.5)*5.35; t=v; ra=k*(.108+.02*t)+.17*t**1.5; pli=.012*np.sin(a*13+pl+2*t)*t**.6+.006*np.sin(a*27+pl); y=h[1]+k*.125*np.cos(np.minimum(t*3.4,1.571))-.52*np.maximum(0,t-.25); ra=np.where(t<.46,k*.128*np.sin(np.minimum(t*3.4,1.571))+pli,k*.128+.21*np.maximum(0,t-.46)**1.1+pli); return np.stack([np.sin(a)*ra,y,np.cos(a)*ra*.95+.012],1)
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
    V,F,C=faire(); V[:,1]-=V[:,1].min(); ecrire('ronde.bin',V,F,C); np.savez('/tmp/ronde.npz',V=V,F=F,C=C); voir(V,F,C,[(.0,1.0,5.2,38),(.52,1.25,3.4,36),(.52,1.60,.32,60),(.5,1.0,2.0,40)],'ronde.jpg',600,600)
