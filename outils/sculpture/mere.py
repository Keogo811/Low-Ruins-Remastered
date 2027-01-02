"""La Mère : une robe d'intérieur, un tablier, des cheveux longs. De dos. De l'autre côté : de dos aussi. Ses coudes plient à l'envers."""
from pieces import *
from voir import voir
r=np.random.default_rng(83)
H0=1.93
J=dict(bassin=A(0,1.08,0),torse=A(0,1.22,0),tete=A(0,1.74,0),ed=A(-.185,1.60,0),cd=A(-.235,1.25,.0),md=A(-.225,.92,.06),eg=A(.185,1.60,0),cg=A(.235,1.25,.0),mg=A(.225,.92,.06))
ID=list(J); ROBE=(.115,.085,.078); TAB=(.27,.25,.215)
def etoffe(V,c=ROBE,s=.75):
    C=chair(V,c,.10,s); b=bruit(V,(26,9,26)); C[:,:3]*=(.6+.75*b)[:,None]; bas=liss(.75,.05,V[:,1]+.16*bruit(V,(11,5,11))); C[:,:3]=C[:,:3]*(1-.7*bas[:,None])+A(.05,.022,.018)*.7*bas[:,None]; return C
def faire():
    P=[];O=[]
    def mettre(v,f,c,o): P.append((v,f,np.broadcast_to(c,(len(v),4)))); O.append(np.full(len(v),ID.index(o)) if isinstance(o,str) else np.asarray(o))
    def jupe(u,v): a=(u-.5)*6.283; y=1.17*(1-v)+.055; R=.135+.06*liss(0,.2,v)+.14*v**1.3; p=(.020*np.sin(a*9)+.012*np.sin(a*21+2*v))*v**.6; return np.stack([np.sin(a)*(R*1.08+p),y+.03*np.sin(a*5+1)*(v>.95)+.02*np.sin(a*13)*(v>.95),np.cos(a)*(R*.9+p)],1)
    v,f=nappe(jupe,130,60); mettre(v,f,etoffe(v),'bassin')
    def haut(u,v):
        a=(u-.5)*6.283; y=1.12+.60*v; w=np.interp(v,[0,.15,.45,.72,.86,.95,1],[.138,.126,.158,.182,.128,.066,.056]); d_=np.interp(v,[0,.15,.45,.72,.86,.95,1],[.112,.104,.124,.114,.084,.060,.054]); return np.stack([np.sin(a)*(w+.003*np.sin(a*24)),y,np.cos(a)*d_],1)
    v,f=nappe(haut,96,46); mettre(v,f,etoffe(v),'torse')
    # des vertèbres, sous le tissu. Devant, derrière
    for s_ in (-1,1):
        for k in range(13):
            t=k/12; y=1.20+.44*t; z=s_*(np.interp((y-1.12)/.60,[0,.15,.45,.72,.86,.95,1],[.112,.104,.124,.114,.084,.060,.054])+.004); q=trimesh.creation.icosphere(2,.019); V_=np.array(q.vertices)*A(1.25,.72,.75)+A(.004*np.sin(k*2),y,z); mettre(V_,np.array(q.faces,np.int32),etoffe(V_),'torse')
        # le nœud du tablier, des deux côtés ; il n'y a pas d'endroit
        for a_,b_ in ((-1,1),(1,1)):
            l=[A(0,1.14,s_*.125),A(a_*.04,1.170,s_*.146),A(a_*.082,1.168,s_*.140),A(a_*.085,1.132,s_*.136),A(a_*.04,1.122,s_*.142),A(0,1.14,s_*.13)]; v,f=tube(catmull(l,26),.011,6,.5); mettre(v,f,etoffe(v,TAB,.7),'bassin')
            l=[A(0,1.14,s_*.13),A(a_*.035,1.0,s_*.190),A(a_*.055,.80,s_*.222),A(a_*.05,.56,s_*.262+.01*a_)]; v,f=tube(catmull(l,26),.013,6,.4); mettre(v,f,etoffe(v,TAB,.6),'bassin')
    v,f=tube([A(np.sin(w)*.150,1.145+.006*np.sin(3*w),np.cos(w)*.128) for w in np.linspace(0,6.283,50)],.020,6,.5); mettre(v,f,etoffe(v,TAB,.5),'bassin')
    for s_ in (-1,1):
        for q in (-1,1): v,f=tube([A(q*np.interp(t,[0,1],[.055,.095]),np.interp(t,[0,1],[1.15,1.68]),s_*np.interp(t,[0,.3,.6,1],[.128,.122,.136,.050])) for t in np.linspace(0,1,16)],.017,6,.35); mettre(v,f,etoffe(v,TAB,.5),'torse')
    T=Terre((-.11,1.60,-.11),(.11,1.90,.11),.0045); T.fil([A(0,1.62,0),A(.004,1.72,0),A(0,1.86,0)],.047,.040,'platre',.01)
    T.fil([A(np.sin(w)*.047,1.745+.006*np.sin(w*3),np.cos(w)*.047) for w in np.linspace(0,6.283,26)],.0045,.0045,'gorge',.003,-1); T.grain(.002,(60,60,60)); v,f=T.tirer(3600); C,_=peindre(T,v,['platre','gorge'],.003,0,{'platre':([.42,.37,.32],.18),'gorge':([.10,.03,.025],.6)}); mettre(v,f,C,np.where(v[:,1]>1.745,ID.index('tete'),ID.index('torse')))
    h=A(0,H0,0); s=trimesh.creation.icosphere(3,1.); mettre(np.array(s.vertices)*A(.088,.120,.100)+h,np.array(s.faces,np.int32),A(.012,.009,.008,.5),'tete')
    # des cheveux, tout autour. On cherche le visage ; il n'y en a pas
    for q in range(430):
        a=q*2.39996+.1*r.normal(); th0=.10+.9*r.random()**.7; L=.50+.24*r.random(); l=[]; co=r.normal()*.03; g=.45+.95*r.random()
        for w in np.linspace(0,1,15):
            th=min(th0+1.75*w*1.6,1.75); d_=A(np.sin(a)*np.sin(th),np.cos(th),np.cos(a)*np.sin(th)); p=h+d_*(A(.096,.130,.108)+.006*(q%3)); tomb=max(0,(th0+2.8*w-1.75)/2.8); p=p+A(np.sin(a)*(.012*np.sin(w*8+q)+.03*tomb),-L*tomb*1.25,np.cos(a)*(.012*np.sin(w*7+q)+.035*tomb)); p[0]+=co*w; l.append(p)
        v,f=tube(l,np.interp(np.linspace(0,1,15),[0,.1,.75,1],[.002,.0076,.0056,.0008]),5,.6); mettre(v,f,A(.030*g,.019*g,.014*g,.6),'tete')
    # un ruban, du même rouge que le sien
    for s_ in (-1,1):
        for a_ in (-1,1):
            for e_ in (0,.007,-.007): l=[A(0,1.83+e_,s_*.118),A(a_*.030,1.845+e_*1.6,s_*.128),A(a_*.056,1.832+e_*2,s_*.120),A(a_*.050,1.812+e_*1.6,s_*.118),A(0,1.826+e_,s_*.120)]; v,f=tube(catmull(l,20),.0052,5,.6); mettre(v,f,A(.095,.012,.010,.2),'tete'); v,f=tube(catmull([A(0,1.828,s_*.121),A(a_*.014+e_,1.76,s_*.132),A(a_*.020+e_*1.3,1.66,s_*.138)],16),.0048,5,.6); mettre(v,f,A(.085,.011,.009,.2),'tete')
    for c,S,E,W in (('R',J['ed'],J['cd'],J['md']),('L',J['eg'],J['cg'],J['mg'])):
        d='d' if c=='R' else 'g'; s_=-1 if c=='R' else 1
        v,f,t=bras(E,W,A(s_*.6,0,.8),c,.92,1.28,5200); C=chair(v,(.44,.375,.32),.18,.75); m=liss(.9,1.3,t)*.6; C[:,:3]=C[:,:3]*(1-m[:,None])+A(.20,.055,.045)*m[:,None]; mettre(v,f,C,np.where(t>.99,ID.index('m'+d),ID.index('c'+d)))
        def manche(u,v,S=S,E=E): e=(E-S)/np.linalg.norm(E-S); x_=np.cross(e,A(0,0,1)); x_/=np.linalg.norm(x_); y_=np.cross(e,x_); an=(u-.5)*6.283; q=v*1.02; ra=np.interp(q,[0,.15,.6,.95,1.02],[.010,.072,.056,.060,.074])+.006*np.sin(an*7+q*4); return S+A(-s_*.045,.02,0)*np.maximum(0,1-q*5)[:,None]+e*np.linalg.norm(E-S)*q[:,None]+x_*(np.cos(an)*ra)[:,None]+y_*(np.sin(an)*ra)[:,None]
        v,f=nappe(manche,30,24); mettre(v,f,etoffe(v),'e'+d)
    V,F,C=joindre(*P); return V,F,C,np.concatenate(O)
def catmull(l,n):
    l=[np.array(p,float) for p in l]; l=[2*l[0]-l[1]]+l+[2*l[-1]-l[-2]]; m=len(l)-3; o=[]
    for t in np.linspace(0,m-1e-6,n): i=int(t); u=t-i; a,b,c,d_=l[i:i+4]; o.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d_)*u*u+(3*b-a-3*c+d_)*u**3))
    return o
if __name__=='__main__':
    V,F,C,o=faire(); print(len(V),len(F)); ecrire('/home/claude/sculpt2/mere.bin',V,F,C,o); voir(V,F,C,[(.3,1.1,4.6,30),(.0,1.8,1.5,26),(1.6,1.5,2.4,30),(3.1,1.2,3.6,30)],'/home/claude/sculpt2/mere.jpg',480,640)
