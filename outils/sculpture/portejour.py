"""Le Porte-jour : il porte un morceau du regard, dans une cage de doigts. Trop grand, sous un drap de morts cousus. Sur son dos, des paupières. Elles sont fermées."""
from pieces import *
from voir import voir
r=np.random.default_rng(117)
J=dict(bassin=A(0,1.50,0),torse=A(0,1.72,0),tete=A(0,2.38,.10),ed=A(-.25,2.22,.0),cd=A(-.34,1.72,.05),md=A(-.17,1.42,.40),eg=A(.25,2.22,.0),cg=A(.34,1.72,.05),mg=A(.17,1.42,.40))
ID=list(J); DRAP=(.155,.140,.118)
def etoffe(V,c=DRAP,s=.8):
    C=chair(V,c,.10,s); b=bruit(V,(20,5,20)); C[:,:3]*=(.45+.95*b)[:,None]; bas=liss(1.1,.05,V[:,1]+.3*bruit(V,(9,4,9))); C[:,:3]=C[:,:3]*(1-.75*bas[:,None])+A(.035,.018,.015)*.75*bas[:,None]; co=liss(.035,.012,np.abs(bruit(V,(7,4,7))-.5)); C[:,:3]*=(1-.7*co)[:,None]; return C
def faire():
    P=[];O=[]
    def mettre(v,f,c,o): P.append((v,f,np.broadcast_to(c,(len(v),4)))); O.append(np.full(len(v),ID.index(o)) if isinstance(o,str) else np.asarray(o))
    def jupe(u,v): a=(u-.5)*6.283; y=1.66*(1-v); R=.20+.05*v+.20*v**1.7; p=(.030*np.sin(a*7)+.018*np.sin(a*17+3*v)+.010*np.sin(a*31))*(.25+v**.7); return np.stack([np.sin(a)*(R*1.05+p),y+.10*np.abs(np.sin(a*6+1))*(v>.97)+.05*np.sin(a*19)*(v>.95),np.cos(a)*(R*.85+p)-.10*v**2],1)
    v,f=nappe(jupe,150,70); mettre(v,f,etoffe(v),'bassin')
    # le buste : un dos rond, et ce qui y pousse
    c0=A(0,2.02,-.05); T=Terre((-.52,1.50,-.52),(.52,2.62,.42),.0098); T.boule(A(0,1.72,0),(.21,.26,.17),'platre'); T.boule(A(0,2.00,-.06),(.27,.28,.215),'platre',.08); T.boule(A(0,2.20,-.10),(.29,.17,.20),'platre',.09); T.boule(A(0,2.34,-.04),(.16,.14,.17),'platre',.08)
    for s_ in (-1,1): T.boule(A(s_*.25,2.20,-.02),(.11,.12,.12),'platre',.07)
    for q in range(17): # des plis qui tombent des épaules
        a=(q/16-.5)*5.2+3.14; T.fil([A(np.sin(a)*np.interp(y,[1.5,1.9,2.25,2.4],[.21,.275,.25,.13]),y,np.cos(a)*np.interp(y,[1.5,1.9,2.25,2.4],[.175,.235,.255,.15])-.045) for y in np.linspace(2.40,1.50,16)],.012+.01*r.random(),.02,'platre',.016)
    yeux=[]
    for y,n_,ra in ((2.27,2,.050),(2.13,3,.060),(1.97,4,.052),(1.81,3,.056),(1.67,2,.044)):
        for k in range(n_):
            a=3.14+(k-(n_-1)/2)*.52+.08*r.normal(); e=A(np.sin(a),.06*r.normal()+ (y-2.0)*.25,np.cos(a)); e/=np.linalg.norm(e); p=T.vers(A(0,y,-.05),e,0,.5); yeux.append((p,e,ra*(.85+.3*r.random())))
    for p,e,ra in yeux: T.boule(p-e*ra*.62,ra*1.30,'chair',.045); 
    for p,e,ra in yeux:
        u=np.cross(e,(0,1,0)); u/=np.linalg.norm(u); w=np.cross(u,e); T.fil([p+e*ra*(np.sqrt(max(0,1.6-t*t))-.62)+u*ra*1.25*t-w*ra*.22*(1-t*t) for t in np.linspace(-1,1,13)],ra*.10,ra*.07,'gorge',.006,-1); T.fil([p+e*ra*(np.sqrt(max(0,1.6-t*t))-.62)+u*ra*1.25*t+w*ra*(.55*(1-t*t)) for t in np.linspace(-1,1,11)],ra*.07,ra*.05,'gorge',.01,-1)
    T.grain(.005,(26,26,26)); T.grain(.0025,(80,80,80)); v,f=T.tirer(30000); C,_=peindre(T,v,['platre','gorge','chair'],.004,0,{'platre':(list(DRAP),.1),'gorge':([.04,.012,.01],.7),'chair':([.215,.160,.130],.35)}); E_=etoffe(v); ch=C[:,0]>.18; C=np.where(ch[:,None],C,E_); C[:,:3]*=(.5+.8*bruit(v,(24,12,24)))[:,None]; C=saigner(C,v,[p for p,_,_ in yeux],.03,.85,.45); mettre(v,f,C,'torse'); print('YEUX',[(p.round(3).tolist(),e.round(2).tolist(),round(ra,3)) for p,e,ra in yeux])
    # la capuche, la tête basse, le masque cassé
    h=J['tete']+A(0,.13,.10); R=rot(X,.55)
    def capuche(u,v): a=(u-.5)*5.3+3.14; th=.10+1.95*v; d_=np.stack([np.sin(a)*np.sin(th),np.cos(th),np.cos(a)*np.sin(th)],1); k=1+.10*np.sin(a*6+v*5)*v; q=d_*np.stack([.155*k,.215*k,.190*k],1); q[:,1]-=.02; return q@R.T+h-A(0,.0,.045)
    v,f=nappe(capuche,80,40); v2=v+(v-h)*-.05; mettre(v,f,etoffe(v),'tete'); mettre(v2,f[:,::-1],A(.01,.008,.007,.3),'tete')
    K,pt=coquille(h+R@A(0,-.01,.02),R,1.12,77,True,.0,((.07,.05,.05,.055),),1.05,.0); v,f,c=tirer_masque(K,pt,1.12,11000,True); mettre(v,f,c,'tete')
    # la cage : des mains sans bras, cousues l'une à l'autre. Le morceau de regard est dedans
    L=A(0,1.40,.52)
    for k in range(7):
        a=k/7*6.283; b=A(np.sin(a)*.05,-.22,np.cos(a)*.05); m=A(np.sin(a)*.165,-.02,np.cos(a)*.165); v,f=tube([L+b,L+A(np.sin(a)*.13,-.14,np.cos(a)*.13),L+m,L+A(np.sin(a)*.13,.11,np.cos(a)*.13),L+A(np.sin(a)*.03,.20,np.cos(a)*.03)],np.array([.016,.014,.0175,.012,.007]),8); C=chair(v,(.45,.42,.37),.15,.6); mettre(v,f,C,'torse')
        for t_ in (-.14,-.02,.11): s=trimesh.creation.icosphere(2,.021); g_=np.interp(t_,[-.14,-.02,.11],[.13,.165,.13]); V_=np.array(s.vertices)+L+A(np.sin(a)*g_,t_,np.cos(a)*g_); mettre(V_,np.array(s.faces,np.int32),chair(V_,(.42,.39,.34),.15,.7),'torse')
    for y_ in (-.20,.185): v,f=tube([L+A(np.sin(w)*.06,y_,np.cos(w)*.06) for w in np.linspace(0,6.283,24)],.013,7); mettre(v,f,A(.05,.035,.028,.5),'torse')
    for c,S,E,W in (('R',J['ed'],J['cd'],J['md']),('L',J['eg'],J['cg'],J['mg'])):
        d='d' if c=='R' else 'g'; s_=-1 if c=='R' else 1
        v,f,t=bras(E,W,A(-s_*.9,-.1,.3),c,.95,1.75,5600); C=chair(v,(.44,.41,.36),.16,.6); mettre(v,f,C,np.where(t>.99,ID.index('m'+d),ID.index('c'+d)))
        def manche(u,v,S=S,E=E,W=W): q=v*1.45; an=(u-.5)*6.283; e=np.where((q<1)[:,None],E-S,W-E); e=e/np.linalg.norm(e,axis=1)[:,None]; c_=np.where((q<1)[:,None],S+(E-S)*q[:,None],E+(W-E)*(q-1)[:,None]); x_=np.cross(e,A(.2,0,1)); x_/=np.linalg.norm(x_,axis=1)[:,None]; y_=np.cross(e,x_); ra=np.interp(q,[0,.15,.6,1.0,1.3,1.45],[.02,.115,.088,.095,.12,.15])+.011*np.sin(an*7+q*4); return c_+x_*(np.cos(an)*ra)[:,None]+y_*(np.sin(an)*ra)[:,None]-A(0,1,0)*(np.maximum(0,np.cos(an-1.2))*.16*np.maximum(0,q-.9))[:,None]
        v,f=nappe(manche,40,40); q=np.linalg.norm(v-E,axis=1); pr=((v-E)@(W-E))>0; mettre(v,f,etoffe(v),np.where(pr,ID.index('c'+d),ID.index('e'+d)))
    V,F,C=joindre(*P); return V,F,C,np.concatenate(O)
if __name__=='__main__':
    V,F,C,o=faire(); print(len(V),len(F)); ecrire('/home/claude/sculpt2/portejour.bin',V,F,C,o); voir(V,F,C,[(1.2,1.6,6.0,30),(.25,2.3,2.2,30),(3.3,1.9,4.2,30),(2.2,1.6,5.6,30)],'/home/claude/sculpt2/portejour.jpg',480,640)
