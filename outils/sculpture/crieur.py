"""Le Crieur : il a crié si fort que sa poitrine s'est ouverte."""
from tete import *
from voir import voir
from sonneur import statue, chaine
r=np.random.default_rng(14); MAT['poumon']=([.26,.075,.07],.8); MAT['nerf']=([.36,.27,.17],.5)
def visage(P,o,R,k,ouvre,graine,pale,sang=True):
    K=Terre(o-.2*k,o+.2*k,.0030*max(.8,k)); tete(K,R=R,c=(0,1.735,.06),o=o,ouvre=ouvre,k=k,cou=1.60,creux=1.4,rng=np.random.default_rng(graine)); K.grain(.005,30); K.grain(.002,(90,90,90)); V,F=K.tirer(9000); C,_=peindre(K,V,['peau','chair','gorge','dent','gencive','oeil','pupille'],.0026,1.0,pale); C[:,:3]*=(.30+.75*liss(.35,.65,bruit(V,(20,20,20))*.6+bruit(V,55)*.4))[:,None]; C=saigner(C,V,[o+R@(A(0,.10,.05)*k),o+R@(A(0,-.045,.10)*k)],.055*k,.85,.35); P.append((V,F,C))
def faire():
    P=[]; pale={'peau':([.24,.205,.18],.28)}; T=Terre((-1.42,-.02,-.92),(1.42,3.18,1.20),.0084)
    dos=A(0,2.02,-.15); T.boule(dos,(.35,.64,.215),'peau',.05); T.boule(dos+A(0,.42,-.02),(.40,.20,.17),'peau',.12); T.boule((0,1.30,-.10),(.165,.125,.13),'peau',.06); T.os((0,1.62,-.16),(0,1.32,-.12),.075,.09,'peau',.06)
    T.boule((0,2.00,.10),(.285,.55,.235),'chair',.05,-1); T.boule((0,1.62,.13),(.20,.25,.20),'chair',.05,-1)
    # l'échine : dehors dans le dos, dedans dans le ventre
    for j in range(26):
        y=1.36+j*.054; z=np.interp(y,[1.3,1.6,2.1,2.7],[-.215,-.27,-.365,-.27]); T.boule((0,y,z),(.030,.024,.036),'peau',.03); T.os((0,y,z),(0,y-.022,z-.045),.013,.006,'peau',.016)
        z2=np.interp(y,[1.3,1.6,2.1,2.7],[-.03,-.095,-.13,-.08]); T.boule((0,y,z2),(.036,.021,.030),'os',.010); [T.os((0,y,z2),(s*.060,y+.006,z2-.008),.012,.008,'os',.008) for s in (-1,1)]
    # les côtes : elles se sont ouvertes comme des doigts
    for j in range(11):
        y=2.50-j*.088; g_=np.sin((j+.8)/11.6*np.pi)**.6
        for s in (-1,1):
            e=1+.10*r.normal(); o=.10+.10*r.random(); l=[A(s*.045,y,-.12),A(s*.20,y+.01,-.12),A(s*.325*g_+s*.03,y-.03,.02),A(s*(.36*g_+.02),y-.075,.20*e),A(s*(.30*g_+o*.3),y-.11,.36*e*g_+.05),A(s*(.17*g_+o),y-.12+.03*r.normal(),(.50*e)*g_+.05)]
            t=np.linspace(0,1,16); q=np.array(l); from_=np.linspace(0,1,6); q=np.stack([np.interp(t,from_,q[:,k]) for k in range(3)],1); q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4; q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
            T.fil(q[:7],.025,.021,'chair',.02); T.fil(q[4:],.0195,.0075,'os',.008)
            if j<10 and r.random()<.8: # la peau qui reste entre deux côtes
                k=int(7+3*r.random()); a_,b_=q[k],q[k]+A(s*-.01,-.085,-.01); T.fil([a_,(a_+b_)/2+A(-s*.012,0,-.012),b_],.0085,.006,'chair',.012); a_=q[k-2]; T.fil([a_,a_+A(-s*.02,-.10-.16*r.random(),.02*r.normal())],.009,.003,'peau',.012)
    # dedans
    T.fil([(0,2.72,-.02),(0,2.5,.03),(.0,2.36,.03)],.030,.028,'nerf',.012); q9=np.random.default_rng(6)
    for j in range(46): # des tendons tendus d'un bord à l'autre
        a=q9.random()*6.283; b_=a+1.6+q9.random()*2.6; y0=2.0+.45*q9.normal()*.7; p=A(.27*np.sin(a),y0,-.02+.10*q9.random()); q=A(.27*np.sin(b_),y0+.28*q9.normal(),-.02+.10*q9.random()); T.fil([p,(p+q)/2+A(0,-.05,.02+.03*q9.normal()),q],.0075,.0045,'nerf' if j%3 else 'chair',.012)
    for j in range(60): d_=q9.normal(size=3); d_[2]=-abs(d_[2]); d_/=np.linalg.norm(d_); T.boule(A(0,2.0,.0)+d_*A(.27,.52,.12),.022+.032*q9.random(),'chair' if j%3 else 'poumon',.02)
    # le ventre s'est vidé
    for n_,(x,ph,L) in enumerate(((.02,0,1.12),(-.10,2.0,.80),(.11,4.1,.58),(-.02,1.1,1.0))):
        t=np.linspace(0,1,40); q=np.stack([x+.085*np.sin(t*15+ph)*(1-.35*t)+.04*np.sin(t*4+ph),1.62-L*t+.045*np.cos(t*15+ph),.13+.055*np.cos(t*9+ph)+.10*np.sin(t*2.6)],1); T.fil(q,.031,.023,'boyau',.010)
    for j in range(22): a=r.random()*3.4-1.7; q=A(.24*np.sin(a),1.48+.1*r.random(),.02+.16*np.cos(a)); L=.10+.42*r.random()**2; T.fil([q,q+A(.015*r.normal(),-L*.5,.01),q+A(.03*r.normal(),-L,.02*r.normal())],.012,.0035,'peau' if j%2 else 'chair',.014)
    # quatre échasses
    mains=[]
    for s,q in ((1,'L'),(-1,'R')):
        S=A(s*.36,2.47,-.12); E=A(s*.92,2.40+.05*s,-.60); W=A(s*(1.08+.03*s),.215,.52-.14*s); mains.append(W); d_=E-S; T.boule(S,(.095,.095,.095),'peau',.07); T.os(S,S+d_*.5,.078,.062,'peau',.05); T.os(S+d_*.45,E,.060,.045,'peau',.03); T.boule(E,.058,'peau',.03); T.os(E,E+A(s*.02,.05,-.04),.03,.016,'peau',.02)
        V,F,co=avant_bras(E,W,A(0,0,-1),q,1.16,1.95); T.corps(V,F,'peau',.03,**co)
        for k in range(5): w=r.random()*6.28; o=A(np.cos(w),.0,np.sin(w))*.048; T.fil([S+d_*t+o*(1.25-.3*t) for t in np.linspace(.2,.95,7)],.007,.005,'peau',.016); T.fil([E+(W-E)*t+o*(.95-.25*t) for t in np.linspace(.03,.85,12)],.0065,.004,'peau',.016)
        H=A(s*.105,1.27,-.08); G=A(s*.235,.735,.235); C_=A(s*.20,.118,-.10-.10*s); T.os(H,G,.056,.034,'peau',.04); T.boule(G,.041,'peau',.03); V,F,co=jambe(G,C_,A(s*.22,-.30,1),q,.66,1.05); T.corps(V,F,'peau',.03,**co)
    # des mains, du dedans, qui écartent les côtes
    MI=[(A(.05,2.30,-.02),A(.225,2.27,.27),A(-.3,0,1)),(A(-.05,2.22,-.02),A(-.24,2.14,.27),A(.3,0,1)),(A(.06,1.80,-.02),A(.215,1.90,.28),A(-.3,.2,1)),(A(-.06,1.74,-.02),A(-.20,1.70,.27),A(.3,.2,1)),(A(.0,1.60,.0),A(.05,1.52,.36),A(0,1,.2))]; PO=[]
    for j,(E,W,pa) in enumerate(MI): V,F,co=avant_bras(E,W,pa,'R' if j%2 else 'L',.62,.78); T.corps(V,F,'peau',.006,**co); PO.append(W)
    # un cou trop long, qui retombe
    cou=[A(0,2.58,-.13),A(.01,2.78,-.08),A(.04,2.93,.06),A(.09,2.94,.24),A(.14,2.82,.36)]; t=np.linspace(0,1,14); q=np.stack([np.interp(t,np.linspace(0,1,5),np.array(cou)[:,k]) for k in range(3)],1); 
    for _ in range(3): q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    T.fil(q,.085,.052,'peau',.05)
    for j in range(13): d_=q[j+1]-q[j]; u=np.cross(d_,(1,0,0)); u/=np.linalg.norm(u); T.boule(q[j]-u*-.052*(1-.02*j),(.024,.022,.024),'peau',.02)
    for w in (-.8,-.3,.3,.8): T.fil([p+A(np.sin(w)*.062*(1-.35*k/13),-.045*(1-.3*k/13)*np.cos(w),.02) for k,p in enumerate(q)],.0125,.009,'tendon',.014)
    T.grain(.011,(14,9,14)); T.grain(.007,(46,20,46)); V,F=T.tirer(60000); no=['peau','chair','os','poumon','coeur','nerf','boyau','tendon']; C,W_=peindre(T,V,no,.007,1.35,pale); b=bruit(V,(30,30,30)); C[:,:3]*=(.6+.8*b)[:,None]
    C=saigner(C,V,[A(0,2.0,.12)],.30,.55,.5); C=saigner(C,V,[A(s*.3,y,.1) for s in (-1,1) for y in (2.4,2.1,1.8)],.13,.75,.5); C=saigner(C,V,[A(0,1.5,.1)],.26,.8,1.25); C=saigner(C,V,PO,.10,.8,.15); C=saigner(C,V,[A(w[0],.02,w[2]) for w in mains],.2,.7,.1); C[:,:3]*=(1-.55*liss(.50,.72,bruit(V+9,(7,4,7))*.6+bruit(V,26)*.4))[:,None]; P.append((V,F,C))
    # pas de tête. Le cou s'arrête, ouvert ; et devant, il tient un masque
    h=A(.150,2.70,.56); R=rot(Y,.10)@rot(Z,-.36)@rot(X,.16); k=1.62; bout=A(.150,2.74,.40)
    M=Terre(bout-A(.24,.30,.26),bout+A(.24,.26,.26),.0042); q5=np.random.default_rng(12)
    M.os(q[-1],bout,.060,.074,'chair',.02); M.boule(bout+A(0,.0,.03),(.082,.092,.075),'chair',.03); M.boule(bout+A(0,-.02,.105),(.050,.070,.055),'gorge',.012,-1); M.os(bout+A(0,-.02,.08),bout+A(0,.02,-.06),.040,.022,'gorge',.012,-1)
    for j in range(20): # une bouche au bout du cou, ronde, toutes dents dehors
        a=j/20*6.283+.1*q5.normal(); e=A(np.cos(a)*.056,np.sin(a)*.074-.02,.088); L_=.030+.030*q5.random(); M.os(bout+e,bout+e*A(.72,.72,1)+A(0,-.004,L_*.7),.0078,.0055,'dent',.003); M.os(bout+e*A(.72,.72,1)+A(0,-.004,L_*.7),bout+e*A(.42,.42,1)+A(0,-.006,L_),.0055,.0014,'dent',.002)
    for j in range(17): # des tendons tiennent le masque
        a=q5.random()*6.283; e=A(np.cos(a)*.070,np.sin(a)*.080,.02); z=h+R@(A(np.cos(a)*(.060+.012*q5.random()),np.sin(a)*(.085+.02*q5.random())+.01,.030)*k); M.fil([bout+e,(bout+e+z)/2+A(np.cos(a),np.sin(a),0)*.018*q5.normal(),z],.0075+.004*q5.random(),.0045,'tendon' if j%3 else 'nerf',.008)
    for j in range(16): a=q5.random()*6.283; e=bout+A(np.cos(a)*.07,-.03+np.sin(a)*.05,.03); L_=.06+.20*q5.random()**1.5; M.fil([e,e+A(.01*q5.normal(),-L_*.5,.01),e+A(.02*q5.normal(),-L_,.02*q5.normal())],.008,.002,'chair',.008)
    M.grain(.006,(34,34,34)); V,F=M.tirer(20000,80); C,_=peindre(M,V,['chair','gorge','dent','tendon','nerf'],.004,.6,pale); C[:,:3]*=(.45+.8*bruit(V,30))[:,None]; P.append((V,F,C))
    # le masque : une coquille, creuse, cassée
    K=Terre(h-.27*k,h+.27*k,.0040); tete(K,R=R,c=(0,1.745,.06),o=h,ouvre=.0,k=k,cou=1.62,creux=.5,dents=False,yeux=False,mat='platre'); r5=np.random.default_rng(31)
    for s_ in (-1,1): K.os(h+R@(A(s_*.036,.018,.13)*k),h+R@(A(s_*.034,.016,.02)*k),.0135*k,.012*k,'gorge',.004,-1) # on voit à travers les yeux
    K.os(h+R@(A(0,-.050,.13)*k),h+R@(A(0,-.050,.02)*k),.0100*k,.0100*k,'gorge',.006,-1)
    K.boule(h+R@(A(0,.005,-.010)*k),np.array([.066,.108,.094])*k,'gorge',.004,-1,np.array(R).T) # creux
    for j in range(26): a=j/26*6.283; e=A(np.cos(a)*.088,np.sin(a)*.125+.0,.0+.016*r5.normal()); K.boule(h+R@(e*k),np.array([.036,.036,.040])*k*(.8+.6*r5.random()),'gorge',.003,-1,rot(r5.normal(size=3),r5.random()*3)) # le bord, arraché
    K.boule(h+R@(A(0,.0,-.075)*k),np.array([.12,.17,.092])*k,'gorge',.004,-1,np.array(R).T)
    for a,y,z,ra in ((.050,.052,.085,.034),(-.052,-.070,.07,.032),(.02,-.112,.07,.030)): [K.boule(h+R@(A(a,y,z)*k)+r5.normal(size=3)*.02*k,np.array([1,.8,1])*ra*k*(.6+.5*r5.random()),'gorge',.003,-1,rot(r5.normal(size=3),r5.random()*3)) for _ in range(4)]
    for _ in range(8):
        e=r5.normal(size=3); e[2]=abs(e[2])+.4; e/=np.linalg.norm(e); u=np.cross(e,r5.normal(size=3)); u/=np.linalg.norm(u); l=[K.vers(h,R@(e*np.cos(w)+u*np.sin(w)),.001,.25*k)+r5.normal(size=3)*.0035 for w in np.linspace(0,1.1,11)]; K.fil(l,.0034,.0018,'gorge',.002,-1)
    K.grain(.0025,(50,50,50)); V,F=K.tirer(16000,3000); C,_=peindre(K,V,['platre','gorge','chair'],.003,0,{'gorge':([.16,.13,.11],.1)}); C[:,:3]*=(.45+.95*bruit(V,(16,7,16)))[:,None]; C=saigner(C,V,[h+R@(A(0,-.055,.10)*k)],.035*k,.95,.35); C=saigner(C,V,[h+R@(A(s_*.036,.012,.09)*k) for s_ in (-1,1)],.020*k,.95,.5); P.append((V,F,C))
    pb=A(0,2.03,.04); pa={'peau':([.37,.31,.285],.8)}
    visage(P,A(.015,2.20,.075),rot(X,.10)@rot(Z,.20),1.12,1.0,41,pa); visage(P,A(-.075,1.93,.095),rot(Y,-.35)@rot(Z,-.75),1.0,.85,42,pa); visage(P,A(.10,1.86,.07),rot(Y,.42)@rot(Z,2.5),.95,.9,43,pa); visage(P,A(.035,1.63,.09),rot(X,.35)@rot(Z,.4),.92,1.0,44,pa); visage(P,A(-.10,2.38,.02),rot(Y,-.4)@rot(Z,-.3)@rot(X,-.25),.85,.6,45,pa)
    return joindre(*P)
if __name__=='__main__':
    V,F,C=faire(); V[:,1]-=V[:,1].min(); ecrire('crieur.bin',V,F,C); np.savez('/tmp/crieur.npz',V=V,F=F,C=C); voir(V,F,C,[(.3,1.55,6.2,38),(.2,2.65,1.7,34,.1),(1.2,2.65,1.9,34,-.2),(1.1,1.6,5.8,38),(3.0,1.55,6.2,38)],'crieur.jpg',560,760)
