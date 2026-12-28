"""Le Veilleur : un visage qui s'ouvre, l'œil derrière, des ailes de bras, des roues d'yeux. Il n'est pas d'ici. Quatre morceaux, que le jeu assemble."""
from pieces import *
from voir import voir
r=np.random.default_rng(61)
OR=A(.42,.27,.075); MARBRE=(.60,.575,.52)
def dorer(C,V,m,k=1.): m=np.clip(m,0,1)[:,None]; q=C.copy(); q[:,:3]=C[:,:3]*(1-m)+OR*(.55+.9*bruit(V,30))[:,None]*m*k; q[:,3]=C[:,3]*(1-m[:,0])+.85*m[:,0]; return q
def visage():
    """Une moitié de visage, calme, les yeux clos. L'autre est son reflet. La déchirure est à x=0."""
    def avant(K,pt):
        for s_ in (-1,1): # des paupières baissées
            K.boule(pt(s_*.036,.020,.080),np.array([.021,.014,.018])*3.4,'platre',.05); K.fil([pt(s_*.036+x,.011-14*(x*x)*-.55-.004,.105-abs(x)*.4) for x in np.linspace(-.020,.020,9)],.0055,.0045,'gorge',.006,-1)
        K.boule(pt(-.1,0,.02),np.array([.0985,.22,.22])*3.4,'gorge',.003,-1)
        K.fil([pt(.004+.007*np.sin(y*61)+.006*np.sin(y*143),y,.10-(abs(y)*.9)**2*3) for y in np.linspace(-.15,.17,60)],.022,.022,'gorge',.006,-1); K.fil([pt(.004+.007*np.sin(y*61)+.006*np.sin(y*143),y,.05) for y in np.linspace(-.15,.17,60)],.030,.030,'gorge',.006,-1)
    K,pt=coquille(A(0,0,0),np.eye(3),3.4,32,False,0,((.055,.095,.05,.022),),.55,h_=.0082,avant=avant); V,F,C=tirer_masque(K,pt,3.4,20000,False); m=V[:,0]>-.004; rg=np.clip((C[:,0]-C[:,1]*1.35)/(C[:,0]+1e-5)*3,0,1)[:,None]; C[:,:3]=C[:,:3]*(1-rg)+C[:,1:2]*A(1.05,1,.9)*rg; C[:,:3]*=np.array(MARBRE)/A(.5,.475,.43)
    n=np.abs(bruit(V+3,7)-.5)+.5*np.abs(bruit(V+13,15)-.5); C=dorer(C,V,liss(.034,.016,n)+liss(.055,.0,V[:,0])*(V[:,2]>.1)); return V,F,C
def roue():
    """Rayon 1, dans le plan xy. Des yeux sur le bord, dehors, devant, derrière."""
    P=[]; H=Terre(A(-1.16,-1.16,-.12),A(1.16,1.16,.12),.0125); an=np.linspace(0,6.283,121)
    for ra,z,e in ((1.0,0,.040),(.90,.045,.018),(.90,-.045,.018),(1.09,.030,.014),(1.09,-.030,.014)): H.fil([A(np.cos(a)*ra,np.sin(a)*ra,z) for a in an],e,e,'platre',.018)
    for a in np.linspace(0,6.283,72,endpoint=False): u=A(np.cos(a),np.sin(a),0); H.os(u*.885+A(0,0,-.05),u*.885+A(0,0,.05),.011,.011,'platre',.010); H.os(u*1.08,u*(1.12+.035*(int(a*11.46)%3==0)),.013,.003,'platre',.010)
    H.grain(.006,(20,20,20)); V,F=H.tirer(30000); C=chair(V,MARBRE,.15,.45); q=np.hypot(V[:,0],V[:,1]); C=dorer(C,V,liss(.93,.90,q)+liss(1.055,1.075,q)); P.append((V,F,C))
    for j,a in enumerate(np.linspace(0,6.283,36,endpoint=False)):
        u=A(np.cos(a),np.sin(a),0)
        for z in (-1,1): oeil(P,u*(1.0+.012*(j%2))+A(0,0,z*.034),A(0,0,z)+u*.25,.031+.010*(j%3==0),r,A(0,0,0),True,(*OR*.9,.8),(.30,.19,.02))
        if j%2: oeil(P,u*1.045,u,.028,r,A(0,0,0),True,(*OR*.9,.8),(.30,.19,.02))
    return joindre(*P)
def aile():
    """Une aile, l'épaule à l'origine, qui part vers +x. Les plumes sont des bras, tendus vers le bas et le dehors ; un œil dans chaque paume."""
    P=[]; U=[]; t=np.linspace(0,1,40); q=np.stack([2.0*t,.42*np.sin(t*2.6)*(1-.35*t),-.10*np.sin(t*3.1)],1)
    def mettre(v,f,c): P.append((v,f,c)); U.append(np.clip(v[:,0]*0+ (v[:,0].mean() if len(v)<400 else 0),0,2))
    T=Terre(q.min(0)-.14,q.max(0)+.14,.0105)
    for j in range(39): T.os(q[j],q[j+1],.075-.050*t[j],.075-.050*t[j+1],'platre',.02)
    T.grain(.008,(22,22,22)); V,F=T.tirer(9000); C=dorer(chair(V,MARBRE,.2,.5),V,.85*liss(.5,.7,bruit(V,9))+liss(.5,.0,V[:,0])*.8); P.append((V,F,C)); U.append(V[:,0]/2)
    for rang,(nb,l0,l1,z,g) in enumerate(((26,.62,1.12,-.06,1.35),(24,.40,.70,.02,1.18),(20,.22,.38,.075,1.0))):
        for j in range(nb):
            u=np.clip((j+.5+.25*r.normal())/nb,.02,.995); b=q[int(u*39)]; an=-1.72+1.55*u**1.5+.05*r.normal(); e=A(np.cos(an),np.sin(an),.04*r.normal()); L=(l0+(l1-l0)*np.sin(.35+u*2.1)); E=b+A(0,0,z); W=E+e*L*.72+A(0,0,.03*r.random()); v,f,tt=bras(E,W,A(.10*r.normal(),.1,1),'L' if r.random()<.9 else 'R',.82,g,760)
            C=chair(v,MARBRE,.14,.40); C=dorer(C,v,liss(.42,.0,tt+.5*(bruit(v,18)-.5))); P.append((v,f,C)); U.append(np.full(len(v),u))
            if rang<2: a1=(W-E)/np.linalg.norm(W-E); n1=A(0,0,1)-a1*a1[2]; n1/=np.linalg.norm(n1); k=len(P); oeil(P,W+a1*.062*g+n1*.022,n1,.027 if rang==0 else .021,r,A(0,0,0),True,(*OR*.8,.8),(.30,.19,.02)); U+=[np.full(len(x[0]),u) for x in P[k:]]
    V,F,C=joindre(*P); return V,F,C,np.concatenate(U)
def regard():
    P=[]; oeil(P,A(0,0,0),(0,-.0,1),.30,r,(0,0,0),True,(*OR,.8),(.40,.24,.03)); return joindre(*P)
if __name__=='__main__':
    a=visage(); b=roue(); c=aile(); e=regard()
    ecrire('veilleur_visage.bin',*a); ecrire('veilleur_roue.bin',*b); ecrire('veilleur_aile.bin',*c[:3],np.clip(c[3]*255,0,255)); ecrire('veilleur_oeil.bin',*e)
    m=lambda x,k,o,R=np.eye(3),s=1: ((x[0]*A(s,1,1)*k)@np.array(R).T+A(*o),x[1][:,::-1] if s<0 else x[1],x[2]); L=[m(a,1,(.03,2,.3)),m(a,1,(-.03,2,.3),s=-1),m(e,1,(0,2,.1)),m(b,1.5,(0,2,-.2)),m(b,1.1,(0,2,-.2),rot(X,1.1))]
    for s in (-1,1): L+=[m(c,1,(s*.2,2.2,-.2),rot(Z,s*.55),s),m(c,1,(s*.2,1.8,-.2),rot(Z,-s*.5),s)]
    voir(*joindre(*L),[(.0,2.0,2.3,38),(.35,2.1,2.3,36)],'veilleur.jpg',900,700)
