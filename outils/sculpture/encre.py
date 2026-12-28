"""Le Cou cassé : une intruse dessinée à l'encre. Un corps modelé, puis redessiné trait par trait."""
import os, base64, io, sys
from tete import *
from sonneur import allonger
import cairocffi as cairo, cv2
from PIL import Image
r=np.random.default_rng(12)
BLANC,NOIR,TROU=[1.,1.,1.,0.],[0.,0.,0.,1.],[0.,0.,0.,0.]
Ex=A(.90,1.32,1.0)
def modele(sourire=0.,droit=False):
    pose=[g('upperarm01',Z,-.70),d('upperarm01',Z,.72),['spine03',X,.05],['spine01',X,.10],g('lowerarm01',X,-.10),d('lowerarm01',X,-.16),g('upperleg01',Z,-.05),d('upperleg01',Z,.05),g('upperleg01',Y,-.25),d('upperleg01',Y,.25)]
    V,F,B=humain(pose,'encre'); V,B=allonger(V,B,'L',.10,.34,.42); V,B=allonger(V,B,'R',.10,.26,.42); W=V*Ex; B={k:v*Ex for k,v in B.items()}; N=B['neck01']; P=[]
    T=Terre((-.62,W[:,1].min()-.03,-.36),(.62,2.62,.46),.0062); T.corps(W,F,'peau',.012,coupes=[(N+A(0,.0,0),A(0,-1,-.35))])
    k=1.86; h=N+A(.250,.165,.135); R=rot(Y,.10)@rot(Z,-1.86)@rot(X,.05);
    if droit: h=N+A(.0,.222,.075); R=rot(Y,.0)@rot(Z,.03)@rot(X,.04)
    base=h+R@(A(0,-.105,-.035)*k); T.fil([N-A(0,.06,.0),N+A(0,.05,.0),base] if droit else [N-A(0,.06,.0),N+A(-.020,.05,.0),N+A(-.022,.125,.012),N+A(.0,.185,.022),base*.45+(N+A(.0,.185,.022))*.55+A(0,.018,0),base],.054,.056,'peau',.03)
    if droit: pass
    else: T.boule(N+A(-.022,.185,.0),(.042,.040,.040),'peau',.018); T.boule(N+A(-.035,.10,.012),(.026,.030,.024),'peau',.016)
    for a_ in (-.6,0,.6): T.fil([N+A(a_*.05-.01,-.02,.05),N+A(a_*.05-.004,.07,.052),N+A(a_*.05+.03,.150,.060),base+A(0,-.03*a_,.05)],.0085,.007,'peau',.010)
    for s in (-1,1): T.fil([T.sur(A(s*x,N[1]-.085+.02*x,-.02),(0,.3,1),.002) for x in (.015,.06,.11,.16)],.012,.010,'peau',.016)
    for q_ in range(7): # les côtes du haut
        pass
    V,F=T.tirer(30000); C=np.tile(BLANC,(len(V),1)); bras=np.full(len(V),9.)
    for o_ in 'LR':
        l=[B[f'upperarm01_{o_}'],B[f'lowerarm01_{o_}'],B[f'wrist_{o_}'],B[f'wrist_{o_}']+(B[f'wrist_{o_}']-B[f'lowerarm01_{o_}'])*.8]
        for a_,b_ in zip(l,l[1:]): v_=b_-a_; t_=np.clip((V-a_)@v_/(v_@v_),0,1); bras=np.minimum(bras,np.linalg.norm(V-a_-t_[:,None]*v_,axis=1))
    ceint=(V[:,1]<N[1]-.115-.02*np.cos(V[:,0]*9))&(V[:,1]>.42)&(bras>.072); C[ceint]=NOIR; P.append((V,F,C))
    K=Terre(h-.33,h+.33,.0040); pt,pj=tete(K,R=R,c=(0,1.745,.06),o=h,ouvre=0.,k=k,cou=1.665,creux=.55,larg=.88,yeux=False,dents=False); V,F=K.tirer(26000); C,_=peindre(K,V,['peau','chair','gorge','dent','gencive'] if False else ['peau','chair','gorge'],.0022,0,{'peau':([1,1,1],0),'chair':([1,1,1],0),'gorge':([0,0,0],0),'dent':([1,1,1],0),'gencive':([0,0,0],0)}); C[:,:3]=(C[:,:1]>.42)*1.
    for s in (-1,1): e=np.linalg.norm((V-pt(s*.0375,1.762,.146))*1.0,axis=1); C[e<.0245*k,:3]=0
    P.append((V,F,C))
    # la robe : droite, trop longue, noire
    def robe(u,v):
        a=(u-.5)*6.283; y=(N[1]-.105)*(1-v)+.34*v; ev=v; R_=.172+(-.034*np.exp(-((ev-.27)/.12)**2)+.155*ev**1.35)+.020*ev*np.sin(a*8+3*v)+.012*ev*np.sin(a*15+2); haut=.085*np.cos(a*2)*np.exp(-v*16)*0; x,z=np.sin(a)*R_*1.08,np.cos(a)*R_*.86; y=y+.05*np.exp(-v*22)*np.abs(np.sin(a*1.))*0-.03*np.sin(a*5+1)*v; return np.stack([x,y,z+.012],1)
    v_,f_=nappe(robe,240,60); P.append((v_,f_,np.array(NOIR)))
    for s in (-1,1):
        l=[A(s*.105,N[1]-.10,.125),A(s*.112,N[1]-.02,.075),A(s*.115,N[1]-.0,.01),A(s*.108,N[1]-.06,-.08)]; v_,f_=tube(l,.017,6,.5); P.append((v_,f_,np.array(NOIR)))
    P[0][0][:]=P[0][0]; return P,h,R,k,N,robe
def cheveux(h,R,k,n=900,g_=3,face=True):
    """Des mèches : elles partent dans tous les sens, puis tombent."""
    q=np.random.default_rng(g_); L=[]
    while len(L)<n:
        a=q.random()*6.283; t=np.arccos(1-q.random()*1.35); e=A(np.sin(t)*np.cos(a),np.cos(t),np.sin(t)*np.sin(a)-.10); e/=np.linalg.norm(e)
        if e[2]>.50 and e[1]<.80: continue
        p=h+R@((e*A(.070,.094,.092)+A(0,.038,.0))*k); dirn=R@e; v=dirn*(.040+.050*q.random())+A(0,.022*q.random(),0)+q.normal(size=3)*.016; w=q.random()*6; fr=.7+q.random(); longue=.45+1.15*q.random()**1.3; l=[p]; M=20; am=.013+.017*q.random()
        for i_ in range(M):
            v=v*.76+A(am*np.sin(i_*fr+w),-longue/M*.24,am*.7*np.cos(i_*fr*.9+w)); l.append(l[-1]+v)
        l=np.array(l); l[:,1]=np.maximum(l[:,1],.03); f=(l-h)@R/k
        if face and ((f[:,2]>.0)&(np.abs(f[:,0])<.080)&(f[:,1]>-.14)&(f[:,1]<.080)).any():
            continue
        L.append((l,(.0045+.0055*q.random())))
    return L
JS=os.environ.get('CHARGEUR','chargeur.js')
PAGE="""([parts,W,H,x0,y0,ech])=>{const T=TT,d=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer,R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H);R.outputColorSpace=T.LinearSRGBColorSpace;const w=W/ech,hh=H/ech,cam=new T.OrthographicCamera(-w/2,w/2,hh/2,-hh/2,.1,20);cam.position.set(x0,y0,6);
 const S=new T.Scene(),M=[];parts.forEach(([v,f,c],i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(d(v)),3));g.setIndex(new T.BufferAttribute(new Uint32Array(d(f)),1));g.setAttribute('color',new T.BufferAttribute(new Float32Array(d(c)),4));g.computeVertexNormals();const m=new T.Mesh(g);m.userData.i=i;S.add(m);M.push(m)});const out=[];
 const sh=(fs)=>new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{id:{value:0}},vertexShader:'varying vec3 n;varying vec3 p;varying vec3 k;void main(){n=normalize(normalMatrix*normal);p=position;k=color.rgb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float id;varying vec3 n;varying vec3 p;varying vec3 k;void main(){vec3 m=normalize(n);if(!gl_FrontFacing)m=-m;'+fs+'}'});
 for(const fs of ['gl_FragColor=vec4(m*.5+.5,1.);','gl_FragColor=vec4(id,k.r,fract((p.z+2.)*.25),1.);']){for(const m of M){m.material=sh(fs);m.material.uniforms.id.value=(m.userData.i+1)/8}R.setClearColor(0,1);R.render(S,cam);out.push(R.domElement.toDataURL('image/png'))}return out}"""
def passes(P,W,H,x0,y0,ech):
    from playwright.sync_api import sync_playwright
    e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); q=b.new_page(); q.on('pageerror',lambda x:print('[erreur]',x)); q.set_content('<p>'); q.add_script_tag(path=JS); l=q.evaluate(PAGE,[[[e(v.astype(np.float32)),e(f.astype(np.uint32)),e(np.broadcast_to(c,(len(v),4)).astype(np.float32))] for v,f,c in P],W,H,x0,y0,ech]); b.close()
    return [np.array(Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB')) for x in l]
def bruit2(W,H,f,g_): q=np.random.default_rng(g_); a=q.random((int(H/f)+3,int(W/f)+3)).astype(np.float32); return cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC)
def dessin(im,mesh,graine=0,ech=1040,W=1800,H=3000,x0=.13,y0=1.30):
    """Rend une image à deux couches : encre (0 noir, 255 blanc) et découpe."""
    P,h,R,k,N,robe_=mesh; n,i=im; q=np.random.default_rng(graine+50); idn=np.round(i[...,0]/255*8).astype(int); clair=i[...,1]>127; m=n.astype(np.float32)/127.5-1; lum=m@np.array([-.62,.42,.66],np.float32)
    # la main tremble : tout est un peu déplacé d'une image à l'autre
    dx,dy=(bruit2(W,H,110,graine)-.5)*11,(bruit2(W,H,110,graine+9)-.5)*11; X_,Y_=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); re=lambda a,mo=cv2.INTER_LINEAR:cv2.remap(a,X_+dx,Y_+dy,mo)
    lum=re(lum.astype(np.float32)); idn=re(idn.astype(np.uint8),cv2.INTER_NEAREST); clair=re(clair.astype(np.uint8),cv2.INTER_NEAREST)>0; mz=re(m[...,2].astype(np.float32)); prof=re(i[...,2].astype(np.float32),cv2.INTER_NEAREST)
    peau=(idn==1)|(idn==2); robe=idn>=3; lisse=cv2.GaussianBlur(lum,(0,0),4.5)
    enc=np.full((H,W),255,np.uint8); no=bruit2(W,H,30,graine+1)*.6+bruit2(W,H,11,graine+2)*.4
    noir=(peau&((lisse<-.02+.10*(no-.5))|~clair)); enc[noir]=0
    enc[robe]=0
    # les contours
    g1=(cv2.morphologyEx(idn.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))>0)|((cv2.morphologyEx(prof,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))>3.2)&peau); g1|=peau&(mz<.20)
    ep=cv2.dilate(g1.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); ep2=cv2.dilate(g1.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); gros=bruit2(W,H,80,graine+5)>.52; tr=np.where(gros,ep2,ep)>0; bord=tr&(peau|robe|(cv2.dilate(peau.astype(np.uint8),np.ones((3,3),np.uint8))>0)); enc[bord]=0
    masque=((peau|robe)|bord).astype(np.uint8)
    # cairo : hachures, cheveux, yeux
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s); c.set_line_cap(cairo.LINE_CAP_ROUND); px=lambda p:((p[0]-x0)*ech+W/2,H/2-(p[1]-y0)*ech); buf=lambda:np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4)
    def trait(l,ep,co,fin=.15):
        """Un coup de plume : il s'affine."""
        l=np.array(l); d_=np.gradient(l,axis=0); nn=np.stack([-d_[:,1],d_[:,0]],1); nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-6; t=np.linspace(0,1,len(l)); w=ep*np.interp(t,[0,.12,.45,1],[.55,1,.85,fin])*.5; a_,b_=l+nn*w[:,None],l-nn*w[:,None]; c.set_source_rgba(co,co,co,1); c.move_to(*a_[0]); [c.line_to(*o) for o in a_[1:]]; [c.line_to(*o) for o in b_[::-1]]; c.close_path(); c.fill()
    ys,xs=np.nonzero(peau&clair&(lisse>-.02)&(lisse<.40)); an=-.95
    for j in q.choice(len(ys),min(len(ys),2600),replace=False):
        x,y=xs[j],ys[j]; f=(.40-lisse[y,x])/.42
        if q.random()>f**.8*1.1: continue
        gx=lisse[min(y+2,H-1),x]-lisse[max(y-2,0),x]; gy=-(lisse[y,min(x+2,W-1)]-lisse[y,max(x-2,0)]); a_=an+.25*q.normal()*.4+(.5 if f>.75 and j%3==0 else 0); l_=10+22*q.random(); t=np.linspace(-1,1,5)[:,None]; l=A(x,y)+t*A(np.cos(a_),np.sin(a_))*l_+(1-t**2)*A(-np.sin(a_),np.cos(a_))*l_*.10
        ok=[0<=o[0]<W and 0<=o[1]<H and peau[int(o[1]),int(o[0])] for o in l]
        if all(ok): trait(l,2.2+2.4*f,0)
    # les plis de la robe : des coups de plume blancs, qui se cassent
    s.flush(); hach=buf().copy(); c.set_operator(cairo.OPERATOR_CLEAR); c.paint(); c.set_operator(cairo.OPERATOR_OVER); u0=np.sort(np.r_[.5+(np.arange(-7,8)+.25)/16,.5+q.normal(size=16)*.17])
    for u in u0:
        v=.06+.3*q.random()
        while v<.97:
            l_=.05+.22*q.random()**1.5; vv=np.linspace(v,min(v+l_,.985),26); lum_=np.sin((u-.5)*6.283-.5); 
            if q.random()<.62-.30*lum_: p=robe_(u+.006*np.sin(vv*9+u*40),vv); trait(np.array([px(o) for o in p])+np.cumsum(q.normal(size=(26,2)),axis=0)*.35,2.0+3.2*q.random(),1,.02)
            v+=l_*(.6+q.random())
    for j in range(26): u=.5+.40*(q.random()-.5); v0=.20+.16*q.random(); p=robe_(np.linspace(u-.03,u+.03,14),np.full(14,v0)+np.linspace(0,.018*q.normal(),14)); trait([px(o) for o in p],1.8,1,0) if j%2 else None
    s.flush(); al=buf(); sombre=(robe|((idn==1)&~clair)); a_=al[...,3].astype(np.uint16)*cv2.erode(sombre.astype(np.uint8),np.ones((7,7),np.uint8)); enc=np.where(sombre,0,enc).astype(np.uint8); enc=np.maximum(enc,a_.astype(np.uint8))
    al=hach; a_=al[...,3].astype(np.uint16); enc=(enc.astype(np.uint16)*(255-a_)//255+al[...,2]).astype(np.uint8)
    return enc,masque,P,h,R,k,px,trait,s,c,buf,q
def finir(im,mesh,graine=0,sourire=0.,W=1800,H=3000):
    enc,mas,P,h,R,k,px,trait,s,c,buf,q=dessin(im,mesh,graine,W=W,H=H)
    c.set_operator(cairo.OPERATOR_CLEAR); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
    L=cheveux(h,R,k,2300,3); vis=lambda p,y,z:h+R@(A(p,y,z)*k)
    der=[(l,e) for l,e in L if l[4,2]<h[2]+.02]; dev=[(l,e) for l,e in L if l[4,2]>=h[2]+.02]
    def meches(M,cou):
        for l,e in M:
            p=np.array([px(o) for o in l]); t=np.linspace(0,len(p)-1,42); p=np.stack([np.interp(t,np.arange(len(p)),p[:,j]) for j in (0,1)],1); p[2:-2]=(p[:-4]+p[1:-3]+p[2:-2]+p[3:-1]+p[4:])/5; p+=np.cumsum(q.normal(size=p.shape),axis=0)*.45; trait(p,e*2*1040*.50,cou,.05)
    # derrière : tout le noir
    meches(der,0); s.flush(); al=buf()[...,3].copy(); al0=np.zeros_like(al); fond=al>0; e2=np.where(mas>0,enc,0).astype(np.uint8); dec=np.maximum(mas*255,al)
    c.set_operator(cairo.OPERATOR_CLEAR); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
    # des reflets : quelques traits blancs dans la masse
    for l,e in der[::7]: p=np.array([px(o) for o in l])[2:9]; t=np.linspace(0,len(p)-1,24); p=np.stack([np.interp(t,np.arange(len(p)),p[:,j]) for j in (0,1)],1); trait(p+q.normal(size=2)*4,2.6,1,.02)
    s.flush(); al=buf(); a_=al[...,3].astype(np.float32)/255*(mas==0)*(cv2.erode((dec>200).astype(np.uint8),np.ones((17,17),np.uint8))); e2=(e2*(1-a_)+al[...,2]*a_).astype(np.uint8)
    c.set_operator(cairo.OPERATOR_CLEAR); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
    # un visage tout à fait normal. C'est ça qui ne va pas
    YY,XX=np.mgrid[0:H,0:W].astype(np.float32); O=np.array(px(vis(0,0,.098))); vx=(np.array(px(vis(.03,0,.098)))-np.array(px(vis(-.03,0,.098))))/.06; vy=(np.array(px(vis(0,.03,.098)))-np.array(px(vis(0,-.03,.098))))/.06; Mi=np.linalg.inv(np.stack([vx,vy],1)); lx=Mi[0,0]*(XX-O[0])+Mi[0,1]*(YY-O[1]); ly=Mi[1,0]*(XX-O[0])+Mi[1,1]*(YY-O[1])
    F=lambda x,y: O+vx*x+vy*y; U=np.linalg.norm(vx); front=(((lx/.064)**2+((ly+.018)/.086)**2)<1)&(mas>0)&(al0==0); e2[front]=255
    gr=lambda f,g_: bruit2(W,H,f,g_+graine*17)
    def frotte(cx,cy,rx,ry,ang,force,g_,sens=(1.,0.)):
        """Du noir passé au pinceau sec, puis au doigt."""
        x_,y_=lx-cx,ly-cy; a_,b_=x_*np.cos(ang)+y_*np.sin(ang),-x_*np.sin(ang)+y_*np.cos(ang); d_=np.sqrt((a_/rx)**2+(b_/ry)**2); n_=gr(22,g_)*.45+gr(8,g_+1)*.3+gr(3.2,g_+2)*.42; e2[(d_<1.6)&(force*(1.12-d_)+(n_-.58)*1.15>0)&(mas>0)]=0
    trL=lambda P_,ep,fin=.1,co=0: trait([F(*p) for p in P_]+q.normal(size=(len(P_),2))*.35,ep*U/1750.,co,fin)
    large=1.0+.55*sourire; ouv=1.0+.55*sourire
    # l'œil qu'on voit : une amande, une paupière lourde, un iris qui regarde un peu à côté
    for s_,vu in ((1,True),(-1,sourire>.5)):
        cx,cy=s_*.0305,.0215-.0015*s_; w_=.0165; t=np.linspace(-1,1,26); hau=.0082*ouv; ba=.0052*ouv; X1=cx+t*w_; Y1=cy+hau*(1-np.abs(t)**2.3)-.0022*s_*t; Y2=cy-ba*(1-np.abs(t)**2.0)-.0022*s_*t
        if vu:
            c.set_source_rgba(1,1,1,1); pol=[F(x,y) for x,y in zip(X1,Y1)]+[F(x,y) for x,y in zip(X1[::-1],Y2[::-1])]; c.move_to(*pol[0]); [c.line_to(*p) for p in pol[1:]]; c.close_path(); c.fill_preserve(); c.save(); c.clip(); ir=F(cx+.0012,cy+.0012); c.set_source_rgba(0,0,0,1); rr=(.0068 if sourire<.5 else .0036)*U; c.arc(*ir,rr,0,6.283); c.fill(); c.set_source_rgba(1,1,1,1)
            for a_ in np.linspace(0,6.283,18,endpoint=False): c.set_line_width(1.6); (c.move_to(ir[0]+rr*.52*np.cos(a_),ir[1]+rr*.52*np.sin(a_)),c.line_to(ir[0]+rr*.86*np.cos(a_+.08),ir[1]+rr*.86*np.sin(a_+.08)),c.stroke()) if sourire<.5 else None
            c.arc(ir[0]-rr*.35,ir[1]-rr*.4,rr*.2,0,6.283); c.fill(); c.restore(); trL(list(zip(X1,Y1)),9,.5); trL(list(zip(X1,Y1+.0012)),5,.3); trL(list(zip(X1,Y2)),3.2,.2); trL(list(zip(X1*1.0,Y1+.0062+.001*np.cos(t*3))),2.2,.1)
            for q_ in range(9): u_=-.9+1.8*q_/8; k_=int((u_+1)/2*25); trL([(X1[k_],Y1[k_]),(X1[k_]+.0012*u_*s_,Y1[k_]+.0030),(X1[k_]+.003*u_,Y1[k_]+.0052)],3,.05)
    s.flush(); al=buf(); yx=al[...,3].copy(); yc=al[...,2].copy(); c.set_operator(cairo.OPERATOR_CLEAR); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
    frotte(-.0315,.024,.0235,.0165,.15,1.05 if sourire<.5 else .55,60); frotte(-.040,.010,.017,.013,.7,.62,64); frotte(-.026,.036,.018,.008,.2,.6,72)
    frotte(.0320,.0245,.0215,.0150,-.15,.62,80); frotte(.0405,.0095,.016,.010,-.6,.50,84); frotte(.030,.039,.016,.006,-.1,.45,88)
    a_=yx.astype(np.float32)/255; e2=(e2*(1-a_)+yc).clip(0,255).astype(np.uint8); frotte(.0345,.0150,.012,.0045,-.2,.45,92)
    # le nez, à peine ; la bouche, gentille
    frotte(.0062,-.0172,.0058,.0028,.15,.74,100); frotte(-.0058,-.0172,.0050,.0026,-.15,.70,104); frotte(.0,-.0205,.0075,.0016,.0,.40,105); trL([(.0085,.012),(.0098,.000),(.0112,-.0085),(.0108,-.0140)],2.4,.1)
    t=np.linspace(-1,1,40); co_=np.where(t>0,.0150,.0105)*(1+.55*sourire); mx=t*.0300*large+.0015; my=-.0515+co_*np.abs(t)**2.1; trL(list(zip(mx,my)),8.5,.45)
    lev=[(x,y+.0052*(1-abs(u))**.7*(1-.35*np.exp(-(u/.13)**2))) for x,y,u in zip(mx,my,t)]; trL(lev,2.6,.1)
    for q_ in range(34): u_=-.8+1.6*q.random(); x0_=u_*.030*large+.0015; y0_=-.0515+(.0150 if u_>0 else .0105)*(1+.55*sourire)*abs(u_)**2.1; trL([(x0_,y0_),(x0_+.0006*q.normal(),y0_+.0042*(1-abs(u_))**.7)],2.0,.1)
    frotte(.0015,-.0560,.0140,.0030,.0,.42,112); frotte(.0,-.0660,.0120,.0024,.0,.34,116)
    for s_ in (-1,1): e_=mx[-1 if s_>0 else 0],my[-1 if s_>0 else 0]; trL([(e_[0]-.001*s_,e_[1]-.002),(e_[0]+.0022*s_,e_[1]+.001),(e_[0]+.0030*s_,e_[1]+.0062)],4,.1); trL([(s_*.0165,-.012),(s_*.024*large,-.024),(s_*.0295*large,-.0375+.004*sourire)],1.8,.05)
    if sourire>.5:
        for x in np.linspace(-.036,.037,11): u_=(x-.0015)/(.030*large); y=-.0515+(.0150 if u_>0 else .0105)*1.55*abs(u_)**2.1; trL([(x,y+.0030),(x*1.01,y-.0008)],2.0,.3)
    # les pommettes : quelques hachures, sur le bord
    for q_ in range(46): s_=-1 if q.random()<.35 else 1; y=-.075+.09*q.random(); x=s_*(.0545*np.sqrt(max(0,1-(y/.105)**2))-.004*q.random()); trL([(x,y),(x-s_*(.006+.007*q.random()),y-.007)],2.0,0)
    # devant : quelques mèches sur le visage
    meches(dev,0); pet=[]
    for j in range(2):
        x=(-.054,.058)[j]; l=[vis(x,.125,.07),vis(x*1.15,.075,.105),vis(x*1.5+.004*q.normal(),.02,.09)]; l+= [l[-1]+A(.012*i_*q.normal()*.4,-.045*i_,.01) for i_ in range(1,5)]; p=np.array([px(o) for o in l]); t=np.linspace(0,len(p)-1,30); p=np.stack([np.interp(t,np.arange(len(p)),p[:,j_]) for j_ in (0,1)],1); p[3:-3]=sum(p[3+w:len(p)-3+w] for w in range(-3,4))/7; trait(p,4.5+4*q.random(),0,.03)
    s.flush(); al=buf(); a_=al[...,3].astype(np.float32)/255; e2=(e2*(1-a_)+al[...,2].astype(np.float32)).clip(0,255).astype(np.uint8); dec=np.maximum(dec,al[...,3])
    # le blanc du papier, autour : elle a été découpée
    plein=((cv2.GaussianBlur(dec,(0,0),9)>150)&(dec>140))|(mas>0); pap=cv2.dilate(plein.astype(np.uint8)*255,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); pap=np.maximum(cv2.GaussianBlur(pap,(0,0),1.2),dec); f_=dec.astype(np.float32)/255; e2=(e2*f_+255*(1-f_)).astype(np.uint8); return cv2.resize(e2,(W//2,H//2),interpolation=cv2.INTER_AREA),cv2.resize(pap,(W//2,H//2),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    def volume(): # la même, en volume
        P,h,R,k,N,_=modele(0.); V,F,C=P[1]; ln=np.array([h+R@(A(x,-.049+.010*(abs(x)/.03)**2,.098-.55*abs(x)*abs(x)/.036)*k) for x in np.linspace(-.036,.036,60)]); f=(V-h)@R/k; fl=(ln-h)@R/k; d_=np.min(np.hypot(f[:,None,0]-fl[None,:,0],f[:,None,1]-fl[None,:,1]),axis=1); C[(d_<.0021)&(f[:,2]>.05),:3]=0; Q=list(P)
        q=np.random.default_rng(1)
        for s_ in (-1,1): c_=h+R@(A(s_*.0355,.0185,.083)*k); o=trimesh.creation.icosphere(1,.0042*k*.7); Q.append((np.array(o.vertices)+c_+R@(A(0,0,.010)*k),np.array(o.faces,np.int32),np.array(BLANC)))
        # le crâne, noir sous les cheveux
        cr=(f[:,1]>.045+.9*np.maximum(0,f[:,2]-.05)*1.0)&(f[:,2]<.088)|(f[:,2]<-.02)&(f[:,1]>-.05); C[cr,:3]=0
        for j,(l,e) in enumerate(cheveux(h,R,k,1000,3)): v_,f_=tube(l,np.linspace(e*1.25,e*.15,len(l)),3); Q.append((v_,f_,np.array([0,float(j%23==0),1,1])))
        return joindre(*Q)
    V,F,C=volume(); V[:,1]-=V[:,1].min(); ecrire('cou.bin',V,F,C)
    im=[]
    for so,dr in ((0.,False),(0.,True)):
        M=modele(so,dr); I=passes(M[0],1800,3000,.13,1.30,1040); im.append((M,I))
    out=[finir(im[0][1],im[0][0],0),finir(im[0][1],im[0][0],1),finir(im[0][1],im[0][0],2),finir(im[1][1],im[1][0],3),finir(im[0][1],im[0][0],4,1.)]
    for j,(a,b) in enumerate(out): Image.merge('LA',(Image.fromarray(a),Image.fromarray(b))).crop((60,0,900,1500)).save(f'cou_{j}.png'); print(j,os.path.getsize(f'cou_{j}.png')//1024,'Ko')
    import pickle; pickle.dump(out,open('/tmp/encre.pkl','wb')); S=Image.new('RGB',(2700,1500),(38,36,34))
    for j,q_ in enumerate((0,3)): S.paste(Image.fromarray(out[q_][0]).convert('RGB'),(j*900,0),Image.fromarray(out[q_][1]))
    a=Image.fromarray(out[0][0]).crop((340,60,680,400)).resize((900,900)); S.paste(a,(1800,0)); S.paste(Image.fromarray(out[4][0]).crop((340,60,680,400)).resize((600,600)),(1800,900)); S.save('encre.jpg',quality=90)
