// Cenarios 3D feitos 100% em codigo (sem imagem, sem gerador): "quarto" e "mesa".
// Cada pixel e calculado na placa de video por um shader (formas matematicas + luz + sombra).
// cena3d(canvas,{cena,estilo,manha}) devolve desenha(t), t em segundos. O movimento fecha um ciclo de 4 s.
const COMUM=`#version 300 es
precision highp float;out vec4 O;uniform vec2 uR;uniform float uT,uM,uP;uniform vec2 uO;
uniform vec3 cCabelo,cPele,cBlusa,cManta,cAbajur;
#define PI 3.14159265
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cp(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cp2(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
float cy(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float to(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
// tubo curvo (3 pontos) que afina: devolve distancia e posicao no tubo
vec2 bz(vec3 p,vec3 A,vec3 B,vec3 C){vec3 a=B-A,b=A-2.*B+C,c=a*2.,d=A-p;float kk=1./dot(b,b),kx=kk*dot(a,b),ky=kk*(2.*dot(a,a)+dot(d,b))/3.,kz=kk*dot(d,a);float P=ky-kx*kx,q=kx*(2.*kx*kx-3.*ky)+kz,h=q*q+4.*P*P*P;
 if(h>=0.){h=sqrt(h);vec2 x=(vec2(h,-h)-q)/2.,uv=sign(x)*pow(abs(x),vec2(1./3.));float t=clamp(uv.x+uv.y-kx,0.,1.);return vec2(length(d+(c+b*t)*t),t);}
 float z=sqrt(-P),v=acos(q/(P*z*2.))/3.,m=cos(v),n=sin(v)*1.732050808;vec2 t=clamp(vec2(m+m,-n-m)*z-kx,0.,1.);vec3 g=d+(c+b*t.x)*t.x,w=d+(c+b*t.y)*t.y;float g1=dot(g,g),w1=dot(w,w);return g1<w1?vec2(sqrt(g1),t.x):vec2(sqrt(w1),t.y);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 madeira(vec2 p,vec3 c){float v=fb(vec2(p.x*1.3,p.y*11.)),w=fb(vec2(p.x*4.,p.y*46.));return c*(.68+.42*v+.22*w-.25*smoothstep(.62,.7,fb(vec2(p.x*.8,p.y*7.)+3.)));}
`;
const QUARTO=`
const vec3 RO=vec3(.15,1.35,5.5),TA=vec3(0.,.0,0.);const float FO=2.55;
const vec3 HC=vec3(-.17,-.24,.18);const float HS=.385;
vec3 cab(vec3 p){vec3 q=(p-HC)/HS;q.xy=rt(-.62)*q.xy;q.xz=rt(-.20)*q.xz;q.yz=rt(.10)*q.yz;return q;}
float resp(){return sin(uT*PI/2.);}
float barra(float x){return .40+.52*smoothstep(-1.10,-.66,x)+.42*smoothstep(-.60,-.05,x)+1.7*smoothstep(-.05,.95,x);}
float manta0(vec3 p){float b=resp()*.030;float c=cp2(p,vec3(-.95,-.76+b,.95),vec3(-.75,-.88,3.2),.40,.36);
 vec3 q=p;q.x+=.10*q.z;float m=bx(q-vec3(-.75,-1.43,1.8),vec3(1.40,.64,2.9),.14);float d=smin(c,m-.02,.5);
 float w=fb(p.xz*vec2(1.1,.9)+3.);float o1=sin(p.x*6.5+p.z*3.6+w*8.),o2=sin(p.x*3.2-p.z*6.5+w*7.);d-=.050*(o1*abs(o1))+.034*o2+.03*w;return d;}
float manta(vec3 p){float s=manta0(p),h=barra(p.x),d=smax(s-.035,h-p.z,.09);float e=length(vec2(s-.05,(p.z-h-.05)*.72))-.062;return smin(d,e,.05);}
float cabeca(vec3 q){float d=length(q-vec3(0.,.28,-.12))-.93;d=smin(d,el(q-vec3(0.,-.30,.10),vec3(.70,.74,.74)),.35);d=smin(d,length(q-vec3(0.,-.90,.33))-.17,.38);
 vec3 a=vec3(abs(q.x),q.yz);d=smin(d,length(a-vec3(.36,-.34,.50))-.31,.22);d=smax(d,-(length(a-vec3(.37,.10,1.12))-.27),.28);d=smin(d,el(a-vec3(.35,.05,.63),vec3(.24,.20,.21)),.07);
 d=smin(d,cp2(q,vec3(0.,.08,.82),vec3(0.,-.19,.96),.040,.075),.14);d=smin(d,length(q-vec3(0.,-.215,.975))-.088,.07);d=smin(d,length(a-vec3(.080,-.235,.915))-.048,.05);
 d=smin(d,el(q-vec3(0.,-.515,.80),vec3(.17,.045,.10)),.07);d=smin(d,el(q-vec3(0.,-.60,.79),vec3(.13,.050,.10)),.07);d=smax(d,-(cp(a,vec3(0.,-.560,.915),vec3(.18,-.525,.86),.008)),.03);return d;}
float orelha(vec3 q){vec3 e=q-vec3(-.90,-.06,-.02);e.xz=rt(.5)*e.xz;float d=el(e,vec3(.12,.26,.17));return smax(d,-el(e-vec3(-.07,.02,.07),vec3(.07,.17,.10)),.06);}
vec2 fio(vec3 q,vec3 a,vec3 b,vec3 c,float r0,float r1){vec2 z=bz(q,a,b,c);float t=z.y;vec3 m=mix(mix(a,b,t),mix(b,c,t),t),tg=normalize(mix(b-a,c-b,t)),o=q-m,lat=normalize(cross(tg,vec3(0.,0.,1.)));
 float an=atan(o.z,dot(o,lat)),g=.020*sin(an*7.+t*2.)+.010*sin(an*15.-t*3.);return vec2(z.x-mix(r0,r1,t*t)*(.75+.25*sin(PI*min(t*1.6,1.)))-g,t);}
float gT;
float cabelo(vec3 q){float d=length(q-vec3(0.,.33,-.20))-1.06;
 float lim=q.z-(.30+.62*smoothstep(.30,1.15,q.y)-.42*smoothstep(.45,1.05,abs(q.x)));d=smax(d,lim,.14);d=smax(d,-(q.y+.55),.2);
 float g=atan(q.z+.25,length(q.xy-vec2(0.,.2)));d-=.022*sin(g*30.+q.x*2.)+.010*sin(g*67.-q.y*3.);
 vec2 k;
#define F(a,b,c,r,s) k=fio(q,a,b,c,r,s);d=smin(d,k.x,.045);
 F(vec3(.12,1.14,.50),vec3(-.70,1.14,.86),vec3(-1.02,.22,.30),.19,.11)
 F(vec3(.12,1.14,.48),vec3(.80,1.06,.84),vec3(1.04,.18,.26),.20,.12)
 
#undef F
#define F(a,b,c,r,s) k=fio(q,a,b,c,r,s);d=smin(d,k.x,.10);
 F(vec3(.10,1.22,.25),vec3(-.95,1.30,.50),vec3(-1.18,.20,-.02),.22,.16)
 F(vec3(.10,1.22,.22),vec3(.95,1.22,.50),vec3(1.16,.25,.0),.22,.15)
 F(vec3(1.02,.45,.20),vec3(1.16,-.15,.22),vec3(.98,-.72,.05),.17,.05)
 d=smax(d,-(length((q-vec3(-.93,-.06,.10))*vec3(1.,.8,1.))-.24),.06);
 q.xy+=vec2(.075,-.05)*sin(dot(q.xy,vec2(1.2,3.6))+q.z*2.)*smoothstep(-.9,-1.5,q.x+q.y*.25);
 F(vec3(-.95,.75,-.25),vec3(-1.75,.15,-.10),vec3(-1.30,-1.45,.05),.40,.27)
 F(vec3(-.70,.95,-.45),vec3(-2.10,.25,-.25),vec3(-1.80,-2.05,.0),.40,.20)
 F(vec3(-1.35,-.55,-.05),vec3(-1.45,-1.20,.25),vec3(-1.80,-2.45,.10),.28,.07)
 F(vec3(-1.05,-.25,-.15),vec3(-1.25,-.95,.10),vec3(-1.02,-1.75,.10),.24,.08)
 F(vec3(-1.75,-.85,-.1),vec3(-2.05,-1.55,.10),vec3(-2.25,-2.50,.05),.22,.05)
 return d;}
float mao(vec3 p){vec3 o=vec3(.135,-.765,.50);float d=el((p-o),vec3(.10,.125,.055));vec3 q=p-o;q.xy=rt(.30)*q.xy;
 for(int i=0;i<4;i++){float f=float(i)-1.5;vec3 a=vec3(f*.047,.07,.0),b=vec3(f*.050,.17-.012*f*f,-.005),c=vec3(f*.047,.255-.018*f*f,-.045);d=smin(d,min(cp(q,a,b,.027),cp(q,b,c,.024)),.022);}
 d=smin(d,cp2(p,o+vec3(-.07,-.03,.02),o+vec3(-.115,.075,.03),.032,.024),.03);return d;}
vec2 pessoa(vec3 p){vec3 q=cab(p);float b=resp()*.020;q.y-=b*.6;
 vec2 r=vec2(cabeca(q)*HS,1.);r=U(r,vec2(orelha(q)*HS,1.));
 r.x=smin(r.x,cp(p,vec3(-.32,-.55,.02),vec3(-.62,-.72,.08),.115),.08);
 r=U(r,vec2(cabelo(q)*HS*.8,2.));
 float br=smin(cp2(p,vec3(-.50,-.70+b,.62),vec3(-.20,-.93,.86),.100,.080),cp2(p,vec3(-.20,-.93,.86),vec3(.11,-.83,.52),.078,.054),.04);r=U(r,vec2(smin(br,mao(p),.05),1.));
 float bl=smin(length((p-vec3(-.70,-.62+b*1.6,.42))*vec3(1.,1.,.9))-.235,cp2(p,vec3(-.66,-.62+b*1.6,.48),vec3(-.42,-.755+b,.70),.165,.142),.12);
 bl=smin(bl,cp(p,vec3(-.8,-.72,.35),vec3(-1.05,-.75,.9),.27),.15);bl-=.008*sin(p.x*24.+p.y*17.);vec3 dm=normalize(vec3(.37,-.2,.30));bl=smax(bl,dot(p-vec3(-.395,-.765+b,.715),dm),.03);r=U(r,vec2(bl,3.));return r;}
float almof(vec3 p,vec3 s){vec3 q=p/s;float e=pow(pow(abs(q.x),4.5)+pow(abs(q.y),4.5),1./4.5);float t=sqrt(max(1.-min(e,1.),0.));float d=max((e-1.)*min(s.x,s.y)*.8,(abs(p.z)-s.z*pow(t,.62)-.012)*.34);return d-.012*sin(p.x*9.+p.y*13.)*t-.01*sin(p.y*22.-p.x*8.)*t;}
vec2 fone(vec3 p){p-=vec3(1.33,-.80,-.12);p.xz=rt(.35)*p.xz;float d=1e3;vec3 q=p;q.x=abs(q.x);vec3 c=q-vec3(.17,.03,.0);c.xy=rt(1.35)*c.xy;d=cy(c,.135,.055,.03);float e=to(c-vec3(0.,.055,0.),.09,.042);vec3 a=p-vec3(0.,.03,-.16);float ar=length(vec2(length(a.xz*vec2(1.,.9))-.24,a.y))-.03;ar=max(ar,a.z-.08);return U(vec2(min(d,ar),9.),vec2(e,10.));}
vec2 planta(vec3 p,vec3 o,float s){p=(p-o)/s;float r=.17+.05*p.y;float v=max(cy(p-vec3(0.,.16,0.),r,.16,.02),-cy(p-vec3(0.,.32,0.),.15,.05,.01));v=min(v,cy(p-vec3(0.,.29,0.),.205,.04,.015));vec2 R=vec2(v,11.);
 for(int k=0;k<3;k++){float fk=float(k);vec3 q=p-vec3(0.,.33+.05*fk,0.);float n=9.-2.*fk,a=atan(q.z,q.x)+fk*.35,s2=2.*PI/n;a=mod(a+s2*.5,s2)-s2*.5;float l=length(q.xz);q=vec3(l*cos(a),q.y,l*sin(a));q-=vec3(.12-.03*fk,.03,0.);q.xy=rt(.55+.32*fk)*q.xy;R=U(R,vec2(el(q,vec3(.135-.02*fk,.032,.055))*.75,12.));}
 R.x*=s;return R;}
vec2 mapa(vec3 p){vec2 r=vec2(max(p.z+1.5,-(p.z+1.75)),5.);
 // janela: buraco na parede, moldura, peitoril
 vec3 w=p-vec3(.14,1.35,-1.5);float bur=bx(w,vec3(1.12,1.38,.4),.01);r.x=max(r.x,-bur);
 float mo=max(bx(w-vec3(0.,0.,.04),vec3(1.36,1.62,.10),.02),-bx(w,vec3(1.10,1.36,.4),.01));mo=min(mo,max(bx(w-vec3(0.,0.,-.04),vec3(1.14,1.40,.06),.01),-bx(vec3(abs(w.x)-.555,w.y,w.z),vec3(.505,1.33,.4),.01)));
 mo=min(mo,bx(w-vec3(0.,.36,.0),vec3(1.12,.085,.07),.015));mo=min(mo,bx(w-vec3(0.,-1.47,.16),vec3(1.52,.055,.20),.025));mo=min(mo,bx(w-vec3(0.,-1.60,.08),vec3(1.40,.085,.10),.02));r=U(r,vec2(mo,4.));
 // cabeceira
 float arco=.02-.10*p.x*p.x*.55+.0;float cb=bx(p-vec3(-.45,-.80,-1.06),vec3(1.22,.80+0.,.05),.02);cb=max(cb,(p.y-(.085-.13*pow(abs(p.x+.45),2.)))*.8);float tr=length(vec2((p.y-(.085-.13*pow(abs(p.x+.45),2.)))*.93,p.z+1.06))-.062;tr=max(tr,abs(p.x+.45)-1.22);cb=min(cb,tr);
 cb=min(cb,bx(p-vec3(.80,-.70,-1.0),vec3(.105,.86,.105),.035));cb=min(cb,bx(p-vec3(-1.72,-.70,-1.0),vec3(.105,.86,.105),.035));r=U(r,vec2(cb,6.));
 // colchao e estrado
 vec3 q=p;q.x+=.10*q.z;float cm=bx(q-vec3(-.45,-1.20,1.6),vec3(1.13,.34,2.75),.11)-.008*sin(p.z*6.+p.x*3.)*sin(p.x*5.);r=U(r,vec2(cm,7.));r=U(r,vec2(bx(q-vec3(.72,-1.62,1.6),vec3(.06,.24,2.7),.02),6.));
 vec3 a=p-vec3(.17,-.70,-.10);a.xy=rt(.22)*a.xy;a.yz=rt(.95)*a.yz;float al=almof(a,vec3(.64,.56,.21));al=smax(al,-(length((p-HC-vec3(.03,.02,.02))*vec3(1.,1.,.9))-.39),.10);r=U(r,vec2(al,8.));a=p-vec3(-1.12,-.50,-.62);a.xy=rt(-.18)*a.xy;a.yz=rt(.5)*a.yz;r=U(r,vec2(almof(a,vec3(.60,.42,.20)),8.));
 // criado mudo
 vec3 c=p-vec3(1.62,-1.02,-.42);float cr=bx(c,vec3(.68,.055,.60),.025);cr=min(cr,bx(c-vec3(.0,-.95,-.03),vec3(.60,.92,.53),.02));vec3 g=c-vec3(0.,-.42,.52);g.y=abs(g.y+.33)-.33;float gv=bx(g,vec3(.52,.28,.03),.015);cr=min(cr,gv);cr=min(cr,length(g-vec3(0.,0.,.07))-.052);r=U(r,vec2(cr,6.));
 if(p.x>.7){r=U(r,fone(p));r=U(r,planta(p,vec3(2.0,-.97,-.55),1.));}
 r=U(r,vec2(manta(p)*.62,13.));
 float bd=length(p-vec3(-.45,-.45,.35))-1.15;if(bd<r.x){r=U(r,bd>.12?vec2(bd,0.):pessoa(p));}
 r=U(r,vec2(p.y+2.2,14.));return r;}
vec3 ceu(vec3 rd,vec2 uv){float y=uv.y;vec3 n=mix(vec3(.022,.055,.135),vec3(.008,.020,.066),smoothstep(-.1,1.2,y));n+=vec3(.03,.07,.15)*exp(-3.*abs(y+.05));
 vec3 m=mix(vec3(1.35,.72,.36),vec3(.55,.62,.80),smoothstep(-.1,1.1,y));vec3 c=mix(n,m,uM);
 vec2 g=floor(uv*70.),f=fract(uv*70.)-.5;float s=step(.975,h2(g))*smoothstep(.34,.0,length(f))*.8*(.6+.4*sin(uT*PI/2.*floor(1.+3.*h2(g+3.))+9.*h2(g)));c+=s*vec3(.55,.65,.9)*(1.-uM)*smoothstep(.1,.5,y);
 // predios ao longe, com luzes acesas
 for(int k=0;k<2;k++){float fk=float(k);vec2 b=uv*vec2(9.-3.*fk,1.)+fk*4.3;float id=floor(b.x),h=.02+.20*h1(id+fk*31.)-.07*fk;if(y<h){vec3 bc=mix(vec3(.020,.045,.115),vec3(.010,.022,.060),fk);bc=mix(bc,mix(vec3(.62,.38,.30),vec3(.38,.24,.24),fk),uM);vec2 wv=vec2(fract(b.x)*5.,y*46.);vec2 wi=floor(wv),wf=fract(wv);float on=step(.72,h2(wi+id*7.1+fk*19.))*step(.25,wf.x)*step(wf.x,.75)*step(.3,wf.y)*step(wf.y,.75)*step(.5,wv.x)*step(wv.x,4.5);float pi=.75+.25*sin(uT*PI/2.+40.*h2(wi+id));c=bc+on*vec3(1.,.55,.20)*.65*pi*(1.-uM);}}
 return c;}
vec3 cor(float m,vec3 p,vec3 n,out float br,out float sss){br=.06;sss=0.;vec3 q;
 if(m<1.5){q=cab(p);br=.16;sss=1.;vec3 c=cPele;bool cb=q.z>.25&&length(q-vec3(0.,-.1,.2))<1.45&&length(p-HC)<HS*1.25;if(cb){float ax=abs(q.x);
   c=mix(c,cPele*vec3(1.08,.62,.52),.80*exp(-10.*dot(vec2(ax-.50,q.y+.30),vec2(ax-.50,q.y+.30))));c=mix(c,cPele*vec3(1.06,.70,.62),.5*exp(-26.*dot(q.xy-vec2(0.,-.24),q.xy-vec2(0.,-.24))));c=mix(c,cPele*vec3(.86,.68,.66),.45*exp(-22.*dot(vec2(ax-.36,(q.y-.08)*1.3),vec2(ax-.36,(q.y-.08)*1.3))));
   float yl=-.075+.62*(ax-.35)*(ax-.35)-.05*(ax-.35);float ab=smoothstep(.20,.15,abs(ax-.36));float li=smoothstep(.030+.012*smoothstep(.2,.5,ax),.010,abs(q.y-yl))*ab;
   for(int i=0;i<5;i++){float fx=.27+float(i)*.062;float yy=-.075+.62*(fx-.35)*(fx-.35);vec2 a=vec2(fx,yy),b=a+vec2(.045*(fx-.30)*7.+.012,-.062-.01*float(i));vec2 pa=vec2(ax,q.y)-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);li=max(li,smoothstep(.017,.006,length(pa-ba*h)+.008*h));}
   c=mix(c,vec3(.035,.018,.016),li);
   float yb=.385-.75*(ax-.36)*(ax-.36)-.10*(ax-.36);float be=(ax-.375)/.215,bt=(.066-.030*smoothstep(-.6,1.,be))*sqrt(max(1.-be*be*be*be,0.));float bw=smoothstep(bt+.006,bt-.012,abs(q.y-yb))*step(abs(be),1.);c=mix(c,cCabelo*.55,bw*.95);
   float lp=max(smoothstep(1.08,.80,length((q.xy-vec2(0.,-.520))/vec2(.185,.048))),smoothstep(1.08,.80,length((q.xy-vec2(0.,-.600))/vec2(.140,.055))));c=mix(c,cPele*vec3(.86,.40,.38),lp*.62);c=mix(c,cPele*vec3(.35,.14,.13),smoothstep(.022,.008,abs(q.y+.560-1.0*q.x*q.x))*smoothstep(.21,.17,ax)*.8);}
  return c;}
 if(m<2.5){q=cab(p);br=.55;float g=atan(q.x+.35,q.y-.1);return cCabelo*(.72+.55*n2(vec2(g*30.,q.z*2.))+.25*n2(vec2(g*70.,q.y*3.)));}
 if(m<3.5){return cBlusa*(.94+.06*n2(p.xy*60.));}
 if(m<4.5){br=.12;return madeira(abs(n.x)>.6?p.yz:(abs(p.x-.14)>1.1?p.yx:p.xy),vec3(.215,.090,.050));}
 if(m<5.5){return vec3(.16,.155,.20)*(.9+.2*fb(p.xy*5.))+.02*fb(p.xy*30.);}
 if(m<6.5){br=.16;return madeira(p.x>.68&&p.x<.93&&p.z<-.8?p.yx:(abs(n.y)>.6?p.xz:p.xy),vec3(.27,.108,.055));}
 if(m<7.5)return vec3(.56,.49,.42)*(.93+.07*fb(p.xz*7.));
 if(m<8.5)return vec3(.80,.78,.78)*mix(.28,1.,smoothstep(.40,.72,length((p-HC-vec3(-.02,-.10,0.))*vec3(1.,1.,.6))))*(.94+.06*fb(p.xy*9.));
 if(m<9.5){br=.35;return vec3(.13,.125,.135);} if(m<10.5){br=.1;return vec3(.05);}
 if(m<11.5){return vec3(.72,.60,.50);} if(m<12.5){sss=.4;return mix(vec3(.12,.30,.16),vec3(.40,.55,.30),smoothstep(-.7,-.5,p.y));}
 if(m<13.5){float w=n2(p.xz*90.)*.5+n2(p.xy*70.)*.5;return cManta*(.86+.22*w);}
 return vec3(.12,.07,.05);}
vec3 luzes(vec3 p,vec3 n,vec3 v,vec3 c,float br,float ss,float m);
vec3 fundo(vec3 ro,vec3 rd){float t=(-3.-ro.z)/rd.z;vec3 q=ro+rd*t;return ceu(rd,(q.xy-vec2(.1,.05))/2.6);}
float sombra(vec3 p,vec3 l,float mx,float k);
vec3 luzes(vec3 p,vec3 n,vec3 v,vec3 c,float br,float ss,float m){
 vec3 L1=normalize(mix(vec3(-.62,.72,.42),vec3(.35,.80,.55),uM));vec3 l2=vec3(2.6,.55,1.9)-p;float d2=length(l2);l2/=d2;vec3 L3=normalize(vec3(.05,.55,-.80));
 float w=ss*.28;float a=clamp((dot(n,L1)+w)/(1.+w),0.,1.),b=clamp((dot(n,l2)+w)/(1.+w),0.,1.),r=clamp((dot(n,L3)+.15)/1.15,0.,1.);
 float s1=a>0.?sombra(p+n*.02,L1,3.,9.):0.,s2=b>0.?sombra(p+n*.02,l2,d2,7.):0.;
 vec3 k1=mix(vec3(.36,.56,1.15)*.62,vec3(1.5,1.12,.75)*1.5,uM),k2=mix(vec3(1.35,.66,.31)*3.7,vec3(1.3,.75,.42)*2.8,uM)/(1.+.55*d2*d2),k3=mix(vec3(.22,.42,1.0)*1.3,vec3(1.6,.95,.5)*1.3,uM);
 vec3 am=mix(mix(vec3(.11,.065,.065),vec3(.075,.105,.21),.5+.5*n.y),mix(vec3(.40,.28,.20),vec3(.55,.50,.48),.5+.5*n.y),uM);
 vec3 o=c*(k1*a*mix(s1,1.,ss*.12)+k2*b*mix(s2,1.,ss*.10)+k3*r*.45+am);
 o+=c*vec3(1.,.28,.16)*ss*.10*(1.-abs(dot(n,v)));
 vec3 h1_=normalize(L1+v),h2_=normalize(l2+v);float e=mix(14.,70.,br);if(m>1.5&&m<2.5){e=26.;}
 o+=br*(k1*pow(max(dot(n,h1_),0.),e)*s1+k2*pow(max(dot(n,h2_),0.),e)*s2)*.8;float fr=pow(1.-max(dot(n,v),0.),3.5);o+=fr*mix(k1,k3,.5)*(.10+.22*br);return o;}
`;
const MESA=`
const vec3 RO=vec3(-.35,1.55,5.8),TA=vec3(0.,.02,0.);const float FO=2.55;const vec3 LP=vec3(1.30,.28,-.02);
float resp(){return 0.;}
vec3 mon(vec3 p){vec3 q=p-vec3(-.12,.30,-.42);q.xz=rt(-.10)*q.xz;return q;}
vec2 planta(vec3 p,vec3 o,float s){p=(p-o)/s;float r=.17+.05*p.y;float v=max(cy(p-vec3(0.,.16,0.),r,.16,.02),-cy(p-vec3(0.,.32,0.),.15,.05,.01));v=min(v,cy(p-vec3(0.,.29,0.),.205,.04,.015));v=min(v,cy(p-vec3(0.,.01,0.),.23,.018,.01));vec2 R=vec2(v,11.);
 for(int k=0;k<3;k++){float fk=float(k);vec3 q=p-vec3(0.,.33+.05*fk,0.);float n=9.-2.*fk,a=atan(q.z,q.x)+fk*.35,s2=2.*PI/n;a=mod(a+s2*.5,s2)-s2*.5;float l=length(q.xz);q=vec3(l*cos(a),q.y,l*sin(a));q-=vec3(.12-.03*fk,.03,0.);q.xy=rt(.55+.32*fk)*q.xy;R=U(R,vec2(el(q,vec3(.135-.02*fk,.032,.055))*.75,12.));}
 R.x*=s;return R;}
vec2 mapa(vec3 p){vec2 r=vec2(p.z+1.35,5.);
 float ms=bx(p-vec3(0.,-1.06,.15),vec3(2.6,.085,1.36),.03);ms=min(ms,bx(p-vec3(0.,-1.30,1.32),vec3(2.4,.17,.05),.02));r=U(r,vec2(ms,6.));
 vec3 q=mon(p);float m=bx(q,vec3(1.10,.86,.055),.035);m=max(m,-bx(q-vec3(0.,.02,.07),vec3(1.01,.755,.04),.008));m=min(m,bx(q-vec3(0.,0.,-.09),vec3(.7,.5,.08),.06));m=min(m,bx(q-vec3(0.,-.95,-.07),vec3(.17,.30,.04),.02));m=min(m,bx(q-vec3(0.,-1.255,.03),vec3(.55,.025,.33),.02));r=U(r,vec2(m,15.));
 vec3 bt=q-vec3(.86,-.80,.055);bt.x-=.085*clamp(round(bt.x/.085),-2.,1.);r=U(r,vec2(bx(bt,vec3(.026,.008,.008),.004),10.));r=U(r,vec2(length(q-vec3(1.035,-.80,.053))-.009,17.));
 r=U(r,vec2(bx(q-vec3(0.,.02,.028),vec3(1.02,.765,.006),.002),16.));
 r=U(r,planta(p,vec3(-1.62,-.975,.05),1.15));
 vec3 c=p-vec3(-1.13,-.975,.56);float x=max(cy(c-vec3(0.,.22,0.),.185+.01*sin(c.y*7.),.22,.035),-cy(c-vec3(0.,.30,0.),.155,.24,.02));vec3 al=c-vec3(-.215,.225,.03);al=al.xzy;x=smin(x,max(to(al*vec3(1.,1.,.85),.105,.026),-(cy(c-vec3(0.,.22,0.),.165,.25,.01))),.03);r=U(r,vec2(x,11.));r=U(r,vec2(cy(c-vec3(0.,.33,0.),.156,.01,.003),18.));
 // teclado
 vec3 t=p-vec3(.20,-.955,.92);t.xz=rt(-.07)*t.xz;t.yz=rt(-.07)*t.yz;float tb=bx(t,vec3(.93,.028,.30),.02);r=U(r,vec2(tb,15.));if(tb<.25){vec3 k=t-vec3(0.,.055,0.);vec2 s=vec2(.0925,.098);vec2 id=clamp(round((k.xz-vec2(.0,.0))/s),vec2(-9.,-2.),vec2(9.,2.));if(id.y==2.&&abs(id.x+3.)<3.5){k.x-=-3.*s.x;k.z-=2.*s.y;r=U(r,vec2(bx(k,vec3(.27,.026,.040),.012),10.));}else if(id.x!=5.){k.xz-=id*s;float pr=.012*step(.93,h2(id+floor(uT*7.5)))*0.;r=U(r,vec2(bx(k+vec3(0.,pr,0.),vec3(.039-.10*(k.y)*.1,.028,.041),.012),10.));}}
 vec3 ra=p-vec3(1.42,-.945,.72);ra.xz=rt(-.25)*ra.xz;r=U(r,vec2(max(el(ra,vec3(.135,.105,.20)),-ra.y-.03),15.));vec2 fi=bz(p,vec3(1.40,-.955,.52),vec3(1.05,-.96,.15),vec3(.72,-.96,-.55));r=U(r,vec2(fi.x-.012,10.));
 // luminaria
 vec3 b=p-vec3(1.72,-.975,-.35);float lu=min(cy(b-vec3(0.,.03,0.),.24,.035,.02),cp(b,vec3(0.,.05,0.),vec3(.0,.16,0.),.05));lu=min(lu,cp(p,vec3(1.72,-.83,-.35),vec3(1.88,.06,-.32),.022));lu=min(lu,cp(p,vec3(1.88,.06,-.32),vec3(1.58,.72,-.12),.022));lu=min(lu,min(length(p-vec3(1.88,.06,-.32))-.05,length(p-vec3(1.72,-.83,-.35))-.055));
 vec3 cu=p-LP;vec3 ex=normalize(vec3(.32,.80,-.12));float h=dot(cu,ex);float rr=length(cu-ex*h);float R=.30*sqrt(max(1.-pow(clamp(h/.40,0.,1.),2.),0.));float ca=max(abs(length(vec2(rr,max(h,0.)*.78))-.30)-.012,-h);lu=min(lu,ca*.8);lu=min(lu,cp(p,LP+ex*.34,LP+ex*.52,.085));lu=min(lu,cp(p,LP+ex*.50,vec3(1.58,.72,-.12),.03));r=U(r,vec2(lu,19.));r=U(r,vec2(length(p-LP-ex*.08)-.10,20.));
 return r;}
vec3 cor(float m,vec3 p,vec3 n,out float br,out float sss){br=.05;sss=0.;
 if(m<5.5)return vec3(.60,.37,.25)*(.88+.2*fb(p.xy*3.))+.05*(fb(p.xy*vec2(18.,26.))-.5);
 if(m<6.5){br=.18;float pl=floor((p.z+.02)*1.9);vec3 c=madeira(vec2(p.x*.7+pl*3.7,(abs(n.y)>.5?p.z:p.y)*.9+pl),vec3(.27,.118,.058));return c*(1.-.5*smoothstep(.02,.0,abs(fract((p.z+.02)*1.9)-.0))*step(.5,n.y));}
 if(m<10.5){br=.30;return vec3(.040,.040,.044);} 
 if(m<11.5){br=.25;return vec3(.72,.58,.45)*(.88+.2*fb(p.xy*14.));}
 if(m<12.5){sss=.4;return mix(vec3(.14,.32,.16),vec3(.42,.58,.32),smoothstep(-.62,-.38,p.y));}
 if(m<15.5){br=.28;return vec3(.060,.062,.068);}
 if(m<16.5){br=.5;return vec3(.012,.014,.016);}
 if(m<17.5)return vec3(.2,1.4,.5); if(m<18.5){br=.6;return vec3(.09,.035,.015);}
 if(m<19.5){br=.45;return cAbajur*(p.y<-.6?.85:1.);} return vec3(4.,2.7,1.2);}
vec3 fundo(vec3 ro,vec3 rd){return vec3(.05);}
float sombra(vec3 p,vec3 l,float mx,float k);
vec3 luzes(vec3 p,vec3 n,vec3 v,vec3 c,float br,float ss,float m){if(m>19.5)return c*mix(1.,.5,uM);if(m>16.5&&m<17.5)return c;
 vec3 bp=LP+vec3(-.10,-.10,.10);vec3 l=bp-p;float d=length(l);l/=d;vec3 L1=normalize(mix(vec3(-.55,.75,.75),vec3(-.70,.62,.55),uM));
 float a=max(dot(n,l),0.),b=max(dot(n,L1),0.);float s=a>0.?((m>18.5&&m<19.5&&p.y>LP.y-.05)?.0:sombra(p+n*.02,l,d-.36,10.)):0.;float cone=smoothstep(-.25,.45,dot(-l,normalize(vec3(-.42,-.85,.25))));
 float s2=b>0.?sombra(p+n*.02,L1,4.,6.):0.;vec3 k1=vec3(1.9,.88,.38)*2.5*mix(1.,.35,uM)/(1.+1.15*d*d)*(.10+.90*cone),k2=mix(vec3(.55,.42,.42)*.85,vec3(1.7,1.12,.66)*1.45,uM);
 vec3 am=mix(vec3(.17,.105,.085),vec3(.26,.19,.17),.5+.5*n.y)*mix(1.,1.8,uM);
 vec3 o=c*(k1*a*s*2.2+k2*b*s2+am);
 if(m>4.&&m<5.5)o+=c*vec3(1.6,.75,.30)*1.1*exp(-1.5*length((p.xy-vec2(1.25,-.05))*vec2(1.,.8)));
 // tela acesa ilumina a mesa e o teclado
 vec3 t=vec3(-.1,.1,-.1)-p;float dt=length(t);o+=c*vec3(.55,.30,.22)*.55*max(dot(n,t/dt),0.)/(1.+dt*dt)*step(.0,p.z+.3);
 vec3 h=normalize(l+v),h_=normalize(L1+v);float e=mix(16.,110.,br);o+=br*(k1*pow(max(dot(n,h),0.),e)*s+k2*.7*pow(max(dot(n,h_),0.),e)*s2);o+=pow(1.-max(dot(n,v),0.),4.)*vec3(.5,.28,.18)*(.10+.4*br);return o;}
`;
const FIM=`
float sombra(vec3 p,vec3 l,float mx,float k){float r=1.,t=.03;for(int i=0;i<34;i++){float d=mapa(p+l*t).x;r=min(r,k*d/t);t+=clamp(d,.025,.22);if(r<.01||t>mx)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*mapa(p+k.xyy*e).x+k.yyx*mapa(p+k.yyx*e).x+k.yxy*mapa(p+k.yxy*e).x+k.xxx*mapa(p+k.xxx*e).x);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.012+.062*float(i);o+=(h-mapa(p+n*h).x)*s;s*=.78;}return clamp(1.-1.15*o,0.,1.);}
vec4 cena(vec2 px,out vec3 N){vec2 uv=(2.*px-uR)/uR.y;vec3 f=normalize(TA-RO),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f),rd=normalize(uv.x*r+uv.y*u+FO*f);
 float t=3.2;vec2 h=vec2(1.,-1.);bool ok=false;for(int i=0;i<170;i++){h=mapa(RO+rd*t);if(h.x<.0006*t){ok=true;break;}t+=h.x*.88;if(t>11.)break;}
 if(t<9.&&h.x<.03)ok=true;N=vec3(0);if(!ok)return vec4(fundo(RO,rd),20.);vec3 p=RO+rd*t,n=nor(p,.0012*t*.6);N=n;float br,ss;vec3 c=cor(h.y,p,n,br,ss);float a=ao(p,n);vec3 o=luzes(p,n,-rd,c,br,ss,h.y)*mix(vec3(a),vec3(sqrt(a)),ss*.6);return vec4(o,t+h.y*.0);}
vec3 tom(vec3 c){c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(b[i.y*4+i.x])+.5)/16.-.5;}
void main(){vec2 px=gl_FragCoord.xy+uO;vec3 N;
 if(uP<.5){vec3 s=vec3(0);s+=tom(cena(px+vec2(-.25,-.12),N).rgb);s+=tom(cena(px+vec2(.25,.12),N).rgb);s*=.5;O=vec4(s+(h2(px)-.5)/255.,1);return;}
 // pixel art: um pixel grande por amostra, contorno escuro na quina, poucos tons com trama
 vec4 c=cena(px,N);vec3 a,b;vec4 e=cena(px+vec2(1,0),a),g=cena(px+vec2(0,1),b);float dz=max(c.w-e.w,c.w-g.w),dz2=max(e.w-c.w,g.w-c.w);float ed=smoothstep(.10,.22,dz2)*.0+smoothstep(.09,.2,dz);float cr=smoothstep(.35,.8,max(1.-dot(N,a),1.-dot(N,b)));
 vec3 s=tom(c.rgb);s*=1.-.42*ed;s*=1.+.16*cr*(1.-ed);float L=dot(s,vec3(.3,.59,.11));s=mix(vec3(L),s,1.18);float q=13.;s=floor(s*q+.5+bay(px)*.75)/q;O=vec4(clamp(s,0.,1.),1);}
`;
const hex=h=>{h=h.replace('#','');return[0,2,4].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2))};
function cena3d(cv,o){const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});if(!gl)throw new Error('Este navegador nao tem WebGL2');
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error('shader: '+gl.getShaderInfoLog(x));return x};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,COMUM+(o.cena=='mesa'?MESA:QUARTO)+FIM));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(p));gl.useProgram(p);gl.bindVertexArray(gl.createVertexArray());
 const u=n=>gl.getUniformLocation(p,n),c=Object.assign({cabelo:'#6b3a26',pele:'#f0b48c',blusa:'#d9a9b8',manta:'#c4ad88',abajur:'#d98a1e'},o.cores||{});
 gl.uniform2f(u('uR'),cv.width,cv.height);gl.uniform1f(u('uP'),o.estilo=='pixel'?1:0);for(const[k,n]of[['cabelo','cCabelo'],['pele','cPele'],['blusa','cBlusa'],['manta','cManta'],['abajur','cAbajur']])gl.uniform3fv(u(n),hex(c[k]));
 // desenha em blocos, pra nunca travar a placa de video
 return(t,m=0)=>{gl.uniform1f(u('uT'),t);gl.uniform1f(u('uM'),m);gl.uniform2f(u('uO'),0,0);gl.enable(gl.SCISSOR_TEST);gl.viewport(0,0,cv.width,cv.height);const B=o.estilo=='pixel'?4096:260;for(let y=0;y<cv.height;y+=B)for(let x=0;x<cv.width;x+=B){gl.scissor(x,y,B,B);gl.drawArrays(gl.TRIANGLES,0,3);gl.flush()}gl.finish();const z=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,z)}}

// os 4 cantos da tela do monitor dentro da imagem da mesa (0 a 1), pra encaixar a tela animada
function cantosTela(){const RO=[-.35,1.55,5.8],TA=[0,.02,0],F=2.55,sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],un=a=>{const l=Math.sqrt(dot(a,a));return a.map(v=>v/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const f=un(sub(TA,RO)),r=un(cr(f,[0,1,0])),u=cr(r,f),c=Math.cos(-.10),s=Math.sin(-.10);
 return[[-1.005,.77],[1.005,.77],[1.005,-.73],[-1.005,-.73]].flatMap(([x,y])=>{const z=.036,p=[c*x-s*z-.12,y+.30,s*x+c*z-.42],d=sub(p,RO),k=F/dot(d,f);return[(dot(d,r)*k/.75+1)/2,(1-dot(d,u)*k)/2]})}
