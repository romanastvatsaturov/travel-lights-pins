

import { ownSeam, ownGL, fillAmount, PASS, SKIN_GLOW } from './pass.js';
const LIGHTS = true;













const HLW = typeof location !== 'undefined' && /[?&]hl=4096\b/.test(location.search) ? 4096 : 2048, HLH = HLW / 2, HLURL = HLW === 4096 ? './hl6.webp' : './hl6-2048.webp';






const LTG = (typeof location !== 'undefined' && +(/[?&]ltg=([\d.]+)/.exec(location.search) || [])[1]) || 2.0;
const LTFIX = HLW === 2048 ? `Lc*=1.+${(LTG - 1).toFixed(3)}*(1.-clamp(log2(max(sqrt(fwidth(us)*4096.*fwidth(v)*2048.),1e-6)),0.,1.));` : '';
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';





const fsSrc = (SK) => `#extension GL_OES_standard_derivatives : enable
precision highp float;
${SK ? 'uniform float uOcean;uniform vec3 uGlow;\n' : ''}uniform float uLit;
uniform vec2 uC;uniform vec2 uO;uniform float uR;uniform vec4 uRot;uniform float uH;uniform float uS;
uniform sampler2D uBase;uniform sampler2D uAt;uniform sampler2D uTab;uniform sampler2D uAt2;uniform sampler2D uTab2;uniform sampler2D uOB;
uniform float uSel;uniform vec4 uIgn;uniform float uIgA;
uniform sampler2D uHL;uniform sampler2D uPK;uniform vec4 uPk;uniform float uPh;uniform float uHw;uniform float uNt;uniform float uBk;uniform float uBx;uniform float uBro;uniform float uCo;uniform float uDbg;
uniform float uLt;uniform vec4 uLtP;uniform float uBe;uniform float uK;uniform float uFr;uniform float uDw;uniform float uDw2;uniform vec2 uIce;uniform vec2 uIg;uniform float uBs;uniform float uBs2;uniform float uP;uniform float uBv;
uniform vec3 uAc;uniform vec3 uAcD;uniform vec3 uAcL;uniform vec3 uAcE;uniform vec3 uAcS;uniform float uFl;
uniform float uCv;uniform float uDim;uniform vec4 uSm;uniform float uOS;uniform float uMap;uniform vec2 uMC;uniform vec2 uMY;uniform float uML;
struct F{float land;float lake;float own;float sel;float ign;float dif;float gl;float gw;float ln;float id;float sd;float tc;};
F zero(){return F(0.,0.,0.,0.,0.,0.,0.,0.,0.,0.,0.,0.);}


vec3 unA(vec4 c){ float v=floor(c.a*255.+.5), id=floor(c.r*255.+.5); float vis=mod(v,2.), wi=mod(floor(v/2.),2.), dm=mod(floor(v/4.),2.);
  float ig=max(max(step(abs(id-uIgn.x),.5),step(abs(id-uIgn.y),.5)),max(step(abs(id-uIgn.z),.5),step(abs(id-uIgn.w),.5)))*step(.5,id);
  return vec3(max(max(vis*(1.-uP),wi*uP),dm*.25*(1.-uP))*(1.-ig*uIgA), step(abs(id-uSel),.5)*step(.5,id), ig); }
vec2 unB(float b,float dt,float L){ if(dt<.5) return vec2(b,L*2.-1.); float v=floor(b*255.+.5), q=floor(v/8.); return vec2((v-q*8.)/7.,clamp((q-15.5)*.5,-1.,1.)); }
void acc(vec4 c,float w,float idn,float dt,inout F f,inout vec4 s){
  float T=step(.5/255.,c.r), K=T*step(254.5/255.,c.g), L=T-K;
  vec3 o=unA(c); vec2 bb=unB(c.b,dt,L);
  f.land+=w*L; f.lake+=w*K; f.own+=w*o.x; f.sel+=w*o.y; f.ign+=w*o.z; f.dif+=w*step(.5/255.,abs(c.r-idn)); f.ln+=w*bb.x; f.sd+=w*bb.y; f.tc+=w*T;
  s.x+=w*L; s.y+=w*L*c.g; s.z+=w*(1.-L); s.w+=w*(1.-L)*mix(c.g,1.,K);
}
F fin(F f,vec4 s,float idn,float dt){f.gl=s.x>.001?s.y/s.x:.5; f.gw=s.z>.001?s.w/s.z:1.; ${SK ? `f.id=idn; if(dt>.5&&f.land>.0001&&f.land<.9999) f.land=clamp(.5+.5*f.sd,0.,1.); return f;}` : `f.id=idn; if(dt>.5) f.land=clamp(.5+.5*f.sd,0.,1.); return f;}`}
F quad(sampler2D T,vec2 px,vec2 lo,vec2 hi,vec2 org,vec2 asz,float dt){
  vec2 p=px-.5; vec2 i0=floor(p); vec2 f=p-i0;
  vec2 a=clamp(i0,lo,hi), b=clamp(i0+1.,lo,hi);
  vec4 c00=texture2D(T,(org+vec2(a.x,a.y)+.5)/asz), c10=texture2D(T,(org+vec2(b.x,a.y)+.5)/asz);
  vec4 c01=texture2D(T,(org+vec2(a.x,b.y)+.5)/asz), c11=texture2D(T,(org+vec2(b.x,b.y)+.5)/asz);
  float idn=f.x<.5?(f.y<.5?c00.r:c01.r):(f.y<.5?c10.r:c11.r);
  F r=zero(); vec4 s=vec4(0.);
  if(c00.r==c10.r&&c00.r==c01.r&&c00.r==c11.r){
    vec4 w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
    vec4 G=vec4(c00.g,c10.g,c01.g,c11.g); vec3 o=unA(c00);
    float T=step(.5/255.,c00.r); vec4 K=T*step(254.5/255.,G); float lk=dot(w,K);
    vec2 b0=unB(c00.b,dt,T-K.x),b1=unB(c10.b,dt,T-K.y),b2=unB(c01.b,dt,T-K.z),b3=unB(c11.b,dt,T-K.w);
    r.land=T-lk; r.lake=lk; r.own=o.x; r.sel=o.y; r.ign=o.z; r.dif=0.; r.ln=dot(w,vec4(b0.x,b1.x,b2.x,b3.x)); r.sd=dot(w,vec4(b0.y,b1.y,b2.y,b3.y)); r.tc=T;
    float sl=dot(w,T-K); r.gl=sl>.001?dot(w*(T-K),G)/sl:.5;
    float wo=dot(w,1.-T+K); r.gw=wo>.001?dot(w*(1.-T+K),mix(G,vec4(1.),K))/wo:1.; ${SK ? `r.id=idn; if(dt>.5&&r.land>.0001&&r.land<.9999) r.land=clamp(.5+.5*r.sd,0.,1.); return r;` : `r.id=idn; if(dt>.5) r.land=clamp(.5+.5*r.sd,0.,1.); return r;`}
  }
  acc(c00,(1.-f.x)*(1.-f.y),idn,dt,r,s); acc(c10,f.x*(1.-f.y),idn,dt,r,s); acc(c01,(1.-f.x)*f.y,idn,dt,r,s); acc(c11,f.x*f.y,idn,dt,r,s);
  return fin(r,s,idn,dt);
}

F quad9(sampler2D T,vec2 px,vec2 lo,vec2 hi,vec2 org,vec2 asz){
  vec2 ic=floor(px); vec2 f=px-ic-.5;
${SK ? `  vec2 bq=max(.25-abs(f),vec2(0.)); bq*=bq; vec2 l=max(-f,vec2(0.))+bq, rr=max(f,vec2(0.))+bq, m=1.-l-rr;
  vec3 wx=vec3(l.x,m.x,rr.x), wy=vec3(l.y,m.y,rr.y);` : `  vec3 wx=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)), wy=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));`}
  float idn=texture2D(T,(org+clamp(ic,lo,hi)+.5)/asz).r;
  F r=zero(); vec4 s=vec4(0.);
  for(int j=0;j<3;j++){ for(int i=0;i<3;i++){
    float w=(i==0?wx.x:i==1?wx.y:wx.z)*(j==0?wy.x:j==1?wy.y:wy.z);
    vec4 c=texture2D(T,(org+clamp(ic+vec2(float(i)-1.,float(j)-1.),lo,hi)+.5)/asz);
    acc(c,w,idn,1.,r,s);
  }}
  return fin(r,s,idn,1.);
}
F mixF(F a,F b,float t){
  F r; r.land=mix(a.land,b.land,t); r.lake=mix(a.lake,b.lake,t); r.own=mix(a.own,b.own,t); r.sel=mix(a.sel,b.sel,t); r.ign=mix(a.ign,b.ign,t);
  r.dif=mix(a.dif,b.dif,t); r.gl=mix(a.gl,b.gl,t); r.gw=mix(a.gw,b.gw,t); r.ln=mix(a.ln,b.ln,t); r.sd=mix(a.sd,b.sd,t); r.tc=mix(a.tc,b.tc,t); r.id=t>.5?b.id:a.id; return r;
}
float sat(float x){return clamp(x,0.,1.);}

float seamCov(float w,float lnM,float dpx,float dif,float mag,float S){ return mix(sat(lnM*w/1.2),(1.-smoothstep(w*S*.5-.5,w*S*.5+.5,dpx))*step(.12,dif),mag); }
float iso(float v,float fw){return smoothstep(.5-fw*.7,.5+fw*.7,v);}



float rlf(float s,float lo,float hi){ return clamp(s,-lo,hi); }

vec3 knee(vec3 c){ float m=max(c.r,max(c.g,c.b)); if(m<=.86) return c; float t=.86+.1*(1.-exp(-(m-.86)/.1)); return c*(t/m); }
void main(){
  vec2 fc=vec2(gl_FragCoord.x, uH-gl_FragCoord.y)/uS+uO;
  vec2 q0=vec2((fc.x-uC.x)/uR, -(fc.y-uC.y)/uR);



  float rho=length(q0); float u, v, aaM=1.; vec2 ql; float zl;
  if(uMap>.5){



    float X=q0.x+uMC.x, Y=q0.y+uMC.y;
    if(abs(X)>3.1415927||Y>uMY.x||Y<uMY.y) discard;
    float p=Y; for(int i=0;i<4;i++){ float p2=p*p; p-=(p*(1.0148+p2*p2*(.23185+p2*(-.14499+.02406*p2)))-Y)/(1.0148+p2*p2*(1.15925+p2*(-1.01493+.21654*p2))); }
    u=fract((X+uML)/6.2831853+.5); v=clamp(.5-p/3.1415927,0.,1.);
    ql=vec2(0.); zl=1.;
    aaM=clamp(min(min(3.1415927-abs(X),uMY.x-Y),Y-uMY.y)*uR*uS,0.,1.);
  } else {
  float a;
  if(uCv>1e-3){ float cr=uCv*rho; if(cr>=1.) discard; a=asin(cr)/uCv; } else a=rho;
  if(a>=3.1) discard;
  vec2 qd=rho>1e-7?q0/rho:vec2(0.);
  vec2 q=qd*sin(a); float z=cos(a);
  ql=q0*uCv; zl=sqrt(max(0.,1.-dot(ql,ql)));
  float c0=uRot.x,s0=uRot.y,cp=uRot.z,sp=uRot.w;
  float Z=cp*q.y+sp*z, W=-sp*q.y+cp*z;
  float X=W*c0-q.x*s0, Y=W*s0+q.x*c0;
  u=fract(atan(Y,X)/6.2831853+0.5); v=clamp(0.5-asin(clamp(Z,-1.,1.))/3.1415927,0.,1.);
  }

  float dw2=0.; vec2 bt2=vec2(u*18.,v*9.); vec2 bi2=min(floor(bt2),vec2(17.,8.)); vec4 tb2=vec4(0.);
  if(uDw2>.001){ tb2=texture2D(uTab2,(bi2+.5)/vec2(18.,9.)); dw2=uDw2*tb2.g; }
  vec2 bt=vec2(u*6.,v*3.); vec2 bi=min(floor(bt),vec2(5.,2.));
  vec2 tp=vec2(u*4096.,v*2048.), tdx=dFdx(tp)*.3, tdy=dFdy(tp)*.3;
  if(abs(tdx.x)>2048.) tdx=vec2(0.); if(abs(tdy.x)>2048.) tdy=vec2(0.);
  F f=zero();
  if(dw2<.999){
    vec4 tb=uDw>.001?texture2D(uTab,(bi+.5)/vec2(6.,3.)):vec4(0.);
    float dw=uDw*tb.g;
    if(dw<.999){
      f=quad(uBase,vec2(u*4096.,v*2048.),vec2(-1.,0.),vec2(4096.,2047.),vec2(0.),vec2(4096.,2048.),0.);




      if(uDw<.999&&f.ln>.002){
        vec2 dx=tdx, dy=tdy; float lm=f.ln;
        lm=max(lm,texture2D(uBase,(floor(tp+dx+dy)+.5)/vec2(4096.,2048.)).b); lm=max(lm,texture2D(uBase,(floor(tp-dx-dy)+.5)/vec2(4096.,2048.)).b);
        lm=max(lm,texture2D(uBase,(floor(tp+dx-dy)+.5)/vec2(4096.,2048.)).b); lm=max(lm,texture2D(uBase,(floor(tp-dx+dy)+.5)/vec2(4096.,2048.)).b);
        f.ln=mix(f.ln,lm,(1.-uDw)*(1.-smoothstep(2.,4.,max(length(tdx),length(tdy))/.3)));
      }
    }
    if(dw>.002){
      float sl=floor(tb.r*255./64.+.5); vec2 org=vec2(mod(sl,2.),floor(sl/2.))*2048.;
      vec2 lp=(bt-bi)*2048.;
      F d;
      if(uBs>.5) d=quad9(uAt,lp,vec2(0.),vec2(2047.),org,vec2(4096.));
      else d=quad(uAt,lp,vec2(0.),vec2(2047.),org,vec2(4096.),1.);
      if(dw<.999) f=mixF(f,d,dw); else f=d;
    }
  }
  if(dw2>.002){
    float sl2=floor(tb2.r*255./64.+.5); vec2 org2=vec2(mod(sl2,2.),floor(sl2/2.))*2048.;
    vec2 lp2=(bt2-bi2)*2048.;
    F d2;
    if(uBs2>.5) d2=quad9(uAt2,lp2,vec2(0.),vec2(2047.),org2,vec2(4096.));
    else d2=quad(uAt2,lp2,vec2(0.),vec2(2047.),org2,vec2(4096.),1.);
    if(dw2<.999) f=mixF(f,d2,dw2); else f=d2;
  }


  float lat=90.-v*180., lon=u*360.-180.;
  float u2=fract(u+.5)-.5; float us=fwidth(u)>fwidth(u2)+.01?u2:u;
${SK ? `  float hm=0., bro=0., Lc=0., icm=0., high=0., ridges=0.;` : `  float hm=0., bro=0., Lc=0., icm=0., ridges=0.;`}

  if(uHw>.001){
    vec4 hx=texture2D(uHL,vec2(us,v));
    float n0=hx.r*255.-128.; hm=n0*abs(n0)*(n0<0.?11500./16384.:9000./16129.);

    bro=(hx.g*255.-128.)/127.*uHw*uBro;
${SK ? `    high=sat(n0*.014)*uHw*(.48+.52*uBro); ridges=(hx.g*255.-128.)/127.*uHw;
` : `    ridges=(hx.g*255.-128.)/127.*uHw;
`}    icm=hx.a;
    ${LIGHTS ? 'Lc=hx.b*uHw*uLt;' + LTFIX : ''}
  }

  float pw=0., hp=0., snowSlope=0., crest=0., iceSlope=0.;
  if(uPk.w>.001){
    vec2 pp=vec2(lon-uPk.x,-(lat-uPk.y))/(2.*uPk.z)+.5;

${SK ? `    vec2 gp=(pp-.5)*2.; pw=uPk.w*(1.-smoothstep(.12,.99,mix(dot(gp,gp),dot(gp*gp,gp*gp),.46)));   // SK: край — между кругом и квадратом, шире растушёвка` : `    float gap=length((pp-.5)*2.);
    pw=uPk.w*(1.-smoothstep(.50,.97,gap));`}
    vec2 pc=clamp(pp,vec2(.5/1024.),vec2(1.-.5/1024.));
    float psh=texture2D(uPK,vec2(pc.x,pc.y*.5)).r; hp=texture2D(uPK,vec2(pc.x,.5+pc.y*.5)).r*uPh;
    pw*=step(.5,f.land+f.lake);
${SK ? `
    vec2 hu=vec2(pc.x,.5+pc.y*.5), dd=vec2(2./1024.,2./2048.);
    float se=texture2D(uPK,clamp(hu+dd,vec2(.001,.501),vec2(.999))).r*uPh, nw=texture2D(uPK,clamp(hu-dd,vec2(.001,.501),vec2(.999))).r*uPh;
    float cv=hp-.5*(se+nw); crest=pw*cv/(75.+abs(cv)); snowSlope=pw*(se-nw)/(280.+abs(se-nw));
    f.gl=mix(f.gl,psh,pw*.77);
  }
  if(uK>12.&&uHw>.001){ vec2 hd=vec2(1./4096.,1./2048.); float de=255.*(texture2D(uHL,vec2(us,v)+hd).r-texture2D(uHL,vec2(us,v)-hd).r);
    iceSlope=de/(13.+abs(de))*smoothstep(12.,32.,uK)*uHw; }
` : `
    vec2 hu=vec2(pc.x,.5+pc.y*.5), dd=vec2(2./1024.,2./2048.);
    float se=texture2D(uPK,clamp(hu+dd,vec2(.001,.501),vec2(.999))).r*uPh, nw=texture2D(uPK,clamp(hu-dd,vec2(.001,.501),vec2(.999))).r*uPh;
    float cv=hp-.5*(se+nw); crest=pw*cv/(75.+abs(cv)); snowSlope=pw*(se-nw)/(280.+abs(se-nw));
    f.gl=mix(f.gl,psh,pw);
  }
  if(uK>12.&&uHw>.001){ vec2 hd=vec2(1./4096.,1./2048.); float de=255.*(texture2D(uHL,vec2(us,v)+hd).r-texture2D(uHL,vec2(us,v)-hd).r);
    iceSlope=de/(13.+abs(de))*smoothstep(12.,32.,uK)*uHw; }
`}
  float iceId=(abs(f.id*255.-uIce.x)<.5||abs(f.id*255.-uIce.y)<.5)?1.:0.;
  float ice=max(smoothstep(.30,.70,icm)*uHw,iceId*(1.-uHw));
${SK ? `
  float graphite=uOcean, azure=1.-uOcean;
  float side=ql.y*.72-ql.x*.69; float sun=sat(.49+.51*side);
  float bright=sat(.09+.84*zl+.39*side);
  float limb=1.-zl;
  float shadow=(.54+.46*bright)*(1.-.5*limb*limb);   // SK: край шара темнеет сильнее — объём` : `  float sun=sat(.49+.51*(ql.y*.72-ql.x*.69));
  float bright=sat(.17+.85*zl+.48*ql.y-.35*ql.x);
  float limb=1.-zl;
  float shadow=(.49+.51*bright)*(1.-.3*limb*limb);`}
  f.own=min(f.own,f.land+f.lake); f.sel=min(f.sel,f.land+f.lake); f.ign=min(f.ign,f.land+f.lake);
  float fl=max(fwidth(f.land),1e-4), fo=max(fwidth(f.own),1e-4), fs=max(fwidth(f.sel),1e-4), fk=max(fwidth(f.lake),1e-4), fi=max(fwidth(f.ign),1e-4);
  float lm=iso(f.land,fl), om=iso(f.own,fo), sm=iso(f.sel,fs), km=iso(f.lake,fk), im=iso(f.ign,fi);
  float coast=1.-smoothstep(0.,1.1,abs(f.land-.5)/fl);
  float fd=max(fwidth(f.dif),1e-4); float bord=(1.-smoothstep(0.,1.1,(.5-f.dif)/fd))*step(.12,f.dif);
  float mag=sat(1.-max(fwidth(u*12288.),fwidth(v*6144.)));
  float edgeOwn=1.-smoothstep(0.,1.1,abs(f.own-.5)/fo);




  float t=f.gw;
  ${SK ? `if(uHw>.001){ float dp=lm<.5&&km<.5?max(-hm,0.):0.;` : `if(uHw>.001){ float dp=max(-hm,0.);`} float td=1.-.2*sat(dp/200.)-.45*sat((dp-200.)/2300.)-.25*sat((dp-2500.)/2500.)-.1*sat((dp-5000.)/2000.); ${SK ? `t=mix(t,td,uHw*(1.-.92*smoothstep(5.,19.,uK))); }` : `t=mix(t,td,uHw*(1.-.85*smoothstep(9.,24.,uK))); }`}
${SK ? `





  float ovw=1.-smoothstep(5.,12.,uK);
  vec3 sh1=mix(vec3(16.,69.,99.),vec3(16.,62.,108.),ovw), sh2=mix(vec3(25.,101.,120.),vec3(24.,88.,132.),ovw);
  vec3 wa=mix(vec3(3.,16.,43.),vec3(5.,6.,9.),uOcean)/255.;
  wa=mix(wa,mix(vec3(6.,32.,74.),vec3(9.,11.,16.),uOcean)/255.,smoothstep(.01,.27,t));
  wa=mix(wa,mix(vec3(9.,47.,84.),vec3(14.,17.,24.),uOcean)/255.,smoothstep(.21,.56,t));
  wa=mix(wa,mix(sh1,vec3(21.,26.,36.),uOcean)/255.,smoothstep(.5,.82,t));
  wa=mix(wa,mix(sh2,vec3(32.,40.,54.),uOcean)/255.,smoothstep(.79,.99,t)*(1.-.25*smoothstep(12.,24.,uK)));
  float deep=1.-smoothstep(.15,.83,t), shelf=smoothstep(.45,.98,t);` : `

  vec3 wa=vec3(.007,.025,.074);
  wa=mix(wa,vec3(.011,.040,.108),smoothstep(.10,.20,t));
  wa=mix(wa,vec3(.016,.057,.136),smoothstep(.34,.42,t));
  wa=mix(wa,vec3(.024,.080,.158),smoothstep(.54,.62,t));
  wa=mix(wa,vec3(.040,.175,.262),smoothstep(.765,.83,t));
  { float zS=smoothstep(12.,20.,uK); wa=mix(wa,vec3(.070,.270,.350),smoothstep(mix(.90,.945,zS),.985,t)*.85*(1.-.45*zS)); }`}
  ${SK ? `wa*=1.+bro*.76*(1.-.6*smoothstep(.75,.95,t));` : `wa*=1.+bro*.70*(1.-.6*smoothstep(.75,.95,t));`}
${SK ? `  vec3 water=wa*(.55+.53*bright);
  float nightEdge=smoothstep(.32,.96,limb)*(1.-sun);
  water*=1.-azure*(.075*shelf+.17*max(bro,0.)); water+=azure*vec3(.006,.003,-.006)*shelf;
  water+=graphite*(vec3(.002,.006,.014)*(.45+.55*bright)+vec3(.019,.024,.032)*nightEdge+vec3(.047,.054,.064)*bro*(1.-.7*shelf));
  water=max(water,vec3(0.));
  float sheen=sat((-.48*ql.x+.69*ql.y+.54*zl-.73)/.27);
  water+=sheen*sheen*sun*mix(mix(vec3(.015,.033,.044),vec3(.023,.05,.077),deep),vec3(.042,.046,.054),uOcean);
  water+=uGlow*.075*limb*limb*(.45+.55*sun);   // дымка атмосферы над водой у края — цветом темы` : `  vec3 water=wa*(.56+.56*bright);
  float sheen=sat((-.48*ql.x+.69*ql.y+.54*zl-.78)/.22);
  water+=sheen*sheen*sun*vec3(.063,.07,.085)*1.4;`}
${SK ? `  float slope=(f.gl*255.-128.)*1.5;   // SK: мелкая отмывка без добавки на шаре — её гасит overview ниже` : `  float slope=(f.gl*255.-128.)*1.5*(1.+(1.-uDw)*.3);   // v304 (разбор п. 10): «мятая фольга» k 3–6 (Анатолия, Иран, Сахара) — добавка мелкой отмывки .6 → .3`}

${SK ? `

  float overview=1.-smoothstep(1.1,3.8,uK); float sl=slope*(1.-.24*overview)*.00374+.034*crest;
  float rock=1.48*sl/(1.+4.4*abs(sl)-1.75*sl);
  vec3 ground=mix(vec3(72.,66.,64.),vec3(88.,81.,78.),smoothstep(0.,.54,high))/255.;
  ground=mix(ground,vec3(118.,108.,102.)/255.,smoothstep(.42,1.,high));
  float foothill=smoothstep(.14,.86,high);
  ground+=graphite*(mix(vec3(-.028,-.014,.002),vec3(.018,.012,-.003),foothill)+(smoothstep(.16,.88,sun)-.5)*vec3(.023,.014,.003));
  rock*=1.-(.065+.06*overview)*smoothstep(.035,.22,abs(rock));
  ground=(ground+rock*vec3(.904,.882,.83))*(1.+bro*.66);` : `  vec3 ground=vec3(.235,.255,.300)+vec3(.97,.98,1.)*rlf(slope*.0031,.15,.25);
  ground*=1.+bro*.60;   // v261 (рельеф 2б, : «Б»): крупная отмывка вдвое весомее — при .30 её почти не было видно за мелкой отмывкой полей`}

${SK ? `  float hh=mix(max(hm,0.),hp,pw);
  float snl=mix(5320.,510.,smoothstep(.34,1.43,abs(lat)*.0174533))-260.*(1.-pw);
  float stp=abs(slope)/192.;
  float snow=smoothstep(snl-490.,snl+870.,hh-stp*stp*880.+(f.gl-.5)*650.)*max(uHw,pw);
  float snowM=max(ice*.94,snow*.855);
  vec3 snowC=mix(vec3(195.,218.,235.),vec3(213.,217.,225.),uOcean)/255.*(1.+clamp(slope*.0044+bro*.217,-.46,.18));

  float closeSnow=smoothstep(7.,28.,uK), relief=slope/(54.+abs(slope));
  float detail=clamp(.69*relief+.39*ridges+.17*snowSlope+.14*crest+ice*(1.-pw)*smoothstep(14.,38.,uK)*(.115*iceSlope+.13*relief+.065*ridges/(.28+abs(ridges))),-.54,.23);
  vec3 frost=mix(vec3(189.,209.,229.),vec3(202.,208.,219.),uOcean)/255.*(1.+min(detail,0.)+.48*max(detail,0.))+min(detail,0.)*vec3(.083,.027,-.046);
  snowC=mix(snowC,frost,closeSnow*.86);
  ground=mix(ground,snowC,snowM);
  float shade=smoothstep(0.,.32,-rock)*(1.-snowM);
  ground=ground*mix(vec3(1.),mix(vec3(.95,.995,1.055),vec3(.97,.98,1.014),uOcean),shade)+shade*vec3(.006,.011,.019);
  ground*=shadow*1.08; ground+=graphite*nightEdge*vec3(.018,.02,.025);` : `  float hh=mix(hm,hp,pw);
  float snl=mix(4950.,460.,smoothstep(.24,1.43,abs(lat)*.0174533))-420.*(1.-pw);
  float stp=abs(f.gl*255.-128.)/128.;
  float snow=smoothstep(snl-380.,snl+650.,hh-stp*stp*1100.+(f.gl-.5)*700.)*(uHw>.001||pw>0.?1.:0.);
  float snowM=max(ice*.94,snow*.92);
  vec3 snowC=vec3(.80,.855,.94)*(1.+clamp(slope*.0042,-.42,.20))*(1.+bro*.12);

  float closeSnow=smoothstep(7.,28.,uK), relief=slope/(54.+abs(slope));
  float detail=clamp(.69*relief+.39*ridges+.17*snowSlope+.14*crest+ice*(1.-pw)*smoothstep(14.,38.,uK)*(.115*iceSlope+.13*relief+.065*ridges/(.28+abs(ridges))),-.54,.23);
  vec3 frost=vec3(.78,.835,.92)*(1.+min(detail,0.)+.48*max(detail,0.))+min(detail,0.)*vec3(.083,.027,-.046);
  snowC=mix(snowC,frost,closeSnow*.86);
  ground=mix(ground,snowC,snowM);
  ground*=shadow*1.08;`}
  float dz=sat((log(uK)-log(30.))/log(3.));

  vec3 pig=mix(uAc,uAcD,dz);
  if(uFr>.5) pig=vec3(.918,.945,.98);
${SK ? `  float vl=1.+rlf(slope*(1.-.16*overview)*(uFr>.5?.0045:.0047)+bro*.36+high*.062,.43,.44);   // SK: сквозь заливку виден и крупный рельеф, и высота` : `  float vl=1.+rlf(slope*(uFr>.5?.0045:.0047),.34,.44);   // pO (V51): рельеф сквозь Фиолет ярче на светлых склонах, тени мягче`}
  vec3 mine=pig*vl*(.77+.245*bright)*(1.-.17*limb*limb);
${SK ? `  mine+=azure*(1.-bright)*vec3(.045,.027,.037); mine=mix(mine,vec3(.94,.94,1.)*(.62+.38*bright)*(1.+clamp(slope*.0040,-.35,.2)),snow*.42*(uFr>.5?0.:1.));
  mine*=1.+closeSnow*snowM*detail*.48; mine=mix(ground,mine,uFl*mix(1.,.82,dz));` : `  mine=mix(mine,vec3(.94,.94,1.)*(.62+.38*bright)*(1.+clamp(slope*.0040,-.35,.2)),snow*.42*(uFr>.5?0.:1.));
  mine=mix(ground,mine,uFl*mix(1.,.82,dz));`}
${SK ? `  vec3 col=lm>=1.?ground:mix(water,ground,lm);` : `  vec3 col=mix(water,ground,lm);`}
  col=mix(col,mine,om*lm);
  col=mix(col,(uFr>.5?vec3(.70,.76,.86):uAcL)*shadow*1.1,om*km*mix(.5,1.,uFl));

  float kb=1.+.4*sat((3.-uK)/1.5);




  float in4=f.tc>.9999?1.:smoothstep(.955,.995,f.land+f.lake);
  float lC=mix(sat(f.ln*(1.-in4)*2.4*mix(kb,1.,om)),coast,mag)*uCo;
  float lBd=mix(sat(f.ln*in4*2.4*mix(kb,1.,om)),bord*.8*in4,mag)*uBk*uBx*(1.-uOS*om*sat(1.-edgeOwn*2.));
${SK ? `  lC*=1.-.28*smoothstep(8.,32.,uK)*(1.-om); float lB=max(lC,lBd);
  vec3 lc=mix(mix(vec3(155.,187.,203.),vec3(206.,210.,220.),uOcean)/255.,vec3(.93,.91,1.),om); lB*=1.+.45*graphite*(1.-om);   // берег: Синий #9BBBCB, Чёрный — серебро #D6DBE4 и на 45 % заметнее (v337)` : `  float lB=max(lC,lBd);
  vec3 lc=mix(vec3(.62,.66,.78),vec3(.93,.91,1.),om);`}
  col=mix(col,lc,sat(lB*mix(.55,.82,om)*(.7+.3*sun)*mix(kb,1.,om)));




  float oo=om*lm*sat(1.-edgeOwn*2.)*uBx*(1.-uOS);
  if(oo>.001){
    float lnM=sat(f.ln*2.4), dpx=(.5-f.dif)/fd;
    float cD=seamCov(uSm.x,lnM,dpx,f.dif,mag,uS), cC=seamCov(uSm.z,lnM,dpx,f.dif,mag,uS);
    col=mix(col,uFr>.5?vec3(1.):vec3(.031,.047,.122),cD*uSm.y*(uFr>.5?.6:1.)*oo);
    col=mix(col,uFr>.5?vec3(.24,.30,.45):vec3(.98,.97,1.),cC*(uFr>.5?max(uSm.w,.9):uSm.w)*oo);
  }
  col=mix(col,uFr>.5?vec3(1.):uAcE,edgeOwn*mag*.6*mix(.35,1.,uBk));

  vec2 go=vec2(dFdx(f.own),dFdy(f.own)); float gn=length(go);
  float bwP=1.1*uS;
  if(uBe>.001&&gn>1e-5){
    float din=(f.own-.5)/gn;
    float band=om*lm*(1.-smoothstep(bwP*.55,bwP+.6,din))*(1.-uBv)*uBe;
    float face=dot(-go/gn,vec2(-.64,.77));
    col=mix(col,vec3(1.),band*sat(face*1.6)*(uFr>.5?.5:.34));
    col=mix(col,uFr>.5?vec3(.50,.58,.70):uAcS,band*sat(-face*1.6)*(uFr>.5?.35:.3));
  }

  if(uBv*uBe>.001){
    vec3 ob=texture2D(uOB,vec2(u,v)).rgb; float bf=max(max(ob.r*(1.-uP),ob.g*uP),ob.b*.25*(1.-uP));
    vec2 gb=vec2(dFdx(bf),dFdy(bf)); float gl2=length(gb);
    if(gl2>1e-5){
      float din=(bf-.5)/gl2, bw=1.6*uS;
      float band=om*lm*smoothstep(-.3,.6,din)*(1.-smoothstep(bw*.5,bw+.8,din))*uBv*uBe;
      float face=dot(-gb/gl2,vec2(-.64,.77));
      col=mix(col,vec3(1.),band*sat(face*1.6)*(uFr>.5?.5:.48));
      col=mix(col,uFr>.5?vec3(.50,.58,.70):uAcS,band*sat(-face*1.6)*(uFr>.5?.35:.34));
    }
  }
  if(uIg.x+uIg.y>.001){
    vec2 gi=vec2(dFdx(f.ign),dFdy(f.ign)); float di=abs(f.ign-.5)/max(length(gi),1e-5);
    float iline=1.-smoothstep(1.25*uS-.5,1.25*uS+.7,di);
    vec3 fr=vec3(.918,.945,.98);
    col=mix(col,fr,im*uIg.y*.45); col=mix(col,fr,iline*uIg.x);
  }
  col=mix(col,col+.08,sm); col=mix(col,vec3(1.),(1.-smoothstep(0.,1.1,abs(f.sel-.5)/fs))*.85*step(.02,f.sel)*(1.-uDim));



  if(uDim>.001){
    vec3 night=vec3(.0157,.0196,.0314);
    float lum=dot(col,vec3(.299,.587,.114));
    vec3 dl=mix(night,mix(col,vec3(lum),.4),.3);
    vec3 dw=mix(col,night,.5);
    vec3 dimmed=mix(dw,dl,lm*(1.-km));
    vec3 lift=min(col*vec3(1.26,1.29,1.37),vec3(.92));
    vec3 keepC=mix(col,lift,(1.-om)*lm);
    col=mix(col,mix(dimmed,keepC,sm),uDim);
  }

  if(uNt>.001){
${SK ? `    float night=(1.-smoothstep(-.46,.32,.32*zl+.947*side))*uNt;
    col*=1.-vec3(.57,.48,.31)*night;
    ${LIGHTS ? 'float lg=pow(sat(Lc*uLtP.y),uLtP.x); col+=vec3(1.18,.854,.483)*mix(uLtP.z*.09,1.,night)*uNt*lm*lg*(1.+om*uLtP.w*.65);' : ''}` : `    float al=ql.y*.72-ql.x*.69;
    float night=(1.-smoothstep(-.23,.275,.26*zl+.966*al))*uNt;
    col*=1.-.50*night;
    ${LIGHTS ? 'float lg=pow(sat(Lc*uLtP.y),uLtP.x); col+=vec3(.89,.638,.351)*max(night,uLtP.z*uNt)*sat(lm+f.lake)*lg*(1.+om*uLtP.w)*1.;' : ''}`}
  }

${SK ? `  col+=limb*limb*uGlow*mix(mix(.15+.85*sun,.206+.806*sun*sun,graphite),.15,uDw);   // SK: атмосфера у края — цветом темы (Синий #1A5790, Чёрный #535863)` : `  col+=vec3(.05,.14,.30)*pow(limb,1.7)*(.25+.75*sun)*(1.-uDw)*.85;
  col+=vec3(.55,.6,1.)*.22*limb*limb*(.28+sun*.27);`}
  if(uFr<.5) col=knee(col);
  col*=.26+.74*uLit;
  if(uDbg>.5) col=uDbg<1.5?vec3(Lc):uDbg<2.5?vec3(hm/5000.):vec3(.5+bro*.5);
  float aa=uMap>.5?aaM:uCv>1e-3?clamp((1.-uCv*rho)*uR*uS*1.2/uCv,0.,1.):1.;
  gl_FragColor=vec4(col*aa,aa);
}`;
const FS = fsSrc(true);



const FS_A = `precision highp float;
uniform sampler2D uSrc;uniform sampler2D uLut;uniform vec2 uOrg;uniform vec2 uSz;uniform sampler2D uG;uniform vec2 uGo;uniform float uGm;
void main(){ vec2 p=floor(gl_FragCoord.xy); vec4 c=texture2D(uSrc,(uOrg+p+.5)/uSz); float a=texture2D(uLut,vec2((c.r*255.+.5)/256.,.5)).r;
  if(uGm>.5){ float g=texture2D(uG,(uGo+p+.5)/vec2(2048.)).r; c.g=c.g>.5?1.:min(g,254./255.); }
  gl_FragColor=vec4(c.rgb,a); }`;

const FS_B = `precision highp float;
uniform sampler2D uSrc;uniform vec2 uOut;uniform vec2 uDir;uniform float uFirst;uniform vec2 uScale;
vec3 bits(vec2 p){ float v=floor(texture2D(uSrc,p).a*255.+.5); return vec3(mod(v,2.),mod(floor(v/2.),2.),mod(floor(v/4.),2.)); }
vec3 at(vec2 o){
  o.x=fract(o.x); o.y=clamp(o.y,.5/uOut.y,1.-.5/uOut.y);
  if(uFirst>.5){ vec2 t=o*vec2(4096.,2048.); return .25*(bits((t+vec2(-.5,-.5))/vec2(4096.,2048.))+bits((t+vec2(.5,-.5))/vec2(4096.,2048.))+bits((t+vec2(-.5,.5))/vec2(4096.,2048.))+bits((t+vec2(.5,.5))/vec2(4096.,2048.))); }
  return texture2D(uSrc,o*uScale).rgb; }
void main(){ vec2 p=(floor(gl_FragCoord.xy)+.5)/uOut; vec3 s=vec3(0.); float W=0.;
  for(int i=-5;i<=5;i++){ float w=exp(-float(i*i)/8.); s+=w*at(p+uDir*float(i)/uOut); W+=w; }
  gl_FragColor=vec4(s/W,1.); }`;



const FS_H = `precision highp float;uniform sampler2D uSrc;uniform sampler2D uIs;uniform float uIo;
void main(){ vec2 p=(floor(gl_FragCoord.xy)+.5)/vec2(${HLW}.,${HLH}.); gl_FragColor=vec4(texture2D(uSrc,p).rgb,uIo>.5?texture2D(uIs,p).r:0.); }`;

const STRIP = 256;





const BASE = './';






export const DISPUTED_AS = { NCY: '901' };

const DISPUTED_FI = Object.fromEntries(Object.entries(DISPUTED_AS).filter(([, v]) => v).map(([k, v]) => [v, k]));

const units = (gl, u) => { gl.uniform1i(u.uBase, 0); gl.uniform1i(u.uAt, 1); gl.uniform1i(u.uTab, 2); gl.uniform1i(u.uAt2, 5); gl.uniform1i(u.uTab2, 6); gl.uniform1i(u.uOB, 7); gl.uniform1i(u.uHL, 3); gl.uniform1i(u.uPK, 4); };
const U = ['uOcean', 'uGlow', 'uLit', 'uAc', 'uAcD', 'uAcL', 'uAcE', 'uAcS', 'uFl', 'uMap', 'uMC', 'uMY', 'uML', 'uCv', 'uDim', 'uSm', 'uOS', 'uBro', 'uBx', 'uDbg', 'uHL', 'uPK', 'uPk', 'uPh', 'uHw', 'uNt', 'uBk', 'uCo', 'uBe', 'uSel', 'uIgn', 'uIgA', 'uC', 'uO', 'uR', 'uRot', 'uH', 'uS', 'uBase', 'uAt', 'uTab', 'uAt2', 'uTab2', 'uOB', 'uK', 'uFr', 'uDw', 'uDw2', 'uIce', 'uIg', 'uBs', 'uBs2', 'uP', 'uBv', 'uLt', 'uLtP'];
export class Fields {
  constructor() {
    this.ok = false; this.ready = false; this.readyP = new Promise(r => { this._readyRes = r; }) /* v265: заставка ждёт первый уровень */; this.wait = new Set(); this.blocks = new Map(); this.slots = [null, null, null, null]; this.loading = 0;
    this.blocks2 = new Map(); this.slots2 = [null, null, null, null]; this.bins = new Map(); this.loading2 = 0;
    this.lut = new Uint8Array(256 * 4); this.lutKey = ''; this.tab = new Uint8Array(6 * 3 * 4); this.tab2 = new Uint8Array(18 * 9 * 4);
    this.gen = 1; this.baseGen = [0, 0]; this.obGen = 0; this.dlog = [];
    this.lightsOn = !/[?&]lights=0\b/.test(location.search);
    { const m = /[?&]lt=([\d.,]+)/.exec(location.search); const v = m ? m[1].split(',').map(Number) : []; this.ltP = [v[0] || 1.0, v[1] || 1.4, v[2] ?? 0.45, v[3] ?? 0.7]; }
    this.jobs = []; this.step = 1;
    try { const st = +sessionStorage.getItem('world-gstep'); if (st > 0.4 && st < 1) this.step = st; } catch { }
    try { performance.mark('w-fields0'); } catch { }
    this.init();
  }


  init() {
    try {
      const dom = document.getElementById('fields');
      const c = this.c = this.c || dom || document.createElement('canvas'); this.dom = !!dom;
      const gl = this.gl = c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: false, antialias: false, alpha: true });
      if (!gl || !gl.getExtension('OES_standard_derivatives')) return;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const prog = (fs) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); return pr; };
      const pr = this.pr = prog(FS); this.prA = prog(FS_A); this.prB = prog(FS_B); this.prH = prog(FS_H);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(pr);
      this.u = Object.fromEntries(U.map(n => [n, gl.getUniformLocation(pr, n)]));
      units(gl, this.u);

      this._prog = prog; this.prW = pr; this.uW = this.u; this.prSK = null; this.uSK = null; this.skinNow = 'g';
      this.uA = Object.fromEntries(['uSrc', 'uLut', 'uOrg', 'uSz', 'uG', 'uGo', 'uGm'].map(n => [n, gl.getUniformLocation(this.prA, n)]));
      this.uB = Object.fromEntries(['uSrc', 'uOut', 'uDir', 'uFirst', 'uScale'].map(n => [n, gl.getUniformLocation(this.prB, n)]));
      this.uH = gl.getUniformLocation(this.prH, 'uSrc'); this.uHi = gl.getUniformLocation(this.prH, 'uIs'); this.uHio = gl.getUniformLocation(this.prH, 'uIo');
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

      const px1 = new Uint8Array(4);
      this.tBase = this.mk(0); this.tAt = this.mk(1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, px1);
      this.tTab = this.mk(2); this.tLut = this.mk(3); this.tAt2 = this.mk(5); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, px1);
      this.tTab2 = this.mk(6);
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, this.tTab2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 18, 9, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.tab2);

      this.tOB = this.mk(7, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2048, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      this.fbOB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbOB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tOB, 0);
      this.tScr = this.mk(4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2048, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      this.fbScr = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbScr); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tScr, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.ok = true;


      this.tHL = null; this.hlT0 = 0; this.vecBorders = true;









      const hlGo = () => {
      const iceP = fetch('./ice6.webp').then(r => { if (!r.ok) throw new Error('ice'); return r.arrayBuffer(); }).then(buf => this.bitmaps(() => [{ buf: buf.slice(0), w: 2048, h: 1024 }])).then(([parts]) => parts).catch(e => { console.warn('ice6', e && e.message); return null; });
      fetch(HLURL).then(r => { if (!r.ok) throw new Error('hl'); return r.arrayBuffer(); }).then(buf => this.bitmaps(() => [{ buf: buf.slice(0), w: HLW, h: HLH }])).then(([parts]) => Promise.all([parts, iceP])).then(([parts, ice]) => {
        if (ice) this.addJob({ type: 'ice', parts: ice, i: 0, y: 0 });
        this.addJob({ type: 'hl', parts, i: 0, y: 0, done: () => {
          const W = HLW, H = HLH, t = gl.createTexture(), fb = gl.createFramebuffer();
          gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
          gl.useProgram(this.prH); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, W, H);
          gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tHs); gl.uniform1i(this.uH, 4);
          gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tIs || this.tAt2); gl.uniform1i(this.uHi, 5); gl.uniform1f(this.uHio, this.tIs ? 1 : 0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tAt2);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(this.tHs); this.tHs = null; gl.useProgram(this.pr);
          if (this.tIs) { gl.deleteTexture(this.tIs); this.tIs = null; this.iceOn = true; }
          gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          this.tHL = t; this.hlT0 = performance.now(); try { performance.mark('w-hl'); } catch { } for (const g of this.wait) g.dirty = true; if (this.lastG) this.lastG.dirty = true;
        } });
      }).catch(e => console.warn('fields hl', e));
      };


      this.peaks = [["alps", 7.72, 45.98, 0.64, 4600.0], ["himalaya", 86.925, 27.99, 0.64, 8800.0], ["andes", -70.01, -32.65, 0.64, 7000.0]].map(([id, lon, lat, half, hmax]) => ({ id, lon, lat, half, hmax })); this.pkP = null;
      Promise.all([fetch(BASE + 'blocks.json').then(r => r.json()), fetch('./fields_ids.json').then(r => r.json())]).then(([bj, ids]) => {
        this.have = new Set(bj.blocks.map(([x, y]) => x + '_' + y)); this.ids = ids; this.bb = bj.bb || null;
        this.l2deg = (bj.l2 && bj.l2.deg) || 20;

        this.have2 = new Map();
        for (const [fn, bl] of (bj.l2 && bj.l2.files) || []) bl.forEach((b, i) => { if (b) this.have2.set(b[0] + '_' + b[1], [fn, i]); });
        this.pk = bj.pk || {};

        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tBase); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 4096, 2048, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        try { performance.mark('w-fj'); } catch { }
        Promise.all([0, 1].map(i => this.decode('base', 'b' + i))).then(ims => {
          try { performance.mark('w-fd'); } catch { }
          hlGo();
          let left = 2; const g0 = this.gen;
          ims.forEach(([rb, gi], i) => this.merge(this.tBase, 0, i * 2048, 0, 4096, 2048, rb, gi, () => {
            if (--left) return; this.baseGen = [g0, g0]; this.ready = true; try { performance.mark('w-fields'); } catch { } this._readyRes && this._readyRes(); for (const g of this.wait) g.dirty = true; this.wait.clear();
            setTimeout(() => this.alloc(1), 1500);
          }));
        }).catch((e) => { console.warn('fields base', e); this.ok = false; });
      }).catch(() => { this.ok = false; });
      if (!this._ctxL) {
        this._ctxL = true;


        c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; this.ready = false; this.lost = true; this.lostN = (this.lostN || 0) + 1;
          clearTimeout(this._lostT); this._lostT = setTimeout(() => { this.lost = false; if (this.lastG) this.lastG.dirty = true; }, 4000); });
        c.addEventListener('webglcontextrestored', () => { clearTimeout(this._lostT); this.restore(); });
      }
    } catch (e) { console.warn('fields', e); this.ok = false; }
  }


  restore() {
    this.ok = false; this.ready = false; this.lost = false; this.restoredN = (this.restoredN || 0) + 1;
    this.jobs = []; this.slots = [null, null, null, null]; this.slots2 = [null, null, null, null];
    for (const m of [this.blocks, this.blocks2]) for (const [k, b] of m) if (!b.loading) m.delete(k); else b.slot = null;
    this.at1 = this.at2 = false; this.tHL = null; this.tHs = this.tIs = this.tG = this.tPK = null; this.pkP = null; this.fb = null; this.iceOn = false;
    this.lutKey = ''; this.lutPrev = null; this._st = null; this.baseGen = [0, 0]; this.obGen = 0; this.shown = false; this.gen++;
    this.init();
    for (const g of this.wait) g.dirty = true; if (this.lastG) this.lastG.dirty = true;
  }
  mk(unit, filt) {
    const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt || gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt || gl.NEAREST);
    return t;
  }


  setLut(g, styles, selected, plans, isoOf, ig) {
    if (!this.ids) return;
    this.plans = plans;

    const fiOf = (id) => { const iso = id && isoOf(id); return (iso && this.ids[iso]) || (id && this.ids[DISPUTED_FI[id]]) || 0; };   // v347: XC → NCY
    this.selFi = fiOf(selected);
    const igs = ig ? [...(ig.ids || [ig.id])].map(fiOf).filter(Boolean).slice(0, 4) : [];
    this.igFi = [0, 1, 2, 3].map(i => igs[i] || -9); this.igA = ig && ig.ph === 'a' ? 1 : 0;
    if (styles === this._st && this._lv === this.lutV) return;
    this._st = styles; this._lv = this.lutV;
    const L = this.lut; L.fill(0);
    for (const [id, st] of styles || []) {
      const fi = fiOf(id); if (!fi) continue;
      const bit = st === 'visited' || st === 'lived' ? 1 : st === 'wish' ? 2 : st === 'dim' || st === 'transit' ? 4 : 0;
      L[fi * 4] |= bit;
    }

    for (const k in DISPUTED_AS) { const fi = this.ids[k], to = DISPUTED_AS[k] && fiOf(DISPUTED_AS[k]); if (fi && to) L[fi * 4] = L[to * 4]; }
    const key = Array.prototype.join.call(L.filter((_, i) => (i & 3) === 0));
    if (key === this.lutKey) return;


    const prev = this.lutPrev, rects = [];
    let full = !prev || !this.bb;
    if (!full) for (let fi = 1; fi < 256 && !full; fi++) if (prev[fi * 4] !== L[fi * 4]) { const b = this.bb[fi]; if (b) rects.push(b); else full = true; }
    this.lutPrev = L.slice();
    this.lutKey = key; this.gen++;
    this.dlog.push({ gen: this.gen, rects: full ? null : rects }); if (this.dlog.length > 24) this.dlog.shift();
    const gl = this.gl; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tLut);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, L);
  }

  ownFi(fi) { return (this.lut[fi * 4] & 1) ? 1 - (this.plans || 0) : (this.lut[fi * 4] & 2) ? (this.plans || 0) : 0; }


  bakeA(tex, unit, ox, oy, tw, th, r, gm) {
    const gl = this.gl, x0 = r ? r[0] : 0, y0 = r ? r[1] : 0, w = r ? r[2] - r[0] : 2048, h = r ? r[3] - r[1] : 2048;
    if (w <= 0 || h <= 0) return 0;
    gl.useProgram(this.prA); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbScr); gl.disable(gl.BLEND);
    gl.viewport(0, 0, 2048, 1024); gl.enable(gl.SCISSOR_TEST);

    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tLut);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, gm && this.tG ? this.tG : this.tTab);
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(this.uA.uSrc, unit); gl.uniform1i(this.uA.uLut, 3); gl.uniform2f(this.uA.uSz, tw, th); gl.uniform1i(this.uA.uG, 4); gl.uniform1f(this.uA.uGm, gm ? 1 : 0);

    for (let ys = y0; ys < y0 + h; ys += 1024) {
      const hs = Math.min(1024, y0 + h - ys);
      gl.uniform2f(this.uA.uOrg, ox, oy + ys); gl.uniform2f(this.uA.uGo, 0, ys);
      gl.scissor(x0, 0, w, hs); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, ox + x0, oy + ys, x0, 0, w, hs);
    }
    gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(this.pr);
    this.bakes = (this.bakes || 0) + 1; this.bakePx = (this.bakePx || 0) + w * h;
    return w * h;
  }


  bin(fn) {
    let p = this.bins.get(fn);
    if (!p) { p = fetch(BASE + fn + '.webp').then(r => { if (!r.ok) throw new Error('fields ' + fn); return r.arrayBuffer(); }); if (fn === 'base') p.then(() => { try { performance.mark('w-fb'); } catch { } }, () => { }); this.bins.set(fn, p); p.catch(() => this.bins.delete(fn)); }
    return p;
  }
  pic(blob) {
    if (typeof createImageBitmap === 'function') return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => this.picImg(blob));
    return this.picImg(blob);
  }
  picImg(blob) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(blob), im = new Image(); im.decoding = 'async'; im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = (e) => { URL.revokeObjectURL(u); rej(e); }; im.src = u; });
  }
  decode(fn, key) {
    const e = this.pk && this.pk[fn] && this.pk[fn][key];
    if (!e) return Promise.reject(new Error('fields pk ' + fn + ' ' + key));
    return this.bin(fn).then(buf => this.bitmaps(() => [{ buf: buf.slice(e[0], e[0] + e[1]), w: 2048, h: 2048 }, { buf: buf.slice(e[2], e[2] + e[3]), w: 2048, h: 2048 }]));
  }




  bitmaps(make) {
    if (this.wk === undefined) {
      this.wk = null; this.wkQ = new Map(); this.wkId = 0;
      try {
        if (typeof Worker === 'function' && typeof createImageBitmap === 'function') {
          const w = new Worker('fields-worker.js');
          w.onmessage = (ev) => { const m = ev.data, q = this.wkQ.get(m.id); if (!q) return; this.wkQ.delete(m.id); if (m.err) q.rej(new Error(m.err)); else q.res(m.out); };
          w.onerror = (e) => { console.warn('fields worker', e && e.message); this.wk = null; for (const q of this.wkQ.values()) q.rej(new Error('worker')); this.wkQ.clear(); };
          this.wk = w;
        }
      } catch (e) { console.warn('fields worker', e); this.wk = null; }
    }
    const slow = () => Promise.all(make().map(p => this.pic(new Blob([p.buf], { type: p.type || 'image/webp' })).then(im => this.strips(im, p.w, p.h))));
    if (!this.wk) return slow();
    const id = ++this.wkId, parts = make();
    return new Promise((res, rej) => { this.wkQ.set(id, { res, rej }); this.wk.postMessage({ id, strip: STRIP, parts }, parts.map(p => p.buf)); })
      .catch(e => { console.warn('fields worker →', e && e.message); this.lastErr = 'worker ' + (e && e.message || e); return slow(); });
  }

  strips(im, w, h) {
    if (typeof createImageBitmap !== 'function' || typeof ImageBitmap === 'undefined' || !(im instanceof ImageBitmap) || h <= STRIP) return Promise.resolve([im]);
    const ps = []; for (let y = 0; y < h; y += STRIP) ps.push(createImageBitmap(im, 0, y, w, Math.min(STRIP, h - y), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
    return Promise.all(ps).then(a => { if (im.close) im.close(); return a; }, () => [im]);
  }
  addJob(j) { this.jobs.push(j); if (this.lastG) this.lastG.dirty = true; }

  setStep(v) { if (this.step === v) return; this.step = v; try { sessionStorage.setItem('world-gstep', String(v)); } catch { } if (this.lastG) this.lastG.dirty = true; }

  pump(g) {
    if (!this.jobs.length) return;


    const boot = !this.ready && !(g && (g.moving || g.interacting)), t0 = performance.now(), lim = g && (g.moving || g.interacting) ? 2.5 : boot ? 30 : 8, nMax = boot ? 32 : 8; let n = 0;
    while (this.jobs.length && n < nMax && (n === 0 || performance.now() - t0 < lim)) {
      const j = this.jobs[0]; this.strip(j); n++;
      if (j.i >= j.parts.length) { this.jobs.shift(); if (j.done) j.done(); }
    }
    this.pumped = n; this.pumpN = (this.pumpN || 0) + n; this.pumpMs = performance.now() - t0;
    if (this.jobs.length && g) g.dirty = g._fAgain = true;
  }
  strip(j) {
    const gl = this.gl, p = j.parts[j.i], h = p.height || STRIP, y = j.y;
    if (j.type === 'merge') {
      gl.activeTexture(gl.TEXTURE0 + j.unit); gl.bindTexture(gl.TEXTURE_2D, j.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, j.ox, j.oy + y, gl.RGBA, gl.UNSIGNED_BYTE, p);
      if (!this.tG) { this.tG = this.mk(4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 2048, 2048, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, null); } else { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tG); }
      const q = j.gi[j.i]; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.LUMINANCE, gl.UNSIGNED_BYTE, q); if (q.close) q.close();
      this.gUse = performance.now();
      this.bakeA(j.tex, j.unit, j.ox, j.oy, j.tw, j.th, [0, y, 2048, y + h], true);
    } else if (j.type === 'hl') {
      if (!this.tHs) { this.tHs = this.mk(4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, HLW, HLH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); } else { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tHs); }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, p);
    } else if (j.type === 'ice') {
      if (!this.tIs) { this.tIs = this.mk(4, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 2048, 1024, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, null); } else { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tIs); }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.LUMINANCE, gl.UNSIGNED_BYTE, p);
    } else if (j.type === 'pk') {
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, j.tex);
      if (j.i === 0) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1024, 2048, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, null);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.LUMINANCE, gl.UNSIGNED_BYTE, p);
    }
    if (p.close) p.close(); j.y += h; j.i++;
  }


  merge(tex, unit, ox, oy, tw, th, rb, gi, done) {
    this.merges = (this.merges || 0) + 1;
    this.addJob({ type: 'merge', tex, unit, ox, oy, tw, th, parts: rb, gi, i: 0, y: 0, done });
  }


  dirtyRects(g0, u0, v0, du, dv) {
    if (!g0 || !this.dlog.length || this.dlog[0].gen > g0 + 1) return null;
    const out = [];
    for (const e of this.dlog) {
      if (e.gen <= g0) continue;
      if (!e.rects) return null;
      for (const b of e.rects) {
        const x0 = Math.max(0, Math.floor((b[0] - u0) / du * 2048) - 3), x1 = Math.min(2048, Math.ceil((b[2] - u0) / du * 2048) + 3);
        const y0 = Math.max(0, Math.floor((b[1] - v0) / dv * 2048) - 3), y1 = Math.min(2048, Math.ceil((b[3] - v0) / dv * 2048) + 3);
        if (x1 > x0 && y1 > y0) out.push([x0, y0, x1, y1]);
      }
    }

    for (let i = 0; i < out.length; i++) for (let j = out.length - 1; j > i; j--) {
      const a = out[i], b = out[j];
      if (!(b[0] > a[2] || b[2] < a[0] || b[1] > a[3] || b[3] < a[1])) { out[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; out.splice(j, 1); j = out.length; }
    }
    return out;
  }

  catchUp(o, tex, unit, ox, oy, tw, th, u0, v0, du, dv) {
    const rs = o.gen ? this.dirtyRects(o.gen, u0, v0, du, dv) : null;
    let n = 0;
    if (!rs) n += this.bakeA(tex, unit, ox, oy, tw, th);
    else for (const r of rs) n += this.bakeA(tex, unit, ox, oy, tw, th, r);
    o.gen = this.gen; o.baked = true;
    return n;
  }
  bakeOB(r) {

    const gl = this.gl; gl.useProgram(this.prB); gl.disable(gl.BLEND);
    if (r) { gl.enable(gl.SCISSOR_TEST); gl.scissor(r[0], Math.max(0, r[1] - 6), r[2] - r[0], Math.min(1024, r[3] + 6) - Math.max(0, r[1] - 6)); } else gl.disable(gl.SCISSOR_TEST);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbScr); gl.viewport(0, 0, 2048, 1024);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tBase);
    gl.uniform1i(this.uB.uSrc, 0); gl.uniform2f(this.uB.uOut, 2048, 1024); gl.uniform2f(this.uB.uDir, 1, 0); gl.uniform1f(this.uB.uFirst, 1); gl.uniform2f(this.uB.uScale, 1, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbOB); gl.viewport(0, 0, 2048, 1024);
    if (r) gl.scissor(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tScr);
    gl.uniform1i(this.uB.uSrc, 4); gl.uniform2f(this.uB.uDir, 0, 1); gl.uniform1f(this.uB.uFirst, 0); gl.uniform2f(this.uB.uScale, 1, 0.5);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(this.pr);
  }


  peakAt(lon, lat, pad) { for (const p of this.peaks || []) { let d = lon - p.lon; d -= 360 * Math.round(d / 360); if (Math.abs(d) < p.half * (pad || 1) && Math.abs(lat - p.lat) < p.half * (pad || 1)) return p; } return null; }
  streamPeak(g) {
    if (g.k < 8 || !this.peaks.length) return;
    const c = g.invert(g.cx, g.cy); if (!c) return;
    const p = this.peakAt(c[0], c[1], 4); if (!p || (this.pkP && (this.pkP.id === p.id || this.pkP.loading))) return;
    const pk = { id: p.id, p, loading: true, t0: 0 }; this.pkP = pk;

    fetch('./pk/' + p.id + '.webp').then(r => { if (!r.ok) throw new Error('pk'); return r.arrayBuffer(); }).then(buf => this.bitmaps(() => [{ buf: buf.slice(0), w: 1024, h: 2048 }])).then(([parts]) => {
      const gl = this.gl; if (!this.tPK) this.tPK = gl.createTexture();
      this.addJob({ type: 'pk', tex: this.tPK, parts, i: 0, y: 0, done: () => {
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tPK); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        pk.loading = false; pk.t0 = performance.now(); g.dirty = true;
      } });
    }).catch(e => { console.warn('fields pk', e); if (this.pkP === pk) this.pkP = null; });
  }
  stream(g) {
    this.lastG = g; this.streamPeak(g);
    if (!this.at2 && g.k >= 6 && !g.moving && !g.interacting && this.have2 && this.have2.size) this.alloc(2);   // v241



    if (this.at2 && g.k < 4) { if (!this._l2T) this._l2T = setTimeout(() => this.dropL2(), window._fl2idle || 60000); }
    else if (this._l2T) { clearTimeout(this._l2T); this._l2T = null; }
    if (!this.have || g.k < 1.3) return;
    const want = new Map(), want2 = new Map(), pre = new Map(), pre2 = new Map(), L2 = g.k >= 8 && this.have2 && this.have2.size;

    let ld = null; const pc = this.prevC;
    if (pc) { const q = g.project(pc[0], pc[1]); if (q && q.visible) { const vx = q.x - g.w / 2, vy = q.y - g.h * 0.45, L = Math.hypot(vx, vy); if (L > 2) ld = [-vx / L, -vy / L]; } }
    const cc = g.invert(g.w / 2, g.h * 0.45); this.prevC = cc;
    const look = (x, y, isPre) => {
      const ll = g.invert(x, y); if (!ll) return;
      let d = Math.hypot(x - g.w / 2, y - g.h * 0.45);
      if (isPre && ld) { const dx = x - g.w / 2, dy = y - g.h * 0.45, L = Math.hypot(dx, dy) || 1; d *= 1 - 0.6 * (dx * ld[0] + dy * ld[1]) / L; }
      const bx = Math.min(5, Math.floor((ll[0] + 180) / 60)), by = Math.min(2, Math.floor((90 - ll[1]) / 60)), key = bx + '_' + by, W = isPre ? pre : want;
      if (this.have.has(key) && (!W.has(key) || W.get(key) > d)) W.set(key, d);
      if (L2) { const k2 = Math.min(17, Math.floor((ll[0] + 180) / 20)) + '_' + Math.min(8, Math.floor((90 - ll[1]) / 20)), W2 = isPre ? pre2 : want2; if (this.have2.has(k2) && (!W2.has(k2) || W2.get(k2) > d)) W2.set(k2, d); }
    };
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 8; j++) look(g.w * i / 6, g.h * j / 8, false);

    const mw = g.w * 0.35, mh = g.h * 0.35;
    for (let j = -1; j <= 9; j++) { look(-mw, g.h * j / 8, true); look(g.w + mw, g.h * j / 8, true); }
    for (let i = 0; i <= 6; i++) { look(g.w * i / 6, -mh, true); look(g.w * i / 6, g.h + mh, true); }
    for (const k of want.keys()) pre.delete(k); for (const k of want2.keys()) pre2.delete(k);
    const now = performance.now();
    for (const [key] of want) { const b = this.blocks.get(key); if (b) b.seen = now; }
    const order = [...want.entries()].sort((a, b) => a[1] - b[1]).map(e => e[0]);

    const room = (slots, m, w, busy) => slots.filter(k => k == null || !m.get(k) || (!w.has(k) && !m.get(k).busy)).length - busy;

    const roomPre = (slots, m, w, busy) => slots.filter(k => k == null || !m.get(k) || (!w.has(k) && !m.get(k).busy && now - m.get(k).seen > 10000)).length - busy;
    let pending = 0;
    for (const key of order) {
      if (this.loading >= 2) break;
      let b = this.blocks.get(key);
      if (b && (b.slot != null || b.loading)) { if (b.loading) pending++; continue; }
      if (b && b.img && b.slot == null) { this.place(b, want, g); continue; }
      if (room(this.slots, this.blocks, want, this.loading) <= 0) break;
      b = { key, loading: true, seen: now, slot: null, t0: 0 }; this.blocks.set(key, b); this.loading++; pending++;
      this.decode('t_' + key, key).then(ims => { this.loading--; b.loading = false; b.img = ims; this.place(b, want, g); g.dirty = true; })
        .catch(e => { this.loading--; b.loading = false; b.bad = true; this.lastErr = 'l1 ' + (e && e.message || e); console.warn('fields l1', e); });
    }

    const stuck = (m) => { for (const b of m.values()) if (b.pre && b.img && b.slot == null) return true; return false; };
    if (!pending && this.loading < 1 && !stuck(this.blocks)) for (const key of [...pre.entries()].sort((a, b) => a[1] - b[1]).map(e => e[0])) {
      let b = this.blocks.get(key);
      if (b && (b.slot != null || b.loading || b.bad)) continue;
      if (b && b.img) { b.pre = true; this.place(b, want, g); break; }
      if (roomPre(this.slots, this.blocks, want, this.loading) <= 0) break;
      b = { key, loading: true, seen: now - 9000, slot: null, t0: 0, pre: true }; this.blocks.set(key, b); this.loading++;
      this.decode('t_' + key, key).then(ims => { this.loading--; b.loading = false; b.img = ims; if (this.lastG) { this.place(b, want, this.lastG); this.lastG.dirty = true; } })
        .catch(e => { this.loading--; b.loading = false; b.bad = true; this.lastErr = 'l1 ' + (e && e.message || e); console.warn('fields l1', e); });
      break;
    }

    for (const [key] of want2) { const b = this.blocks2.get(key); if (b) b.seen = now; }
    let pending2 = 0;
    for (const key of [...want2.entries()].sort((a, b) => a[1] - b[1]).map(e => e[0])) {
      let b = this.blocks2.get(key);
      if (b && (b.slot != null || b.loading)) { if (b.loading) pending2++; continue; }
      if (b && b.img) { this.place2(b, want2, g); continue; }
      if (this.loading2 >= 1 || room(this.slots2, this.blocks2, want2, this.loading2) <= 0) break;
      const [fn] = this.have2.get(key);
      b = { key, loading: true, seen: now, slot: null, t0: 0 }; this.blocks2.set(key, b); this.loading2++; pending2++;
      this.decode(fn, key).then(ims => { this.loading2--; b.loading = false; b.img = ims; this.place2(b, want2, g); g.dirty = true; })
        .catch(e => { this.loading2--; b.loading = false; b.bad = true; this.lastErr = 'l2 ' + (e && e.message || e); console.warn('fields l2', e); });
    }
    if (!pending2 && this.loading2 < 1 && g.k >= 12 && !stuck(this.blocks2)) for (const key of [...pre2.entries()].sort((a, b) => a[1] - b[1]).map(e => e[0])) {
      let b = this.blocks2.get(key);
      if (b && (b.slot != null || b.loading || b.bad)) continue;
      if (b && b.img) { b.pre = true; this.place2(b, want2, g); break; }
      if (roomPre(this.slots2, this.blocks2, want2, this.loading2) <= 0) break;
      const [fn] = this.have2.get(key);
      b = { key, loading: true, seen: now - 9000, slot: null, t0: 0, pre: true }; this.blocks2.set(key, b); this.loading2++;
      this.decode(fn, key).then(ims => { this.loading2--; b.loading = false; b.img = ims; if (this.lastG) { this.place2(b, want2, this.lastG); this.lastG.dirty = true; } })
        .catch(e => { this.loading2--; b.loading = false; b.bad = true; this.lastErr = 'l2 ' + (e && e.message || e); console.warn('fields l2', e); });
      break;
    }
  }

  alloc(level) {
    const gl = this.gl; if (!this.ok) return;
    if (level === 1 && !this.at1) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tAt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 4096, 4096, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.at1 = true; }
    if (level === 2 && !this.at2) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tAt2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 4096, 4096, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.at2 = true; }
  }


  dropL2() {
    this._l2T = null;
    const g = this.lastG, gl = this.gl;
    if (!this.ok || this.lost || !this.at2 || !gl || !g || g.k >= 4) return;
    let busy = this.loading2 > 0 || this.jobs.length > 0;
    for (const b of this.blocks2.values()) if (b.busy || b.loading) busy = true;
    if (busy) { this._l2T = setTimeout(() => this.dropL2(), 5000); return; }
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tAt2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    this.at2 = false; this.blocks2.clear(); this.slots2 = [null, null, null, null]; this.l2Drops = (this.l2Drops || 0) + 1;
    g.dirty = true;
  }
  place(b, want, g) {
    let s = this.slots.indexOf(null);
    if (s < 0) {
      let best = -1, bt = Infinity;
      this.slots.forEach((k, i) => { const o = this.blocks.get(k); if (o && !want.has(k) && !o.busy && o.seen < bt && !(b.pre && performance.now() - o.seen < 10000)) { bt = o.seen; best = i; } });
      if (best < 0) return;
      const old = this.blocks.get(this.slots[best]); old.slot = null; s = best;
    }
    this.alloc(1);
    const img = b.img, g0 = this.gen; b.img = null; this.slots[s] = b.key; b.slot = s; b.busy = true; b.baked = false;
    this.merge(this.tAt, 1, (s % 2) * 2048, Math.floor(s / 2) * 2048, 4096, 4096, img[0], img[1], () => { b.busy = false; b.t0 = performance.now(); b.gen = g0; b.baked = true; g.dirty = true; });
  }
  place2(b, want, g) {
    let s = this.slots2.indexOf(null);
    if (s < 0) {
      let best = -1, bt = Infinity;
      this.slots2.forEach((k, i) => { const o = this.blocks2.get(k); if (o && !want.has(k) && !o.busy && o.seen < bt && !(b.pre && performance.now() - o.seen < 10000)) { bt = o.seen; best = i; } });
      if (best < 0) return;
      const old = this.blocks2.get(this.slots2[best]); old.slot = null; s = best;
    }
    this.alloc(2);
    const img = b.img, g0 = this.gen; b.img = null; this.slots2[s] = b.key; b.slot = s; b.busy = true; b.baked = false;
    this.merge(this.tAt2, 5, (s % 2) * 2048, Math.floor(s / 2) * 2048, 4096, 4096, img[0], img[1], () => { b.busy = false; b.t0 = performance.now(); b.gen = g0; b.baked = true; g.dirty = true; });
  }

  hasL2(lon, lat) { return !!(this.have2 && this.have2.has(Math.min(17, Math.floor((lon + 180) / 20)) + '_' + Math.min(8, Math.floor((90 - lat) / 20)))); }
  isMain(g) { return this.dom && g.canvas && g.canvas.id === 'globe'; }
  clearDom() {
    if (!this.dom || !this.shown) return;
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); this.shown = false;
  }


  skin(k) {
    if (k !== 'b') k = 'g';
    this.skinNow = k;
  }
  draw(ctx, g) {
    if (!this.ok) return false;
    if (window.__bskip && window.__bskip.has('gl')) return true;
    this.lastG = g; this.pumped = 0; this.pump(g);
    if (!this.ready) { this.wait.add(g); return false; }
    this.stream(g);
    const RE = g.edgeR != null ? g.edgeR : g.R;
    const MR = g.mapMode ? g.mapRect() : null;
    const x0 = Math.max(0, Math.floor(MR ? MR[0] : g.cx - RE)), y0 = Math.max(0, Math.floor(MR ? MR[1] : g.cy - RE));
    const x1 = Math.min(g.w, Math.ceil(MR ? MR[2] : g.cx + RE)), y1 = Math.min(g.h, Math.ceil(MR ? MR[3] : g.cy + RE));
    const main = this.isMain(g);
    if (x1 - x0 < 2 || y1 - y0 < 2) { if (main) this.clearDom(); return true; }
    const gl = this.gl, c = this.c, s = Math.min(3, g.dpr || 1, 3000 / Math.max(g.w, g.h)) * this.step;
    const uDw = Math.max(0, Math.min(1, (g.k - 1.42) / 1.12)), uDw2 = Math.max(0, Math.min(1, (g.k - 16) / 4)), uBv = Math.max(0, Math.min(1, 3 - g.k));
    const uBe = Math.max(0, Math.min(1, (g.k - 1.7) / 0.3));


    let bud = 1.2e6; const spend = (n) => { bud -= n; };
    if (uDw < 0.999 || (uBv > 0 && uBe > 0)) for (let i = 0; i < 2; i++) if (this.baseGen[i] !== this.gen && bud > 0) { const o = { gen: this.baseGen[i] }; spend(this.catchUp(o, this.tBase, 0, i * 2048, 0, 4096, 2048, i * 0.5, 0, 0.5, 1)); this.baseGen[i] = o.gen; }
    if (uBv > 0 && uBe > 0 && this.obGen !== this.gen && this.baseGen[0] === this.gen && this.baseGen[1] === this.gen && bud > 0) {
      const rs = this.obGen ? this.dirtyRects(this.obGen, 0, 0, 1, 1) : null;
      if (!rs) this.bakeOB(); else for (const r of rs) { const q = [Math.max(0, r[0] - 8), Math.max(0, (r[1] >> 1) - 8), Math.min(2048, r[2] + 8), Math.min(1024, (r[3] >> 1) + 8)]; if (q[0] < 12 || q[2] > 2036) { q[0] = 0; q[2] = 2048; } this.bakeOB(q); }
      this.obGen = this.gen; spend(4e5);
    }
    const now = performance.now(), T = this.tab; T.fill(0); let fading = false, behind = false;
    const ord = (m) => [...m.entries()].filter(([, b]) => b.slot != null).sort((a, b) => (b[1].seen || 0) - (a[1].seen || 0));
    for (const [k, b] of ord(this.blocks)) {
      if (b.busy) continue;
      const [bx, by] = k.split('_').map(Number);
      if (uDw > 0 && b.gen !== this.gen) { if (bud > 0 || !b.baked) spend(this.catchUp(b, this.tAt, 1, (b.slot % 2) * 2048, Math.floor(b.slot / 2) * 2048, 4096, 4096, bx / 6, by / 3, 1 / 6, 1 / 3)); else behind = true; }
      if (!b.baked) continue;
      const p = Math.min(1, (now - b.t0) / 280), e = p * p * (3 - 2 * p);
      if (p < 1) fading = true; const o = (by * 6 + bx) * 4; T[o] = b.slot * 64; T[o + 1] = Math.round(255 * e);
    }
    const T2 = this.tab2; T2.fill(0);
    for (const [k, b] of ord(this.blocks2)) {
      if (b.busy) continue;
      const [bx, by] = k.split('_').map(Number);
      if (uDw2 > 0 && b.gen !== this.gen) { if (bud > 0 || !b.baked) spend(this.catchUp(b, this.tAt2, 5, (b.slot % 2) * 2048, Math.floor(b.slot / 2) * 2048, 4096, 4096, bx / 18, by / 9, 1 / 18, 1 / 9)); else behind = true; }
      if (!b.baked) continue;
      const p = Math.min(1, (now - b.t0) / 280), e = p * p * (3 - 2 * p);
      if (p < 1) fading = true; const o = (by * 18 + bx) * 4; T2[o] = b.slot * 64; T2[o + 1] = Math.round(255 * e);
    }
    if (behind || this.baseGen[0] !== this.gen || this.baseGen[1] !== this.gen) { if (uDw < 0.999 || behind) g.dirty = g._fAgain = true; }
    if (fading) g.dirty = g._fAgain = true;
    if (this.tG && now - this.gUse > 2000 && !this.loading && !this.loading2 && !this.jobs.length) { gl.deleteTexture(this.tG); this.tG = null; }
    if (this.skinNow !== PASS.skin) this.skin(PASS.skin);
    gl.useProgram(this.pr);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tTab); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 6, 3, 0, gl.RGBA, gl.UNSIGNED_BYTE, T);
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, this.tTab2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 18, 9, 0, gl.RGBA, gl.UNSIGNED_BYTE, T2);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tBase); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tAt);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tAt2); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, this.tOB);
    const u = this.u;
    let W, H, sx;
    if (main) {
      const CW = Math.round(g.w * s), CH = Math.round(g.h * s);
      if (c.width !== CW || c.height !== CH) { c.width = CW; c.height = CH; }
      if (c.style.width !== g.w + 'px' || c.style.height !== g.h + 'px') { c.style.width = g.w + 'px'; c.style.height = g.h + 'px'; }
      sx = CW / g.w; W = CW; H = CH;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, CW, CH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const vx = Math.floor(x0 * sx), vy = Math.floor((g.h - y1) * sx), vw = Math.ceil(x1 * sx) - vx, vh = Math.ceil((g.h - y0) * sx) - vy;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(vx, vy, vw, vh);
      gl.uniform2f(u.uO, 0, 0); gl.uniform1f(u.uH, CH);
      this.shown = true;
    } else {
      W = Math.max(1, Math.round((x1 - x0) * s)); H = Math.max(1, Math.round((y1 - y0) * s)); sx = W / (x1 - x0);
      const fb = this.fb || (this.fb = { f: gl.createFramebuffer(), t: gl.createTexture(), w: 0, h: 0 });
      if (fb.w < W || fb.h < H) {
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, fb.t);
        fb.w = Math.max(fb.w, W); fb.h = Math.max(fb.h, H);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fb.w, fb.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fb.t, 0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f);
      gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uO, x0, y0); gl.uniform1f(u.uH, H);
    }
    gl.uniform2f(u.uC, g.cx, g.cy); gl.uniform1f(u.uR, g.R); gl.uniform4f(u.uRot, g.c0, g.s0, g.cp, g.sp);
    { const sw = ownSeam(g.k); gl.uniform4f(u.uSm, sw.wd, sw.ad, sw.wc, sw.ac); gl.uniform1f(u.uOS, g.hi && g.detail && g.detail.drawOwnSeams && !window._fnoOS ? 1 : 0); }
    { const A = ownGL(); gl.uniform3fv(u.uAc, A.c); gl.uniform3fv(u.uAcD, A.d); gl.uniform3fv(u.uAcL, A.l); gl.uniform3fv(u.uAcE, A.e); gl.uniform3fv(u.uAcS, A.s); gl.uniform1f(u.uFl, fillAmount()); }
    gl.uniform1f(u.uOcean, this.skinNow === 'g' ? 1 : 0); gl.uniform3fv(u.uGlow, SKIN_GLOW[this.skinNow] || SKIN_GLOW.g);
    gl.uniform1f(u.uLit, this.lit == null ? 1 : this.lit);
    gl.uniform1f(u.uCv, g.curv == null ? 1 : g.curv); gl.uniform1f(u.uDim, g.dim || 0);
    gl.uniform1f(u.uMap, MR ? 1 : 0);
    if (MR) { g.frame(); gl.uniform2f(u.uMC, g._mx, g._my); gl.uniform2f(u.uMY, g.mapYN, g.mapYS); gl.uniform1f(u.uML, g.mapL0); }
    gl.uniform1f(u.uS, sx); gl.uniform1f(u.uK, g.k); gl.uniform1f(u.uFr, g._frost ? 1 : 0);
    gl.uniform1f(u.uDw, uDw); gl.uniform1f(u.uDw2, uDw2); gl.uniform1f(u.uBs, g.k > 20 ? 1 : 0); gl.uniform1f(u.uBs2, g.k > 45 ? 1 : 0);
    gl.uniform1f(u.uP, this.plans || 0); gl.uniform1f(u.uBv, uBv); gl.uniform1f(u.uBe, uBe);
    gl.uniform1f(u.uSel, this.selFi || -9); const gi = this.igFi || [-9, -9, -9, -9]; gl.uniform4f(u.uIgn, gi[0], gi[1], gi[2], gi[3]); gl.uniform1f(u.uIgA, this.igA || 0);
    const ig = g._igU || [0, 0]; gl.uniform2f(u.uIg, ig[0], ig[1]);
    gl.uniform2f(u.uIce, !this.iceOn && this.ids && this.ids.GL || -9, !this.iceOn && this.ids && this.ids.AQ || -9);

    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const hw = this.tHL ? Math.min(1, (now - this.hlT0) / 400) : 0; if (hw > 0 && hw < 1) g.dirty = g._fAgain = true;
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tHL || this.tTab);
    gl.uniform1f(u.uHw, window._fnohl ? 0 : hw); gl.uniform1f(u.uBro, 1 - sm(7, 11, g.k)); /* v261: отмывка 4096 держится до k≈9 (было до 5 — для высот 2048) */ gl.uniform1f(u.uDbg, window._fdbg || 0); gl.uniform1f(u.uNt, 1 - sm(1.55, 2.4, g.k)); gl.uniform1f(u.uLt, this.lightsOn ? 1 : 0); gl.uniform4f(u.uLtP, this.ltP[0], this.ltP[1], this.ltP[2], this.ltP[3]); gl.uniform1f(u.uBk, sm(1.35, 2.6, g.k)); gl.uniform1f(u.uBx, this.vecBorders ? (g._vbAll ? 0 : 1 - sm(5.5, 8, g.k)) : 1) /* v308: когда все границы собраны вектором (geo10.seamLinesAll) — растровых нет на любом k */ /* v269: и в «Инее» границы вблизи рисует вектор */; gl.uniform1f(u.uCo, 0.5 + 0.5 * sm(1.4, 3, g.k));
    const pk = this.pkP, pkOn = pk && !pk.loading && this.tPK && g.k > 8;
    if (pkOn) {
      const e = Math.min(1, (now - pk.t0) / 360); if (e < 1) g.dirty = g._fAgain = true;
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tPK);
      gl.uniform4f(u.uPk, pk.p.lon, pk.p.lat, pk.p.half, sm(9, 20, g.k) * e * e * (3 - 2 * e)); gl.uniform1f(u.uPh, pk.p.hmax);
    } else { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tTab); gl.uniform4f(u.uPk, 0, 0, 1, 0); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (main) {

      if (!g._noPunch && !MR) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(g.cx, g.cy, RE, 0, 7); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore(); }
      return true;
    }
    const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const tmp = this.tmp || (this.tmp = document.createElement('canvas')); tmp.width = W; tmp.height = H;
    const tc = tmp.getContext('2d'), im = tc.createImageData(W, H), d = im.data, row = W * 4;
    for (let y = 0; y < H; y++) {
      const so = (H - 1 - y) * row, dO = y * row;
      for (let i = 0; i < row; i += 4) {
        const a = px[so + i + 3];
        if (a === 255 || a === 0) { d[dO + i] = px[so + i]; d[dO + i + 1] = px[so + i + 1]; d[dO + i + 2] = px[so + i + 2]; d[dO + i + 3] = a; }
        else { const k = 255 / a; d[dO + i] = px[so + i] * k; d[dO + i + 1] = px[so + i + 1] * k; d[dO + i + 2] = px[so + i + 2] * k; d[dO + i + 3] = a; }
      }
    }
    tc.putImageData(im, 0, 0);
    ctx.drawImage(tmp, 0, 0, W, H, x0, y0, x1 - x0, y1 - y0);
    return true;
  }
}
let shared = null;
export const fields = () => shared || (shared = window._fields = new Fields());
