"""La Maîtresse : trop grande, une robe noire boutonnée jusqu'en haut, un chignon. De dos, toujours. Ses yeux sont derrière, sous les cheveux.
Le devant du modèle (+z), c'est son dos : c'est de ce côté qu'elle voit."""
from pieces import *
from voir import voir
r=np.random.default_rng(31)
H0=2.50 # le milieu de la tête
J=dict(bassin=A(0,1.45,0),torse=A(0,1.62,0),tete=A(0,2.30,0),ed=A(-.20,2.04,0),cd=A(-.27,1.48,.0),md=A(-.25,.90,.03),eg=A(.20,2.04,0),cg=A(.27,1.48,.0),mg=A(.25,.90,.03),vd=A(0,2.66,-.02),vg=A(0,2.66,-.02))
ID=list(J)
TISSU=(.030,.027,.028)
def etoffe(V,craie=True):
    C=chair(V,TISSU,.10,.3); b=bruit(V,(30,12,30))
    if craie: m=liss(.62,.80,bruit(V,(6,9,6))*.5+b*.5)*.5; C[:,:3]=C[:,:3]*(1-m[:,None])+A(.34,.33,.31)*m[:,None]
    return C
def faire():
    P=[];O=[]
    def mettre(v,f,c,o): P.append((v,f,c)); O.append(np.full(len(v),ID.index(o)) if isinstance(o,str) else np.asarray(o))
    # la jupe : étroite, elle traîne
    def jupe(u,v): a=(u-.5)*6.283; y=1.56*(1-v)+.0; R=.150+.05*liss(0,.16,v)+.13*v**1.6; p=(.016*np.sin(a*11)+.010*np.sin(a*23+2*v))*v**.5; t=.20*np.maximum(0,v-.84)**1.2*(1+.6*np.sin(a*5)); return np.stack([np.sin(a)*(R*1.02+p+t),y+.018*np.sin(a*7)*(v>.97),np.cos(a)*(R*.86+p+t)],1)
    v,f=nappe(jupe,120,60); mettre(v,f,etoffe(v),'bassin')
    # le corsage, le col
    def haut(u,v):
        a=(u-.5)*6.283; y=1.50+.74*v; w=np.interp(v,[0,.12,.45,.70,.84,.93,1],[.150,.138,.172,.196,.150,.072,.060]); d=np.interp(v,[0,.12,.45,.70,.84,.93,1],[.118,.108,.132,.122,.092,.064,.058]); p=.0035*np.sin(a*26)*(v<.8)
        return np.stack([np.sin(a)*(w+p),y,np.cos(a)*(d+p)+.010*np.sin(v*3.1)],1)
    v,f=nappe(haut,96,50); mettre(v,f,etoffe(v),'torse')
    for k in range(15): # les boutons, tout le long du dos
        t=k/14; y=1.56+.66*t; z=np.interp((y-1.5)/.74,[0,.12,.45,.70,.84,.93,1],[.118,.108,.132,.122,.092,.064,.058])+.016; s=trimesh.creation.icosphere(1,.0105); mettre(np.array(s.vertices)*A(1,1,.6)+A(0,y,z),np.array(s.faces,np.int32),A(.30,.27,.22,.5),'torse')
    # le cou : trop long, et il a fallu le recoller
    T=Terre((-.12,2.14,-.12),(.12,2.48,.14),.0045); T.fil([A(0,2.16,0),A(.006,2.26,.006),A(-.004,2.36,.0),A(0,2.46,-.005)],.050,.043,'platre',.01)
    for s_ in (-1,1): T.fil([A(s_*.040,2.18,.02),A(s_*.030,2.30,.040),A(s_*.022,2.42,.045)],.011,.009,'platre',.012)
    for y in (2.27,2.335): T.fil([A(np.sin(w)*.052,y+.006*np.sin(w*3),np.cos(w)*.052) for w in np.linspace(0,6.283,26)],.0045,.0045,'gorge',.003,-1)
    T.grain(.002,(60,60,60)); v,f=T.tirer(5200); C,_=peindre(T,v,['platre','gorge'],.003,0,{'platre':([.46,.43,.38],.15),'gorge':([.10,.03,.025],.6)}); C[:,:3]*=(.5+.9*bruit(v,(30,14,30)))[:,None]; C=saigner(C,v,[A(0,2.335,.05),A(.03,2.27,.04)],.03,.8,.10); mettre(v,f,C,np.where(v[:,1]>2.335,ID.index('tete'),ID.index('torse')))
    # la tête : un œuf de plâtre. Les yeux, et une bouche en long, du côté où l'on n'en met pas
    h=A(0,H0,0); K=Terre(h-.21,h+.21,.0040); K.boule(h,(.098,.140,.108),'platre'); K.boule(h+A(0,-.07,.018),(.070,.082,.076),'platre',.03)
    Y=[(-.040,.046,.018),(.044,.052,.020),(.002,.010,.024),(-.050,-.006,.013),(.052,.000,.014),(-.018,.086,.013),(.022,.092,.015),(.0,.052,.011),(-.072,.036,.010),(.074,.030,.010)]
    ici=lambda x,y:K.vers(h,A(x,y,.11)/np.linalg.norm(A(x,y,.11)),0,.2)
    yeux=[(ici(x,y),ra) for x,y,ra in Y]
    for p,ra in yeux: K.boule(p+(p-h)/np.linalg.norm(p-h)*ra*.15,ra*1.05,'chair',.008,-1)
    L=[ici(.004*np.sin(i*2.),-.040-.0105*i) for i in range(10)]
    for i,p in enumerate(L): n=(p-h)/np.linalg.norm(p-h); K.os(p+n*.03,p-n*.040,.0110*np.sin((i+.9)/10.8*3.14)**.6,.010,'gorge',.003,-1)
    for q in range(16):
        e=r.normal(size=3); e/=np.linalg.norm(e); u=np.cross(e,r.normal(size=3)); u/=np.linalg.norm(u); K.fil([K.vers(h,e*np.cos(w)+u*np.sin(w),.0,.2) for w in np.linspace(0,.7+.5*r.random(),12)],.0026,.0013,'gorge',.002,-1)
    K.grain(.0018,(70,70,70)); v,f=K.tirer(17000); C,_=peindre(K,v,['platre','gorge','chair'],.003,0,{'platre':([.50,.465,.41],.16),'gorge':([.07,.018,.015],.8),'chair':([.24,.07,.05],.8)}); C[:,:3]*=(.5+.85*bruit(v,(26,12,26)))[:,None]; C=saigner(C,v,[p for p,ra in yeux[:3]]+[L[4]],.022,.85,.10); mettre(v,f,C,'tete')
    Q=[]
    for p,ra in yeux: oeil(Q,p-(p-h)/np.linalg.norm(p-h)*ra*.25,(p-h),ra,r,A(.1*r.normal(),.1*r.normal(),.9),True,(.20,.06,.045,.9))
    for i in range(9): # des dents d'homme, de part et d'autre
        p=L[i]; n=(p-h)/np.linalg.norm(p-h)
        for s_ in (-1,1): D=trimesh.creation.icosphere(1,1.); Q.append((np.array(D.vertices)*A(.0075,.0046,.0044)+p+A(s_*.0092,0,0)-n*.006,np.array(D.faces,np.int32),A(.48,.38,.22,.75)*(.7+.4*r.random())))
    for v,f,c in Q: mettre(v,f,np.broadcast_to(c,(len(v),4)),'tete')
    # les cheveux : deux pans tirés, qui peuvent s'ouvrir ; et le chignon, une craie plantée dedans
    for s_,o in ((-1,'vd'),(1,'vg')):
        for couche,(nb,ra0) in enumerate(((58,.0098),(44,.0075))):
            for q in range(nb):
                t=q/(nb-1); a=s_*(-.06+1.95*t); l=[]  # de la raie vers l'oreille ; chaque mèche remonte au chignon
                for w in np.linspace(0,1,12):
                    th=2.46-2.34*w; rr=A(.110,.154,.122)+.004*couche+.0022*r.normal(); rr=rr+.004*np.sin(w*9+q); sw=a*np.sin(th)**.25+.02*r.normal(); d_=A(np.sin(sw)*np.sin(th),np.cos(th),np.cos(sw)*np.sin(th)); l.append(h+d_*rr)
                l.append(h+A(0,.175,-.03)); v,f=tube(l,np.interp(np.linspace(0,1,13),[0,.12,.8,1],[.0015,ra0,ra0,.005]),5,.7); g=.5+.8*r.random(); mettre(v,f,np.broadcast_to(A(.020*g,.017*g,.015*g,.62),(len(v),4)),o)
    for q in range(46): # le reste du crâne : là où devrait être un visage, encore des cheveux
        a=3.14+(q/45-.5)*2.5; l=[h+A(np.sin(a)*np.sin(th),np.cos(th),np.cos(a)*np.sin(th))*A(.108,.152,.120) for th in np.linspace(2.5,.10,12)]; v,f=tube(l,.0115,5,.7); g=.5+.8*r.random(); mettre(v,f,np.broadcast_to(A(.020*g,.017*g,.015*g,.62),(len(v),4)),'tete')
    B=h+A(0,.190,-.03)
    for q in range(40): e=r.normal(size=3); e/=np.linalg.norm(e); u=np.cross(e,r.normal(size=3)); u/=np.linalg.norm(u); R_=.062+.010*r.random(); v,f=tube([B+(e*np.cos(w)+u*np.sin(w))*R_*A(1.1,.85,1.1) for w in np.linspace(0,4.4,20)],.0095,5,.7); g=.5+.8*r.random(); mettre(v,f,np.broadcast_to(A(.020*g,.017*g,.015*g,.62),(len(v),4)),'tete')
    s=trimesh.creation.icosphere(2,1.); mettre(np.array(s.vertices)*A(.062,.050,.062)+B,np.array(s.faces,np.int32),A(.008,.007,.007,.4),'tete')
    v,f=tube([B+A(-.13,.05,.03),B+A(.13,-.03,.01)],.0085,7); mettre(v,f,A(.62,.60,.55,.05),'tete')
    # les bras : trop longs d'un avant-bras. La manche s'arrête, la pierre continue
    for c,S,E,W in (('R',J['ed'],J['cd'],J['md']),('L',J['eg'],J['cg'],J['mg'])):
        d='d' if c=='R' else 'g'; s_=-1 if c=='R' else 1
        v,f,t=bras(E,W,A(0,0,1.),c,.80,1.55,5200); ok=(t[f]>.20).all(1); f=f[ok]; u_=np.unique(f); m_=-np.ones(len(v),int); m_[u_]=np.arange(len(u_)); v,t,f=v[u_],t[u_],m_[f].astype(np.int32); C=chair(v,(.46,.43,.38),.12,.5); m=liss(.95,1.25,t)*.75; C[:,:3]=C[:,:3]*(1-m[:,None])+A(.62,.60,.56)*m[:,None]; mettre(v,f,C,np.where(t>.99,ID.index('m'+d),ID.index('c'+d)))
        def manche(u,v,S=S,E=E): e=(E-S)/np.linalg.norm(E-S); x_=np.cross(e,A(0,0,1)); x_/=np.linalg.norm(x_); y_=np.cross(e,x_); an=(u-.5)*6.283; q=v*1.34; ra=np.interp(q,[0,.14,.6,1.0,1.34],[.010,.074,.052,.050,.062])+.005*np.sin(an*8+q*4); return S+A(-s_*.045,.03,0)*np.maximum(0,1-q*5)[:,None]+e*np.linalg.norm(E-S)*q[:,None]+x_*(np.cos(an)*ra)[:,None]+y_*(np.sin(an)*ra)[:,None]
        v,f=nappe(manche,30,30); q=((v-S)@(E-S))/((E-S)@(E-S)); mettre(v,f,etoffe(v),np.where(q>1.,ID.index('c'+d),ID.index('e'+d)))
    V,F,C=joindre(*P); return V,F,C,np.concatenate(O)
if __name__=='__main__':
    V,F,C,o=faire(); ecrire('/home/claude/sculpt2/maitresse.bin',V,F,C,o); voir(V,F,C,[(.3,1.5,6.2,30),(.0,2.5,1.5,24),(2.9,2.3,2.4,26),(.7,2.2,2.2,30)],'/home/claude/sculpt2/maitresse.jpg',480,640)
