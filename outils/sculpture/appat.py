"""L'Appât : au bout du couloir, quelqu'un attend, de dos. Ce n'est pas elle. C'est le bout de la queue."""
from pieces import *
from voir import voir
r=np.random.default_rng(83)
def courbe(p,n,l=6):
    p=np.array(p,float); t=np.linspace(0,1,n); q=np.stack([np.interp(t,np.linspace(0,1,len(p)),p[:,k]) for k in range(3)],1)
    for _ in range(l*3): q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    return q
def faire():
    P=[]; pale={'peau':([.22,.185,.16],.45)}; N=150
    # le corps : il monte, il se plie, et sa queue revient devant
    q=courbe([(.30,2.42,.22),(.26,2.60,-.30),(.02,2.40,-.92),(-.46,1.60,-1.22),(-.86,.62,-1.05),(-.60,.22,-.42),(.10,.20,-.62),(.78,.24,-1.0),(1.18,.24,-.50),(.98,.20,.22),(.62,.30,.62),(.30,.78,.70),(.06,1.13,.72),(.0,1.16,.80)],N,10); t=np.linspace(0,1,N); ra=np.interp(t,[0,.06,.18,.40,.62,.85,1],[.13,.17,.225,.235,.17,.075,.030]); lo,hi=q.min(0)-.36,q.max(0)+.36; lo[1]=-.02
    T=Terre(lo,hi,.0125)
    for j in range(N-1): T.os(q[j],q[j+1],ra[j],ra[j+1],'peau',.03)
    tg=np.gradient(q,axis=0); tg/=np.linalg.norm(tg,axis=1)[:,None]; dos=np.cross(tg,np.cross(A(0,1,0),tg)); dos/=np.linalg.norm(dos,axis=1)[:,None]+1e-9
    for j in range(1,N): d_=dos[j]-tg[j]*(dos[j]@tg[j]); d_=.25*d_/np.linalg.norm(d_)+.75*(dos[j-1]-tg[j]*(dos[j-1]@tg[j])); dos[j]=d_/np.linalg.norm(d_)
    cot=np.cross(tg,dos)
    for j in range(3,N-6,3): # l'échine et les côtes
        T.boule(q[j]+dos[j]*ra[j]*.98,np.array([.30,.26,.30])*ra[j]*.55+.006,'peau',.03); T.os(q[j]+dos[j]*ra[j],q[j]+dos[j]*(ra[j]*1.30+.01)+tg[j]*.03,.016*ra[j]/.2+.003,.004,'os',.012)
        if ra[j]>.09:
            for s in (-1,1): T.fil([q[j]+(dos[j]*np.cos(a)+cot[j]*s*np.sin(a))*ra[j]*1.0+tg[j]*.03*a for a in np.linspace(.35,2.5,9)],.017*ra[j]/.2+.002,.010*ra[j]/.2,'peau',.02)
    for j in range(8,64,2): # le ventre s'est ouvert, sur la hauteur
        T.boule(q[j]-dos[j]*ra[j]*1.02,(.05,.04,.05),'chair',.03,-1)
    T.grain(.014,(14,14,14)); T.grain(.007,(44,44,44)); V,F=T.tirer(62000); C,_=peindre(T,V,['peau','os','chair'],.010,1.7,pale); C[:,:3]*=((.35+.8*bruit(V,26))*(1-.6*liss(.5,.7,bruit(V+3,8)*.6+bruit(V,24)*.4)))[:,None]; C[:,3]=.35+.6*liss(.4,.62,bruit(V,11)); C=saigner(C,V,[q[j]-dos[j]*ra[j] for j in range(6,62,7)],.12,.8,.5); P.append((V,F,C))
    # des bras, le long du ventre, comme des pattes
    for j in range(14,N-26,3):
        for s in (-1,1):
            if r.random()<.10: continue
            k=ra[j]/.2; S=q[j]+(cot[j]*s*.86-dos[j]*.45)*ra[j]; e=cot[j]*s*.9-dos[j]*.35+r.normal(size=3)*.18; sol=q[j][1]<.45
            if sol: e[1]=max(e[1],.15)
            e/=np.linalg.norm(e); E=S+e*.17*k; W=E+(e*.35-dos[j]*.8+tg[j]*.35*np.sin(j)+r.normal(size=3)*.15)*.24*k
            if sol: W=E+A(e[0]*.10,0,e[2]*.10)*k; W[1]=.055
            v_,f_=tube([S-e*.03,(S+E)/2,E],[.040*k,.034*k,.030*k],8); P.append((v_,f_,chair(v_,(.21,.175,.15),.45,.7))); V,F,tt=bras(E,W,-dos[j]+tg[j]*.2 if not sol else A(0,-1,0),'R' if s>0 else 'L',.70*k+.08,.98*k+.10,520); C=chair(V,(.22,.185,.16),.45,.75); P.append((V,F,C))
    # la gueule : elle s'ouvre comme une main, et le masque est resté dessus
    b=q[0]; ax=A(-.10,-.30,1.); ax/=np.linalg.norm(ax); X_=np.cross(A(0,1,0),ax); X_/=np.linalg.norm(X_); Y_=np.cross(ax,X_); G=Terre(b-.52,b+A(.52,.52,.62),.0080); G.os(b-ax*.12,b+ax*.05,.15,.155,'peau',.04); nm=6
    for j in range(nm):
        a=j/nm*6.283+.52; e=X_*np.cos(a)+Y_*np.sin(a); l=[b+e*.10+ax*.02,b+e*.22+ax*.13,b+e*.30+ax*.26,b+e*.27+ax*.38,b+e*.19+ax*.44]; l=courbe(l,14,2); G.fil(l,.066,.018,'peau',.03); s_=np.cross(ax,e)
        for i_ in range(1,13):
            f=-e if i_>4 else (-e*.7+ax*.5); f/=np.linalg.norm(f)
            for w in (-1,1): p=l[i_]+s_*w*(.034-.0016*i_)+f*.026; L_=(.060-.002*i_)*(.7+.6*r.random()); G.os(p,p+f*L_*.6+s_*w*.004,.0085,.0062,'dent',.004); G.os(p+f*L_*.6+s_*w*.004,p+f*L_-ax*.012,.0062,.0016,'dent',.003)
        if j<nm: # la membrane, entre deux doigts
            a2=a+6.283/nm; e2=X_*np.cos(a2)+Y_*np.sin(a2); G.fil([b+e*.17+ax*.08,b+(e+e2)*.105+ax*.07,b+e2*.17+ax*.08],.030,.030,'chair',.04)
    G.boule(b+ax*.10,(.115,.115,.115),'gorge',.03,-1); G.os(b+ax*.08,b-ax*.22,.085,.05,'gorge',.03,-1)
    G.fil(courbe([b+ax*.0,b+ax*.18-A(0,.06,0),b+ax*.36-A(-.03,.20,0),b+ax*.42-A(-.05,.36,0)],10,2),.030,.010,'gencive',.01)
    for j in range(26): p=b+X_*r.normal()*.12+Y_*r.normal()*.12+ax*(.1+.25*r.random()); L_=.10+.35*r.random()**1.6; G.fil([p,p-A(.01*r.normal(),L_*.5,0),p-A(.02*r.normal(),L_,.02*r.normal())],.0055,.002,'chair',.006)
    G.grain(.006,(26,26,26)); V,F=G.tirer(40000,120); C,_=peindre(G,V,['peau','dent','chair','gorge','gencive'],.006,1.2,pale); C[:,:3]*=(.4+.85*bruit(V,30))[:,None]; C=saigner(C,V,[b+ax*.1],.26,.7,.5); C[:,3]=np.maximum(C[:,3],.6); P.append((V,F,C))
    R=np.stack([X_,Y_,ax],1)@rot(X,-.55); K,pt=coquille(b+Y_*.27+ax*.17,R,1.75,51,True,0,((.05,-.07,.07,.040),(-.02,-.10,.07,.034),(-.05,.06,.07,.026)),1.0,h_=.0050); V,F,C=tirer_masque(K,pt,1.75,14000); P.append((V,F,C))
    # le leurre : une robe claire, des cheveux blancs. De face, il n'y a rien
    o=A(.0,.06,.98); ht=1.22 # il ne touche pas tout à fait le sol
    def robe(u,v): a=(u-.5)*6.283; y=ht-.20-(.62)*v; ra=.082+.040*np.exp(-(v/.10)**2)+.14*v**1.25; p=(.010*np.sin(a*8)+.006*np.sin(a*15+2))*v; return np.stack([np.sin(a)*(ra+p),y+.012*np.sin(a*4)*v,np.cos(a)*(ra*.82+p)],1)+o
    v_,f_=nappe(robe,110,44); C=chair(v_,(.46,.44,.40),.15,.55); m=liss(.62,.42,v_[:,1])*liss(.4,.62,bruit(v_,(12,4,12))); C[:,:3]=C[:,:3]*(1-.8*m[:,None])+A(.07,.012,.010)*.8*m[:,None]; P.append((v_,f_,C))
    L_=Terre(o+A(-.30,-.03,-.30),o+A(.30,ht+.16,.30),.0056)
    for s in (-1,1): L_.fil([o+A(s*.105,ht-.24,0),o+A(s*.165,ht-.40,-.01),o+A(s*.175,ht-.60,.015)],.026,.016,'platre',.01); L_.boule(o+A(s*.176,ht-.635,.02),(.017,.034,.012),'platre',.008); L_.fil([o+A(s*.050,.46,0),o+A(s*.048,.24,.008),o+A(s*.048,.055,.0)],.034,.021,'platre',.012); L_.boule(o+A(s*.050,.022,-.030),(.024,.020,.052),'platre',.012)
    tet=o+A(0,ht,.0); L_.os(o+A(0,ht-.24,0),tet,.030,.030,'platre',.012); L_.boule(tet+A(0,.03,0),(.088,.108,.096),'platre',.01); L_.boule(tet+A(0,.015,.085),(.058,.074,.050),'gorge',.010,-1); L_.os(tet+A(0,.02,.05),tet+A(0,.02,-.05),.040,.030,'gorge',.01,-1) # le visage : un trou
    for j in range(16): a=j/16*6.283; e=A(np.cos(a)*.052,np.sin(a)*.068+.015,.066); L_.os(tet+e,tet+e*A(.45,.5,1)+A(0,.006,-.012-.01*r.random()),.0056,.0012,'dent',.002)
    L_.fil([tet+A(0,.03,-.05),tet+A(0,-.01,-.12),q[-1]*.6+(tet+A(0,-.02,-.15))*.4,q[-3]],.036,.030,'chair',.02)
    for j in range(12): a=r.random()*6.283; L_.fil([tet+A(np.cos(a)*.05,.02+np.sin(a)*.05,-.07),tet+A(np.cos(a)*.03,np.sin(a)*.03,-.13),q[-4]+r.normal(size=3)*.012],.009,.007,'tendon',.01)
    L_.grain(.003,(40,40,40)); V,F=L_.tirer(20000,100); C,_=peindre(L_,V,['platre','gorge','dent','chair','tendon'],.004,.6,{'platre':([.44,.40,.36],.18)}); C[:,:3]*=(.5+.75*bruit(V,(20,9,20)))[:,None]; C=saigner(C,V,[tet+A(0,0,-.08)],.06,.9,.5); C=saigner(C,V,[tet+A(0,-.05,.08)],.03,.9,.3); P.append((V,F,C))
    for j in range(430): # ses cheveux
        a=r.random()*6.283; th=np.arccos(1-r.random()*1.25); e=A(np.sin(th)*np.cos(a),np.cos(th),np.sin(th)*np.sin(a))
        if e[2]>.55 and e[1]<.80: continue
        p=tet+A(0,.03,0)+e*A(.089,.109,.097); L=.26+.32*r.random(); l=[p]; v=e*.018; w=r.random()*6
        for i_ in range(12): v=v*.66+A(.0022*np.sin(i_*.8+w),-L/12*.36,.0022*np.cos(i_*.7+w)-.0006); l.append(l[-1]+v)
        v_,f_=tube(l,np.linspace(.0056,.0014,13)*(.8+.5*r.random()),3,.5); P.append((v_,f_,np.array([.62,.60,.56,.35])*(.55+.55*r.random())))
    return joindre(*P)
if __name__=='__main__':
    V,F,C=faire(); V[:,1]-=min(0,V[:,1].min()); ecrire('appat.bin',V,F,C); np.savez('/tmp/appat.npz',V=V,F=F,C=C); voir(V,F,C,[(.25,1.35,5.4,38),(3.14,.9,3.2,36),(.0,.95,2.6,34),(.15,2.4,2.6,34)],'appat.jpg',600,640)
