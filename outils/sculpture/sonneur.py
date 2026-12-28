"""Le Sonneur : la cloche a pris la place de sa tête. Il a arraché le battant, et il s'en sert."""
from tete import *
from voir import voir
r=np.random.default_rng(33); MAT['fer']=([.040,.030,.026],.45); MAT['platre']=([.50,.475,.43],.12); MAT['cheveu']=([.012,.009,.009],.8)
def segment(p,a,b): v=b-a; return (p-a)@v/(v@v)
def allonger(V,B,o,bras,avant,main):
    """Un bras plus long : la peau suit."""
    S,E,W=B[f'upperarm01_{o}'],B[f'lowerarm01_{o}'],B[f'wrist_{o}']; s=1 if o=='L' else -1; m=liss(.115,.075,np.minimum(np.linalg.norm(V-S-np.clip(segment(V,S,E),0,1)[:,None]*(E-S),axis=1),np.where(V[:,1]<S[1]-.16,9,9)))
    dist=lambda a,b:np.linalg.norm(V-a-np.clip(segment(V,a,b),0,1.0)[:,None]*(b-a),axis=1)
    au=W+(W-E)*.75; pres=np.minimum(np.minimum(dist(S,E),dist(E,W)),dist(W,au)*.75); m=liss(.16,.12,pres)*(V[:,0]*s>.155)
    D=np.clip(segment(V,S,E),0,1)[:,None]*(E-S)*bras+np.clip(segment(V,E,W),0,1)[:,None]*(W-E)*avant+(V-W)*(main*liss(.85,1.05,segment(V,E,W))*(segment(V,S,E)>.6))[:,None]
    nB=dict(B); nB[f'lowerarm01_{o}']=E+(E-S)*bras; nB[f'wrist_{o}']=W+(E-S)*bras+(W-E)*avant; f=B[f'finger3-1_{o}']; nB[f'poing_{o}']=f+(E-S)*bras+(W-E)*avant+(f-W)*main; return V+D*m[:,None],nB
def chaine(P,pts,gros=.031,fin=.0072,c=(.075,.045,.032,.4)):
    pts=np.array(pts,float); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; n=max(1,int(l[-1]/(gros*1.55))); q=np.stack([np.interp(np.linspace(0,l[-1],n+1),l,pts[:,k]) for k in range(3)],1)
    for j in range(n+1):
        e=q[min(j+1,n)]-q[max(j-1,0)]; e/=np.linalg.norm(e)+1e-9; w=np.cross(e,(0,.1,1) if j%2 else (1,.2,.05)); w/=np.linalg.norm(w); t=np.linspace(0,6.283,11); v_,f_=tube([q[j]+e*np.sin(a)*gros+w*np.cos(a)*gros*.58 for a in t],fin,5); P.append((v_,f_,np.array(c)))
def statue(P,h,R,k,graine,casse,chair=True):
    """Une tête de statue, brisée ; dedans, il reste quelqu'un."""
    q=np.random.default_rng(graine); K=Terre(h-.26*k,h+.26*k,.0036); tete(K,R=R,c=(0,1.745,.06),o=h,ouvre=.02,k=k,cou=1.625,creux=.5,dents=False,yeux=False,mat='platre',rng=q)
    for a,y,z,ra in casse: # les éclats partis
        c_=h+R@(A(a,y,z)*k); [K.boule(c_+q.normal(size=3)*.022*k,np.array([1,.8,1])*ra*k*(.6+.5*q.random()),'chair',.004,-1,rot(q.normal(size=3),q.random()*3)) for _ in range(5)]
    for _ in range(7): # les fissures
        e=q.normal(size=3); e/=np.linalg.norm(e); u=np.cross(e,q.normal(size=3)); u/=np.linalg.norm(u); w0=q.random()*6; l=[]
        for w in np.linspace(0,1.3,12): d_=(e*np.cos(w)+u*np.sin(w)); l.append(K.vers(h,d_,.001,.25*k)+q.normal(size=3)*.0035)
        K.fil(l,.0030,.0016,'gorge',.002,-1)
    K.grain(.0025,(50,50,50)); V,F=K.tirer(12000,80); no=['platre','chair','gorge']; C,_=peindre(K,V,no,.003,0,{'chair':([.13,.014,.012],.9) if chair else ([.20,.18,.16],.1)}); b=bruit(V,(16,7,16)); C[:,:3]*=(.42+1.0*b)[:,None]; C=saigner(C,V,[h+R@(A(a,y,z)*k) for a,y,z,_ in casse[:1]],.06*k,.95,.3) if chair else C; C=saigner(C,V,[h+R@(A(0,-.115,.02)*k)],.055*k,1,.1); P.append((V,F,C))
def faire():
    P=[]; pale={'peau':([.19,.165,.13],.28)}
    doigts=[[f'finger{a}-{b}_R',Z,.95] for a in (2,3,4,5) for b in (1,2,3)]+[['finger1-2_R',Z,.3],['finger1-3_R',Z,.3]]+[[f'finger{a}-{b}_L',Z,-.22] for a in (2,3,4,5) for b in (1,2,3)]
    pose=[g('upperarm01',Z,-.62),d('upperarm01',Z,.52),['spine05',X,.10],['spine03',X,.22],['spine01',X,.18],g('upperarm01',X,-.42),g('lowerarm01',X,-.25),d('upperarm01',X,.05),d('lowerarm01',X,-.12),*doigts,g('upperleg01',X,-.50),g('lowerleg01',X,.62),g('foot',X,-.12),d('upperleg01',X,.16),d('lowerleg01',X,.36),d('foot',X,-.3),g('upperleg01',Z,.14),d('upperleg01',Z,-.12)]
    V,F,B=humain(pose,'son2'); V,B=allonger(V,B,'L',.10,.30,.30); V,B=allonger(V,B,'R',.10,.18,.30); E=A(1.50,1.50,1.42); W=V*E; B={k:v*E for k,v in B.items()}; N=B['neck01']
    T=Terre((-1.0,W[:,1].min()-.03,-.80),(1.0,2.62,1.05),.0076); ax=(B['spine01']-B['spine03']); ax/=np.linalg.norm(ax); av0=np.cross(A(1,0,0),ax); T.corps(W,F,'peau',.012,coupes=[(N+ax*.005-av0*.03,-ax-av0*.5),(N-ax*.012+av0*.07,-ax-av0*1.3)])
    # maigre : côtes, échine, omoplates, ventre creux
    b0,b1=B['spine05'],B['spine01']
    axe=lambda t:b0+(b1-b0)*t; av=np.cross(A(1,0,0),ax)
    for i_ in range(10):
        t=1.02-i_*.085
        for s in (-1,1):
            l=[T.sur(axe(t-.10*np.cos(a)),A(np.sin(a)*s,0,0)+av*np.cos(a),.004,.34) for a in np.linspace(.25,2.8,13)]; l=[q for q in l if abs(q[0])<.262]; T.fil(l,.0105,.0105,'peau',.015)
    T.boule(T.sur(axe(.12),av)+av*.02,(.13,.13,.07),'peau',.07,-1)
    for i_ in range(15): q=T.sur(axe(-.1+i_*.082),-av,.0,.34); T.boule(q,(.017,.020,.022),'peau',.02)
    # le cou : tranché, mal
    T.os(N-ax*.02,N+ax*.035,.075,.066,'peau',.03); T.boule(N+ax*.065,(.058,.030,.058),'chair',.012,-1); T.fil([N-ax*.02-av*.02,N+ax*.10-av*.03,N+ax*.15-av*.02],.021,.017,'os',.006); T.boule(N+ax*.10-av*.028,(.030,.013,.026),'os',.004); T.boule(N+ax*.145-av*.022,(.028,.012,.025),'os',.004)
    T.fil([N-ax*.01+av*.028,N+ax*.055+av*.034],.020,.018,'tendon',.006); T.os(N+ax*.02+av*.031,N+ax*.10+av*.037,.0125,.0125,'gorge',.003,-1)
    for j in range(26): a=j/26*6.283+r.random()*.2; o=A(1,0,0)*np.cos(a)+av*np.sin(a); q=N+ax*.03+o*.062; L=.02+.05*r.random(); T.fil([q-ax*.02,q+ax*L*.6+o*.010*r.normal(),q+ax*L-o*.02*r.random()],.0085,.0035,'chair' if j%2 else 'peau',.008)
    # la poutre, sur le dos, tenue par deux crochets passés dans la chair
    y,z=B['upperarm01_L'][1]+.02,-.235; J=A(0,y,z); ac=[A(s*.235,y+.045,.05) for s in (-1,1)]; ac=[T.vers(A(q[0],y-.12,.06),(0,1,0),.0,.4) for q in ac]
    T.grain(.010,(20,12,20)); T.grain(.006,(60,24,60)); V,F=T.tirer(42000); C,_=peindre(T,V,['peau','chair','gorge','os','tendon'],.006,1.15,pale); C[:,:3]*=((.45+.9*bruit(V,(30,14,30)))*(1-.62*liss(.50,.72,bruit(V+9,(7,4,7))*.6+bruit(V,26)*.4)))[:,None]; les=liss(.70,.77,bruit(V+90,44)); C[:,:3]=C[:,:3]*(1-.7*les[:,None])+A(.09,.016,.012)*.7*les[:,None]; C[:,3]=.15+.6*liss(.45,.65,bruit(V,12)); C=saigner(C,V,[N+ax*.04],.24,1,.7); C=saigner(C,V,[N+av*.16-ax*.12],.20,.95,1.5); C=saigner(C,V,[N-av*.12-ax*.05],.18,.9,.9); C=saigner(C,V,ac,.09,1,.5); C=saigner(C,V,[B['poing_R']],.22,.9,.2); C=saigner(C,V,[B['poing_L']],.12,.6,.1); P.append((V,F,C))
    L=1.42; D=Terre((-L-.08,y-.20,z-.17),(L+.08,y+.20,z+.17),.0066); q=[A(x,y+.018*np.sin(x*3)-.035*x*x,z) for x in np.linspace(-L,L,20)]; D.fil(q,.074,.064,'bois',.03); D.grain(.024,(3,30,30)); D.grain(.008,(9,90,90))
    for s in (-1,1): D.os(A(s*(L-.03),y-.07,z),A(s*(L+.06),y-.07,z),.055,.03,'bois',.02,-1)
    V,F=D.tirer(10000); b=bruit(V,(3,60,60)); C=np.zeros((len(V),4)); C[:,:3]=A(.085,.055,.034)*(.35+1.2*b)[:,None]; C[:,3]=.05
    yp=lambda x:y+.018*np.sin(x*3)-.035*x*x
    # les têtes, pendues comme des trophées
    TT=[(-1.30,.36,1.25,3,[(.05,.05,.07,.055)],True),(-.99,.70,1.12,8,[(-.045,.03,.10,.05),(.0,.10,0,.05)],True),(-.72,.33,1.02,5,[(0,-.06,.10,.045)],False),(.74,.42,1.10,12,[(-.05,.06,.08,.06)],True),(1.02,.80,1.28,15,[(.04,.0,.11,.055),(.05,.08,.03,.05)],True),(1.33,.40,1.08,18,[(.06,.02,.05,.05)],False)]
    C=saigner(C,V,[A(x,yp(x),z) for x,*_ in TT],.07,.9,.15); P.append((V,F,C)); q2=np.random.default_rng(4)
    for x,l,k,gr,ca,ch in TT:
        h=A(x,yp(x)-l,z+.02); R=rot(Y,q2.normal()*.5)@rot(X,-.10+.35*q2.normal()*.6)@rot(Z,.28*q2.normal()); statue(P,h,R,k,gr,ca,ch); haut=h+R@(A(0,.115,.0)*k)
        w=np.linspace(0,6.283,20); v_,f_=tube([A(x+.012*np.sin(a*2),yp(x)+np.cos(a)*.082,z+np.sin(a)*.084) for a in w],.011,6); P.append((v_,f_,np.array([.06,.045,.03,.2]))); chaine(P,[A(x,yp(x)-.075,z),haut-A(0,.01,0)],.024,.0058)
        v_,f_=tube([haut+A(0,.03,0),haut+A(.004,-.03,0),haut-A(0,.09,0)],[.012,.012,.012],7); P.append((v_,f_,np.array([.06,.036,.026,.4])))
    for s,q in zip((-1,1),ac): # les crochets
        w=np.linspace(-.35,3.7,18); c_=(q+A(q[0],y,z))/2+A(0,.03,0); ra=np.hypot(q[2]-z,.02)/2+.03; v_,f_=tube([A(q[0]+.01*np.sin(a),y+.05+np.sin(a)*ra*.72,(q[2]+z)/2+.0-np.cos(a)*ra) for a in w],np.r_[np.full(13,.0165),np.linspace(.0165,.003,5)],8); P.append((v_,f_,np.array([.085,.050,.035,.45])))
    for s in (-1,1): # deux chaînes en croix sur la poitrine
        pts=[]
        for t in np.linspace(0,1,22):
            o=A(s*(.27-.50*t),y+.03-.50*t,.10-.12*t); pts.append(T.vers(o,(0,.02,1),-.012,.42))
        chaine(P,[ac[(s+1)//2]+A(0,.02,-.02),*pts],.027,.0068)
    for s in (-1,1):
        ce=[A(s*(.40+.36*t),yp(.6)+.100*np.cos(t*47),z+.102*np.sin(t*47)) for t in np.linspace(0,1,120)]; v_,f_=tube(ce,.0045,4); P.append((v_,f_,np.array([.085,.045,.030,.25])))
        for j in range(2,118,4): u=r.normal(size=3); u/=np.linalg.norm(u); v_,f_=tube([ce[j]-u*.021,ce[j],ce[j]+u*.021],[.0008,.0036,.0008],4); P.append((v_,f_,np.array([.10,.055,.035,.3])))
        # la cloche, fendue, verte
    G=N+A(.0,.80,.045); prof=np.array([(0,.0),(.10,.004),(.155,.02),(.185,.055),(.200,.12),(.212,.22),(.232,.34),(.262,.46),(.305,.57),(.352,.655),(.388,.70),(.392,.715),(.378,.722),(.352,.700),(.300,.610),(.250,.48),(.218,.34),(.196,.20),(.180,.10),(.140,.05),(0,.035)]); k=1.30; na=200
    s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))]; u=np.linspace(0,s_[-1],90); R_=np.interp(u,s_,prof[:,0])*k; Y_=-np.interp(u,s_,prof[:,1])*k; an=.55+np.arange(na)*2*np.pi/na; UU,AA=np.meshgrid(np.arange(90),an,indexing='ij'); pas=2*np.pi/na; de=(AA-.55+np.pi)%(2*np.pi)-np.pi; yy0=Y_[UU]/k*1.0; larg_=.006+.030*liss(-.30,-.40,yy0)+.16*np.maximum(0,-yy0-.38)**1.2; ad=np.abs(de); nd=np.where(ad<pas*.5,0,larg_+(ad-pas)*(.7-larg_)/(.7-pas)); nd=np.where(ad<.7,nd,ad)*np.sign(de); AA=.55+nd+np.exp(-(de/.45)**2)*(.10*np.sin(yy0*19)+.05*np.sin(yy0*47)+.022*np.sin(yy0*120)); rr=R_[UU]; yy=Y_[UU]; dehors=UU<44
    for h0,am in ((-.135,.010),(-.155,.006),(-.50,.010),(-.525,.007),(-.655,.010)): rr=rr+dehors*am*np.exp(-((yy-h0*k)/.006)**2)
    pv=np.stack([rr*np.sin(AA),yy,rr*np.cos(AA)],2).reshape(-1,3); cab=(bruit(pv,(9,9,9))-.5)*.016+(bruit(pv,40)-.5)*.005; pv=pv*(1+cab[:,None]*A(1,0,1)*2); f_=[]
    fente=lambda a,y_:abs(np.angle(np.exp(1j*(a-.55-.10*np.sin(y_*19)-.05*np.sin(y_*47)))))<(.034+.13*max(0,-y_-.38)**1.2)
    for a_ in range(89):
        for b_ in range(na):
            if Y_[a_]<-.30*k and b_ in (0,na-1): continue
            q=a_*na+b_; q2=a_*na+(b_+1)%na; f_+=[(q,q+na,q2),(q2,q+na,q2+na)]
    f_=np.array(f_,np.int32); Rb=rot(X,.13)@rot(Z,.10); vb=pv@Rb.T+G; pat=bruit(pv,(6,3,6))*.55+bruit(pv,(26,9,26))*.45; col=np.zeros((len(pv),4)); co=liss(.42,.62,pat); col[:,:3]=A(.088,.055,.027)*(1-co[:,None])+A(.040,.078,.066)*co[:,None]; col[:,:3]*=(.35+1.1*bruit(pv,60))[:,None]; col[:,3]=.45*(1-co); ded=(~dehors).reshape(-1); col[ded,:3]*=.45; col=saigner(col,vb,[G+Rb@A(.22,-.40,.36),G+Rb@A(-.12,-.91,.46),G+Rb@A(.1,-.91,.46),G+Rb@A(.40,-.90,.2)],.13,.95,.6); P.append((vb,f_,col))
    v_,f2=tube([G+A(np.sin(w)*.055,.045-.055*np.cos(w)*-1-.045,np.cos(w*1)*.0)+A(0,.03,0) for w in np.linspace(-1.9,1.9,16)],.019,8); P.append((v_,f2,np.array([.11,.075,.035,.4])))
    # ce qui pend sous la cloche : des cheveux, des lambeaux
    for j in range(90):
        a=r.random()*6.283; R_=.34+.10*r.random(); q=G+Rb@A(np.sin(a)*R_,-.80,np.cos(a)*R_); L_=.16+.34*r.random()**1.6; e=A(np.sin(a),0,np.cos(a)); v_,f2=tube([q,q-A(0,L_*.4,0)+e*.012,q-A(.02*r.normal(),L_*.75,0)+e*.02,q-A(.03*r.normal(),L_,0)+e*.018],[.006,.005,.0035,.001],3); P.append((v_,f2,np.array([.014,.010,.009,.75]) if j%6 else np.array([.10,.014,.012,.95])))
    # le battant arraché : une masse, avec ce qui est resté dessus
    f_o=B['poing_R']+A(.035,-.045,-.005); m=A(-.98,.235,-1.52); e=(m-f_o)/np.linalg.norm(m-f_o); av_=f_o-e*.30; ln=np.linalg.norm(m-f_o)
    K=Terre(np.minimum(m-.42,m-e*.95-.12),np.maximum(m+.42,m-e*.95+.12),.0072); q3=np.random.default_rng(9)
    K.os(m-e*.92,m,.034,.050,'fer',.02); K.boule(m,(.205,.19,.205),'fer',.05); K.boule(m+e*.17,(.10,.09,.10),'fer',.06); K.boule(m-e*.20,(.095,.085,.095),'fer',.05)
    for j in range(46): # la chair prise dans le fer
        d_=q3.normal(size=3); d_/=np.linalg.norm(d_); p=K.vers(m,d_,.0,.5); K.boule(p,(.028+.050*q3.random())*A(1,.55,1),'chair' if j%4 else 'peau',.022)
    for j in range(16): t=q3.random()*.62; d_=np.cross(e,q3.normal(size=3)); d_/=np.linalg.norm(d_); K.boule(m-e*(.2+t)+d_*.038,(.020+.02*q3.random()),'chair',.02)
    for j in range(13): # des côtes, des dents, des clous : tout ce qui déchire
        d_=q3.normal(size=3); d_[1]=abs(d_[1])*1.0+.1; d_/=np.linalg.norm(d_); p=K.vers(m,d_,.04,.5); u=np.cross(d_,q3.normal(size=3)); u/=np.linalg.norm(u); l_=.13+.13*q3.random(); K.fil([p,p+d_*l_*.5+u*.03,p+d_*l_*.85+u*.09,p+d_*l_+u*.15],.019,.005,'os',.012)
    for j in range(3): # des mâchoires
        d_=[A(-.6,.7,.5),A(.5,.8,-.3),A(-.7,.2,-.7)][j]; d_/=np.linalg.norm(d_); p=K.vers(m,d_,.0,.5); u=np.cross(d_,(0,1,.3)); u/=np.linalg.norm(u); v=np.cross(d_,u); arc=[p+u*np.sin(w)*.065+v*(np.cos(w)*.085-.04)+d_*.012 for w in np.linspace(-1.9,1.9,17)]; K.fil(arc,.0165,.0165,'os',.010); [K.os(o,o+d_*.034,.0075,.0048,'dent',.002) for o in arc[2:-2]]
    for j in range(5): w=q3.random()*6; K.fil([m-e*(.15+.5*t)+rot(e,w+t*9)@(np.cross(e,(0,1,0))/np.linalg.norm(np.cross(e,(0,1,0))))*(.055+.10*max(0,.3-t)) for t in np.linspace(0,1,24)],.015,.010,'boyau' if j%2 else 'tendon',.010)
    K.grain(.012,(18,18,18)); K.grain(.006,(60,60,60)); V,F=K.tirer(30000,60); C,_=peindre(K,V,['fer','chair','peau','os','dent','tendon','boyau'],.006,1.5,pale); C[:,:3]*=((.22+.85*bruit(V,40))*(1-.6*liss(.48,.62,bruit(V+4,15))))[:,None]; C[:,3]*=.35+.65*liss(.4,.6,bruit(V+8,20)); C=saigner(C,V,[m+A(.05,.18,0),m+A(-.15,.05,.12)],.2,.7,.3); P.append((V,F,C))
    v_,f2=tube([av_+(m-e*.88-av_)*t for t in np.linspace(0,1,40)],.031+.004*np.sin(np.arange(40)*2.1),10); b=bruit(v_,30); col=np.zeros((len(v_),4)); col[:,:3]=A(.05,.035,.028)*(.4+1.3*b)[:,None]; col[:,3]=.4; col=saigner(col,v_,[f_o],.22,.9,.1); P.append((v_,f2,col))
    v_,f2=tube([av_-e*.06+rot(np.cross(e,(1,0,0)),a)@e*.062 for a in np.linspace(0,6.283,18)],.016,8); P.append((v_,f2,np.array([.05,.033,.026,.4])))
    ta=[f_o-e*.10+e*.22*t+rot(e,t*38)@(np.cross(e,(1,0,0))/np.linalg.norm(np.cross(e,(1,0,0))))*.037 for t in np.linspace(0,1,70)]; v_,f2=tube(ta,.009,5,.6); P.append((v_,f2,np.array([.075,.05,.035,.35])))
    for j in range(70): # des cheveux, collés à la masse
        d_=q3.normal(size=3); d_/=np.linalg.norm(d_); p=m+d_*.19; l_=.18+.35*q3.random(); q_=[p]; vv=d_*.03
        for k_ in range(7): vv=vv*.6+A(.008*q3.normal(),-l_*.10,.008*q3.normal()); n_=q_[-1]+vv; n_[1]=max(n_[1],.012); q_.append(n_ if n_[1]>.02 else n_+A(d_[0],0,d_[2])*.03)
        v_,f2=tube(q_,np.linspace(.0062,.001,8),3); P.append((v_,f2,np.array([.012,.009,.009,.8])))
    # un pagne de toile à sac
    hp=B['root']; an_=lambda u:(u-.5)*6.283
    def pagne(u,v): a=an_(u); R1=.268+.07*v+.02*v*np.sin(a*11)+.012*v*np.sin(a*19+1); return np.stack([np.sin(a)*R1,hp[1]+.02-v*(.60+.05*np.sin(a*3))+.015*np.sin(a*5),np.cos(a)*(R1*.92+.025*(np.cos(a)>0)*np.cos(a)**2)+hp[2]+.02+.05*v*np.cos(a)],1)
    n=lambda u,v:bruit(np.array([[u*26,v*2.5,4]]),1.)[0]*.6+bruit(np.array([[u*70,v*8,4]]),1.)[0]*.4
    v_,f_=nappe(pagne,240,60,lambda u,v:n(u,v)<1.05-.75*max(0,v-.3)/.7); b=bruit(v_,(40,8,40)); col=np.zeros((len(v_),4)); col[:,:3]=A(.095,.072,.048)*(.4+1.1*b)[:,None]; col[:,3]=.08; col=saigner(col,v_,[hp+A(.05,.0,.25)],.2,.9,.6); P.append((v_,f_,col))
    v_,f2=tube([hp+A(np.sin(w)*.262,.004+.01*np.sin(w*3),np.cos(w)*(.238+.03*(np.cos(w)>0)*np.cos(w)**2)+.02) for w in np.linspace(0,6.283,40)],.014,6); P.append((v_,f2,np.array([.10,.075,.045,.1])))
    return joindre(*P)
if __name__=='__main__':
    V,F,C=faire(); V[:,1]-=max(V[:,1].min(),-.02); ecrire('sonneur.bin',V,F,C); np.savez('/tmp/sonneur.npz',V=V,F=F,C=C); voir(V,F,C,[(.3,1.5,5.6,38),(.0,1.9,2.9,38),(-1.5,1.0,4.2,40),(2.8,1.5,5.6,38),(-2.0,.45,2.9,42,1.1)],'sonneur.jpg',600,680)
