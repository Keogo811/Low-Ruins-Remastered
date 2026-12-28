import json
"""La Couseuse : elle a cousu ensemble ce qu'elle a trouvé. Trop de bras, trop de dents."""
from tete import *
from voir import voir
r=np.random.default_rng(21); MAT['fil']=([.012,.009,.008],.35); MAT['cicat']=([.15,.035,.03],.75); MAT['oeuf']=([.33,.27,.17],.95); MAT['croute']=([.07,.028,.016],.35); MAT['noir']=([.006,.005,.006],1.)
def faire():
    P=[]; c=A(0,1.02,0); T=Terre((-1.62,-.02,-1.5),(1.62,2.42,1.62),.0072); pale={'peau':([.155,.105,.078],.62)}
    # le corps : des torses fondus
    for q,s,R in ((c,(.33,.29,.36),None),(c+A(.12,.10,-.16),(.24,.22,.22),rot(Z,.5)),(c+A(-.16,-.04,-.10),(.22,.25,.26),rot(X,.4)),(c+A(0,-.16,.04),(.22,.18,.24),None)): T.boule(q,s,'peau',.10,1,R)
    ab=c+A(0,.16,-.52); T.boule(ab,(.36,.33,.44),'peau',.12); T.boule(ab+A(.10,.12,-.16),(.24,.22,.26),'peau',.08); T.boule(ab+A(-.13,.02,-.20),(.22,.24,.24),'peau',.08)
    # la gueule : ronde, sans lèvres
    m=c+A(0,-.02,.33); T.boule(m+A(0,0,-.05),(.235,.245,.10),'cicat',.05); T.boule(m+A(0,0,.05),(.165,.175,.16),'gorge',.03,-1); T.os(m,m+A(0,.02,-.30),.13,.06,'gorge',.03,-1)
    VIS=[(np.array(q,float),k,ou,ti) for q,k,ou,ti in (((.05,1.0,.62),1.3,.95,2.85),((.98,.05,.50),1.15,.75,.35),((-.98,.12,.42),1.15,.6,-.5),((.45,.35,-1.0),1.15,.9,.2),((-.62,-.05,-.9),1.1,.4,1.2))]; OV=[T.vers(c,q,.075*k) for q,k,_,_ in VIS]
    # les bras, plantés tout autour
    pieds=[]; n=9
    for j in range(n):
        a=-1.15+j*(2.3+3.14)/ (n-1)+.12*(r.random()-.5) if False else (j+.5)/n*6.283+.10*(r.random()-.5); av=A(np.sin(a),0,np.cos(a)); 
        if abs(np.sin(a))<.62 and np.cos(a)>0: a=.78 if a<3.14 else -.82; av=A(np.sin(a),0,np.cos(a))
        S=c+av*.27+A(0,.06*r.random(),0); E=c+av*(.72+.10*r.random())+A(0,.52+.20*r.random(),0); W=A(av[0]*(1.18+.16*r.random()),.185,av[2]*(1.18+.16*r.random())); pieds.append((a,S,E,W))
    leve=(0.55,c+A(.13,.23,.12),c+A(.30,.72,.22),c+A(.16,1.12,.52)); tend=(-.3,c+A(-.2,.12,.22),c+A(-.46,.40,.55),c+A(-.30,.12,.98))
    for a,S,E,W in pieds+[leve,tend]:
        d_=E-S; Lb=np.linalg.norm(d_); T.os(S-d_/Lb*.08,S+d_*.35,.058,.047,'peau',.045); T.os(S+d_*.3,E,.044,.034,'peau',.03); T.boule(E,(.046,.046,.046),'peau',.022); T.boule(E+A(0,.026,0),.027,'peau',.016)
        V,F,co=avant_bras(E,W,A(-np.sin(a),.25,-np.cos(a)) if W[1]<.3 else A(0,-.2,1),'R' if r.random()<.5 else 'L',.92,1.35); T.corps(V,F,'peau',.022,**co)
        q=S+d_*.42; f=d_/Lb; u=np.cross(f,(.2,.3,.9)); u/=np.linalg.norm(u); v=np.cross(f,u) # la couture qui tient chaque bras
        for k in range(11): w=k/11*6.283; o=q+(u*np.cos(w)+v*np.sin(w))*.0455; T.os(o-f*.017,o+f*.017,.0034,.0034,'fil',.002)
        T.fil([q+(u*np.cos(w)+v*np.sin(w))*.046 for w in np.linspace(0,6.283,18)],.0065,.0065,'cicat',.012)
        for k in range(4): w=r.random()*6.28; o=(u*np.cos(w)+v*np.sin(w)); T.fil([S+d_*t+o*.043*(1-.2*t) for t in np.linspace(.45,.95,6)],.0042,.003,'peau',.012) # les tendons
    # les coutures du corps
    def couture(pts):
        S=[T.vers(c,p-c,.002,.44) for p in pts]; T.fil(S,.011,.011,'cicat',.016); L=0; av=S[0]
        for a_,b_ in zip(S,S[1:]):
            L+=np.linalg.norm(b_-a_)
            if L>.036: L=0; t=(b_-a_)/np.linalg.norm(b_-a_); nn=(b_-c)/np.linalg.norm(b_-c); u=np.cross(t,nn); T.fil([b_-u*.026-nn*.004,b_-u*.010+nn*.006,b_+u*.010+nn*.006,b_+u*.026-nn*.004],.0036,.0036,'fil',.002)
    for q in range(5): e=r.normal(size=3); e/=np.linalg.norm(e); u=np.cross(e,(0,1,.1)); u/=np.linalg.norm(u); v=np.cross(e,u); h_=.08*r.normal(); couture([c+e*h_+(u*np.cos(w)+v*np.sin(w))*.3 for w in np.linspace(.2,.2+3.6+r.random()*2,64)])
    for j in range(26): # ce qui pend dessous
        a=r.random()*6.283; q=T.sur(c+A(0,-.1,0),(np.sin(a)*.6*r.random(),-1,np.cos(a)*.6*r.random()),.01); L=.08+.32*r.random()**2; T.fil([q,q+A(.01*r.normal(),-L*.5,.01*r.normal()),q+A(.02*r.normal(),-L,.02*r.normal())],.008,.004,'boyau' if j%3 else 'tendon',.012)
    for j in range(3): a=j*2.1+.4; T.fil([T.sur(c,(np.sin(a)*.5,-1,np.cos(a)*.5),.02)+A(np.sin(t*5+j)*.05,-.16*np.sin(t*np.pi)+.0*t,np.cos(t*4+j)*.05)+A(.16*(t-.5)*np.cos(a),0,-.16*(t-.5)*np.sin(a)) for t in np.linspace(0,1,14)],.021,.019,'boyau',.012)
    AV=[]
    for j in range(9): # des sacs, prêts à s'ouvrir
        e=r.normal(size=3); e[1]=abs(e[1])*.8+.1; e/=np.linalg.norm(e); o=ab if j<7 else c; b0=T.vers(o,e,.004,.62); u=np.cross(e,(.1,1,.2)); u/=np.linalg.norm(u); v=np.cross(e,u)
        for q in range(int(9+8*r.random())): w=r.random()*6.283; R_=.075*r.random()**.6; p=T.vers(o,(b0+u*np.cos(w)*R_+v*np.sin(w)*R_)-o,.006,.62); T.boule(p,.011+.012*r.random(),'oeuf',.004)
        T.boule(b0,(.05,.05,.05),'cicat',.05)
    for j in range(150): # plaies et croûtes
        e=r.normal(size=3); e/=np.linalg.norm(e); o=ab if j%2 else c; p=T.vers(o,e,.0,.62); T.boule(p,np.array([.010,.010,.010])*(.6+1.6*r.random()),'croute' if j%3 else 'cicat',.010,1 if j%4 else -1)
    T.grain(.012,(15,15,15)); T.grain(.004,(120,120,120)); T.grain(.006,(48,48,48)); V,F=T.tirer(46000); no=['peau','cicat','gorge','fil','boyau','tendon','oeuf','croute']; C,Wm=peindre(T,V,no,.006,1.9,pale); cr=liss(.52,.72,bruit(V,(9,9,9))*.6+bruit(V,33)*.4); C[:,:3]*=(1-.72*cr)[:,None]; pus=liss(.70,.80,bruit(V+50,21)); C[:,:3]=C[:,:3]*(1-.6*pus[:,None])+A(.21,.17,.07)*.6*pus[:,None]; les=liss(.66,.74,bruit(V+90,52)); C[:,:3]=C[:,:3]*(1-.75*les[:,None])+A(.10,.016,.012)*.75*les[:,None]; C[:,:3]*=(.55+.9*bruit(V,95))[:,None]; C[:,3]=.18+.75*liss(.45,.62,bruit(V,14)); C=saigner(C,V,[m],.25,.85,.30); C=saigner(C,V,[S for _,S,_,_ in pieds[::2]],.07,.8,.15)
    for a,S,E,W in pieds: C=saigner(C,V,[A(W[0],.0,W[2])],.24,.75,.1)
    P.append((V,F,C)); Vc,Fc,Pc=V,F,Wm[:,0]
    N_=normales(V,F); r2=np.random.default_rng(5)
    # des poils, raides, partout ; et parmi eux, des dents
    tri=V[F]; ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); ce=tri.mean(1); g_=np.linalg.norm((ce-c)*A(1,0,1),axis=1); gueule=np.linalg.norm(ce-m,axis=1)<.27; vis=np.min([np.linalg.norm(ce-o,axis=1) for o in OV],axis=0)<.13; main_=(g_>.95)&(ce[:,1]<.20); poids=ar*(np.where(g_>.42,1.7,1.0))*~gueule*~vis*~main_*(.25+1.5*bruit(ce+9,5))
    n=12000; k=r2.choice(len(F),n,p=poids/poids.sum()); w=r2.random((n,2)); w=np.where(w.sum(1,keepdims=True)>1,1-w,w); p=tri[k,0]+(tri[k,1]-tri[k,0])*w[:,:1]+(tri[k,2]-tri[k,0])*w[:,1:]; nn=N_[F[k]].mean(1); nn/=np.linalg.norm(nn,axis=1)[:,None]; dehors=(p-c)*A(1,-.2,1); dehors/=np.linalg.norm(dehors,axis=1)[:,None]
    bras_=g_[k]>.42; d_=nn+dehors*np.where(bras_,.9,.35)[:,None]+r2.normal(size=(n,3))*.22; d_/=np.linalg.norm(d_,axis=1)[:,None]; L_=np.where(bras_,.03+.085*r2.random(n)**1.5,.03+.10*r2.random(n)**1.8); co=np.cross(d_,r2.normal(size=(n,3))); co/=np.linalg.norm(co,axis=1)[:,None]; co2=np.cross(d_,co); ra=(.0010+.0011*r2.random(n))[:,None]; b_=p-nn*.004; mi_=p+d_*(L_*.55)[:,None]; bo=p+d_*L_[:,None]+A(0,-1,0)*(L_*.22)[:,None]
    Vh=np.stack([b_+co*ra,b_-co*ra*.5+co2*ra*.86,b_-co*ra*.5-co2*ra*.86,mi_+co*ra*.7,mi_-co*ra*.35+co2*ra*.6,mi_-co*ra*.35-co2*ra*.6,bo],1).reshape(-1,3); Fh=(np.arange(n)[:,None,None]*7+np.array([(0,1,3),(1,4,3),(1,2,4),(2,5,4),(2,0,5),(0,3,5),(3,4,6),(4,5,6),(5,3,6)])[None]).reshape(-1,3).astype(np.int32); Ch=np.repeat((.35+1.1*r2.random(n))[:,None]*A(.018,.011,.008)[None],7,0); P.append((Vh,Fh,np.c_[Ch,np.full(len(Ch),.75)]))
    # les dents : elles percent le long des bras, et par plaques sur le ventre
    DD=[]
    for a,S,E,W in pieds:
        d1=(W-E)/np.linalg.norm(W-E); d0=(E-S)/np.linalg.norm(E-S)
        for q_ in range(44):
            t=r2.random(); seg=r2.random()<.68; o=E+(W-E)*(.04+.74*t) if seg else S+(E-S)*(.45+.5*t); ax_=d1 if seg else d0; w=r2.normal(.0,.55)+(3.14 if q_%5 else 0); u=np.cross(ax_,(np.cos(a),0,-np.sin(a))); u/=np.linalg.norm(u); v=np.cross(ax_,u); DD.append((o,u*np.cos(w)+v*np.sin(w),.022+.038*r2.random()**1.5,.0065+.0035*r2.random()))
    for q_ in range(230):
        gp=q_//23; e=np.random.default_rng(gp+70).normal(size=3); e/=np.linalg.norm(e); e=e+r2.normal(size=3)*.17; DD.append((ab if gp%3 else c,e/np.linalg.norm(e),.018+.03*r2.random(),.007+.003*r2.random()))
    pts,brs=[],[]
    from scipy.spatial import cKDTree as KD
    arb=KD(V)
    for o,e,L,R_ in DD:
        t=np.linspace(0,.75,150); q_=o+e*t[:,None]; ds,ix=arb.query(q_); j=np.where((ds<.012)&(np.einsum('ij,ij->i',N_[ix],np.broadcast_to(e,(150,3)))>.3))[0]
        if not len(j): continue
        p0=V[ix[j[0]]]; n0=N_[ix[j[0]]]
        if np.linalg.norm(p0-m)<.27 or min(np.linalg.norm(p0-o_) for o_ in OV)<.12: continue
        x=n0+e*.4+r2.normal(size=3)*.25; x/=np.linalg.norm(x); v_,f_=tube([p0-n0*.008,p0+x*L*.45,p0+x*L*.85+A(0,-.1,0)*L,p0+x*L*1.05+A(0,-.22,0)*L],[R_,R_*.92,R_*.5,R_*.08],6,.75); k_=.45+.6*r2.random(); cc=np.zeros((len(v_),4)); cc[:,:3]=A(.40,.30,.16)*k_; cc[:6,:3]=A(.12,.02,.015); cc[:,3]=.6; P.append((v_,f_,cc))
    # des yeux partout : noirs d'araignée autour de la gueule, et des yeux humains qui ont poussé ailleurs
    def oeil(p,n,ra,humain):
        n=n/np.linalg.norm(n); c0=p-n*ra*.25; s_=trimesh.creation.icosphere(3 if ra>.024 else 2,ra); v_=np.array(s_.vertices); d_=v_@n/ra; f_=np.array(s_.faces,np.int32); C_=np.zeros((len(v_),4)); C_[:,3]=1.
        if humain:
            t_=np.cross(n,r2.normal(size=3)); t_/=np.linalg.norm(t_); g_=n+t_*.35*r2.random(); g_/=np.linalg.norm(g_); d_=v_@g_/ra; ve=bruit(v_/ra*1.0+r2.random()*50,5.); C_[:,:3]=A(.55,.47,.36)*(.7+.4*ve)[:,None]; ro=liss(.35,-.3,d_)*.8; C_[:,:3]=C_[:,:3]*(1-ro[:,None])+A(.30,.03,.02)*ro[:,None]; ir=d_>.80; C_[ir,:3]=[(.10,.085,.03),(.05,.07,.085),(.07,.035,.015)][int(r2.random()*3)]; C_[d_>.93,:3]=0
        else: C_[:,:3]=A(.004,.003,.004)
        P.append((v_+c0,f_,C_)); u=np.cross(n,(.2,1,.1)); u/=np.linalg.norm(u); w_=np.cross(n,u); v_,f_=tube([c0+n*ra*.42+(u*np.cos(a)+w_*np.sin(a)*(.72 if humain else 1))*ra*1.02 for a in np.linspace(0,6.283,15)],ra*.24,5); P.append((v_,f_,np.array([.13,.028,.022,.95])))
    pris=[]
    for x,y,ra in ((-.10,.40,.062),(.12,.42,.058),(-.27,.30,.046),(.30,.33,.048),(.01,.60,.040),(-.17,.62,.034),(.22,.64,.036),(-.40,.16,.036),(.44,.19,.034),(-.33,.52,.026),(.40,.55,.026),(.02,.34,.022),(-.47,-.02,.030),(.52,.02,.028),(-.05,.76,.024),(.12,.78,.020)): # au-dessus de la gueule, comme une araignée
        e=A(x,y+.12,.62); e/=np.linalg.norm(e); p0=T.vers(c,e,.004,.5); oeil(p0,p0-c,ra,False); pris.append((p0,ra))
    for q_ in range(1500): # sur le ventre, l'abdomen, les bras : par grappes
        gp=q_%19; rg=np.random.default_rng(300+gp); e=rg.normal(size=3); e[1]=abs(e[1]) if gp%3 else e[1]; e/=np.linalg.norm(e); e=e+r2.normal(size=3)*(.10+.12*rg.random()); e/=np.linalg.norm(e); o=ab if gp%4 else c; p0=T.vers(o,e,.003,.62); ra=.014+.034*r2.random()**1.8
        if np.linalg.norm(p0-m)<.34 or min(np.linalg.norm(p0-o_) for o_ in OV)<.15 or any(np.linalg.norm(p0-p_)<ra+r_+.006 for p_,r_ in pris): continue
        pris.append((p0,ra)); oeil(p0,p0-o,ra,r2.random()<.55)
        if len(pris)>130: break
    for a,S,E,W in pieds: # et un dans chaque coude
        p0=T.vers(E,(np.sin(a)*.6,.8,np.cos(a)*.6),.004,.2); oeil(p0,p0-E+A(np.sin(a),.3,np.cos(a))*.05,.036,True)
        for t_ in (.25,.42,.60): d_=(E-S); o_=S+d_*(.35+.6*t_); p0=T.vers(o_,(r2.normal()*.5+np.cos(a)*(1 if t_>.3 else -1),.7,-np.sin(a)*(1 if t_>.3 else -1)),.002,.12); oeil(p0,p0-o_,.014+.012*r2.random(),r2.random()<.6)
    # les dents de la gueule, une à une, sur trois rangs
    D=Terre(m-A(.26,.26,.26),m+A(.26,.27,.14),.0032)
    for q,(R_,z,nb,l) in enumerate(((.205,.075,40,.074),(.182,.030,36,.070),(.158,-.02,32,.060),(.134,-.07,26,.052),(.108,-.12,20,.044))):
        for j in range(nb): w=j/nb*6.283+q*.1+.05*r.normal(); o=A(np.cos(w),np.sin(w)*1.05,0); b_=m+o*R_+A(0,0,z); i_=-o; L=l*(.65+.6*r.random()); D.os(b_+o*.012,b_+i_*.004,.0125,.0105,'gencive',.006); D.os(b_,b_+i_*L*.6+A(0,0,.010),.0084,.0066,'dent',.003); D.os(b_+i_*L*.6+A(0,0,.010),b_+i_*L+A(0,0,.004),.0066,.0022,'dent',.003)
    D.grain(.002,(90,90,90)); V,F=D.tirer(15000,60); C,_=peindre(D,V,['dent','gencive'],.003); b=bruit(V,40); C[:,:3]*=(.55+.7*b)[:,None]; P.append((V,F,C))
    # les visages, cousus à même la peau
    for q,(dirn,k,ou,ti) in enumerate(VIS):
        n=np.array(dirn,float); n/=np.linalg.norm(n); o=OV[q]; z=n; x=np.cross((0,1,0) if abs(n[1])<.9 else (0,0,-1),z); x/=np.linalg.norm(x); y=np.cross(z,x); R=np.stack([x,y,z],1)@rot(Z,ti); K=Terre(o-.2*k,o+.2*k,.0031); tete(K,R=R,c=(0,1.735,.06),o=o,ouvre=ou,k=k,cou=1.60,creux=1.25,rng=np.random.default_rng(q)); K.grain(.004,30); V,F=K.tirer(11000); C,_=peindre(K,V,['peau','chair','gorge','dent','gencive','oeil','pupille'],.0026,1.2,pale); b_=o+R@(A(0,-.045,.10)*k); C=saigner(C,V,[b_],.055*k,1,.2); P.append((V,F,C))
        tr=[]; # couture autour du visage
        for w in np.linspace(0,6.283,40): p=T.vers(c,o+(x*np.cos(w)+y*np.sin(w))*.125*k-c,-.004,.46); tr.append(p)
        v_,f_=tube(tr,.0085,6); P.append((v_,f_,np.array([.17,.03,.025,.7])))
        for j in range(0,40,2): p=tr[j]; g_=p-(o+n*0); g_=g_-n*(g_@n); g_/=np.linalg.norm(g_)+1e-9; v_,f_=tube([p-g_*.03+n*.004,p-g_*.008+n*.013,p+g_*.012+n*.011,p+g_*.032-n*.002],.0036,5); P.append((v_,f_,np.array([.010,.008,.007,.4])))
    # l'aiguille, et son fil
    W=leve[3]; h_=W+A(-.02,.17,.10); v_,f_=tube([h_+A(-.17,-.12,.10),h_,h_+A(.06,.045,-.035)],[.0008,.0055,.0045],7); P.append((v_,f_,np.array([.42,.40,.37,.85]))); ch=[h_+A(.06,.045,-.035)]+[h_+A(.06+.10*np.sin(t*2.2),.045-1.05*t**1.4,-.035+.55*t+.06*np.sin(t*6)) for t in np.linspace(.08,1,26)]; v_,f_=tube(ch,.0026,4); P.append((v_,f_,np.array([.05,.006,.006,.6])))
    return (*joindre(*P),c,ab,pieds+[leve,tend])
if __name__=='__main__':
    V,F,C,c,ab,L=faire(); m=V[:,1].min(); V[:,1]-=m; d=A(0,m,0); c=c-d; ab=ab-d
    # quel os tient quoi : 0 le corps ; puis, pour chaque bras, le haut et le bas
    D=[np.minimum(np.linalg.norm(V-c,axis=1)-.37,np.linalg.norm(V-ab,axis=1)-.44)]; seg=lambda a,b:(lambda t:np.linalg.norm(V-a-t[:,None]*(b-a),axis=1))(np.clip((V-a)@(b-a)/((b-a)@(b-a)),0,1))
    for a_,S,E,W in L: S,E,W=S-d,E-d,W-d; D+=[seg(S,E)-.045,seg(E,W+(W-E)*.35)-.045]
    os_=np.argmin(np.array(D),0); ecrire('couseuse.bin',V,F,C,os_); J=[[[round(float(x),3) for x in q-d] for q in (S,E,W)] for a_,S,E,W in L]; print('CORPS',c.round(3).tolist(),'OS',json.dumps(J))
