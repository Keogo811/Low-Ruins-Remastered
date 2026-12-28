"""Le Veilleur : une auréole, six ailes de bras, et dans chaque paume un œil. Le visage s'est ouvert pour laisser passer le grand."""
from pieces import *
from voir import voir
r=np.random.default_rng(61)
def faire():
    P=[]; O=A(0,2.05,0); YE=[]
    # l'œil
    oeil(P,O+A(0,0,.13),(0,-.10,1),.235,r,(0,0,0),True,None,(.16,.11,.02))
    # le visage, fendu : deux moitiés qui s'écartent comme des portes
    for s in (-1,1):
        def fente(K,pt,s=s): K.boule(pt(-s*.075,0,.02),np.array([.0745,.2,.2])*3.4,'gorge',.004,-1); [K.boule(pt(s*.001,y,.09),np.array([.012,.012,.05])*3.4*(.5+r.random()),'gorge',.003,-1) for y in np.linspace(-.11,.12,16)]
        R=rot(Y,s*.26)@rot(Z,-s*.07); K,pt=coquille(O+A(s*.165,.0,.10),R,3.4,31+s,True,0,(((.05,.07,.07,.030),) if s>0 else ((-.045,-.09,.07,.030),)),.62,h_=.0085,avant=fente); V,F,C=tirer_masque(K,pt,3.4,15000); P.append((V,F,C))
    # ce qui retient les moitiés, et ce qui coule derrière
    T=Terre(O-A(.62,1.35,.55),O+A(.62,.60,.35),.0095); T.boule(O+A(0,0,-.10),(.25,.29,.20),'chair',.05); T.boule(O+A(0,-.30,-.14),(.15,.22,.14),'chair',.08)
    for j in range(54): a=r.random()*6.283; e=A(np.cos(a),np.sin(a)*1.15,0); T.fil([O+e*.20+A(0,0,-.04),O+e*(.25+.03*r.random())+A(0,0,.06),O+e*(.30+.05*r.random())+A(0,0,.02+.08*r.random())],.013,.006,'tendon' if j%3 else 'boyau',.014)
    for j in range(17): y=-.10-j*.066; z=-.20+.10*np.sin(j*.35); T.boule(O+A(.02*np.sin(j*.9),y-.18,z),(.044-.0016*j,.026,.040),'os',.012); [T.os(O+A(.02*np.sin(j*.9),y-.18,z),O+A(.02*np.sin(j*.9)+s*(.13-.006*j)*(1+.2*r.random()),y-.21-.05*r.random(),z+.10),.013,.004,'os',.008) for s in (-1,1)]
    for j in range(60): a=r.random()*6.283; q=O+A(.17*np.cos(a),-.34-.1*r.random(),-.12+.13*np.sin(a)); L=.12+.75*r.random()**1.7; T.fil([q,q+A(.02*r.normal(),-L*.5,.02*r.normal()),q+A(.05*r.normal(),-L,.05*r.normal())],.014,.003,'chair' if j%2 else 'boyau',.014)
    T.grain(.010,(22,14,22)); V,F=T.tirer(42000); C,_=peindre(T,V,['chair','tendon','boyau','os'],.007,1.); C[:,:3]*=(.35+.9*bruit(V,26))[:,None]; P.append((V,F,C))
    # l'auréole : de la pierre, des doigts tout autour, des yeux dedans
    H=Terre(O-A(.98,.98,.40),O+A(.98,.98,-.06),.0100); c=O+A(0,.10,-.23); an=np.linspace(0,6.283,60)
    for ra,e in ((.80,.034),(.66,.020)): H.fil([c+A(np.cos(a)*ra,np.sin(a)*ra,.02*np.sin(a*3)) for a in an],e,e,'platre',.02)
    for a in np.linspace(0,6.283,24,endpoint=False): H.os(c+A(np.cos(a),np.sin(a),0)*.66,c+A(np.cos(a),np.sin(a),0)*.80,.017,.017,'platre',.014)
    for a in (.9,2.6,4.4): H.boule(c+A(np.cos(a),np.sin(a),0)*.75,(.09,.07,.10),'chair',.006,-1)
    H.grain(.010,(28,28,28)); V,F=H.tirer(16000); C=chair(V,(.34,.32,.28),.12,.75); P.append((V,F,C))
    for j,a in enumerate(np.linspace(0,6.283,24,endpoint=False)+.13):
        if min(abs(np.angle(np.exp(1j*(a-b)))) for b in (.9,2.6,4.4))<.13: continue
        oeil(P,c+A(np.cos(a),np.sin(a),0)*.73+A(0,0,.012),(0,0,1),.048+.014*(j%3==0),r,A(-np.cos(a),-np.sin(a),0)*.25,True)
    # les ailes : des os, puis des bras en guise de plumes
    for s in (-1,1):
        for w,(pts,nb,l0,l1,t0,t1) in enumerate((([(.16,.20,-.24),(.50,.80,-.36),(.96,1.18,-.30),(1.36,1.16,-.16)],17,.50,.82,(.95,-.15),(1.0,.35)),([(.20,.02,-.26),(.82,.26,-.40),(1.45,.22,-.30),(1.98,-.02,-.14)],21,.62,1.02,(.10,-1.),(.75,-.55)),([(.16,-.20,-.24),(.50,-.42,-.38),(.84,-.86,-.30),(.96,-1.22,-.16)],14,.46,.70,(.55,-.75),(.10,-1.)))):
            p=np.array([A(s*x,y,z)+O for x,y,z in pts]); t=np.linspace(0,1,30); q=np.stack([np.interp(t,np.linspace(0,1,4),p[:,k]) for k in range(3)],1)
            for _ in range(5): q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
            v_,f_=tube(q,np.linspace(.062,.024,30)*(1+.25*np.sin(np.arange(30)*1.3)),9); P.append((v_,f_,chair(v_,(.20,.055,.04),.8,.7)))
            for j in range(nb*2):
                rang=j>=nb; u=((j%nb)+.5+.3*r.normal())/nb; u=np.clip(u,.03,.99); i_=u*29; b=q[int(i_)]; d0=np.array([s*t0[0],t0[1],0.]); d1=np.array([s*t1[0],t1[1],0.]); e=d0*(1-u)+d1*u+r.normal(size=3)*.07; e/=np.linalg.norm(e); L=(l0+(l1-l0)*np.sin(u*2.6)**1.)*(.62 if rang else 1)*(.9+.2*r.random()); z=-.02 if rang else -.07; E=b+A(0,0,z*-1 if rang else 0); W=E+e*L*.66+A(0,0,.05+.10*r.random()); V,F,tt=bras(E,W,A(.12*r.normal(),.1,1),'R' if (s>0)^(r.random()<.12) else 'L',.80,1.42 if not rang else 1.25,700)
                C=chair(V,(.40,.38,.335),.12,.8); m=liss(.55,.05,tt+.5*(bruit(V,18)-.5)); C[:,:3]=C[:,:3]*(1-m[:,None])+A(.13,.018,.014)*m[:,None]*(.5+.9*bruit(V,30))[:,None]; C[:,3]=C[:,3]*(1-m)+.85*m; P.append((V,F,C))
                if not rang: # l'œil dans la paume
                    a1=(W-E)/np.linalg.norm(W-E); n1=A(0,0,1)-a1*a1[2]; n1/=np.linalg.norm(n1); o=W+a1*.062*1.42+n1*.022; oeil(P,o,n1,.027,r,None,True,(.15,.03,.024,.95))
    return joindre(*P)
if __name__=='__main__':
    V,F,C=faire(); ecrire('veilleur.bin',V,F,C); np.savez('/tmp/veilleur.npz',V=V,F=F,C=C); voir(V,F,C,[(.0,2.0,6.4,38),(.35,2.1,2.3,36),(1.1,2.0,5.4,38),(2.9,2.0,6.4,38)],'veilleur.jpg',600,600)
