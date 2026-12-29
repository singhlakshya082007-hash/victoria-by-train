{
// ---------- what is on the ride ----------
const H=.5625; // every painted scene is 1 wide and .5625 high
const SCENES=[
 {n:'Flinders Street',s:'Dawn',t:'Quiet platforms, one train, first light on the clocks.',b:'1854',f:'The year this station opened.',len:2.5,show:[.34,.8]},
 {n:'The western plains',s:'Summer',t:'Straight track, warm wheat and cloud shadows racing you.',b:'160 km/h',f:'The top speed of this train, the VLocity.',len:1.9,show:[.14,.84],r:1},
 {n:'Malmsbury Viaduct',s:'Autumn',t:'Over the river on five arches of bluestone.',b:'1860',f:'The year the last stone was laid.',len:2,show:[.4,.86]},
 {n:'Macedon forest',s:'Winter',t:'Fog so thick you hear the train before you see it.',b:'4 lamps',f:'and nothing else.',len:1.7,show:[.08,.5]},
 {n:'The lake country',s:'Spring',t:'The rain is gone and the whole sky is lying in the water.',b:'1,600 mm',f:'between the rails, wider than most of the world.',len:2,show:[.12,.82]},
 {n:'Warrnambool',s:'Dusk',t:'End of the line. You can smell the salt.',b:'2024',f:'The year the first VLocity pulled in here.',len:2.3,show:[.14,.56]}
];
let sum=0;for(const s of SCENES){s.a=sum;sum+=s.len}const TOTAL=sum;
const IMG=['plate1','side','cloud0','cloud1','cloud2','cloud3','cloud4','cloud5','gull','bench','cases','clock','plate2','roof','plate3','branch','leaves','plate4','front','fernL','fernR','plate5','ibis','reeds','plate6','dune','roo'];

// ---------- page ----------
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('ride').style.height=(TOTAL*105+100)+'vh';
$('caps').innerHTML=SCENES.map(s=>`<article class="cap${s.r?' r':''}"><small>${s.s}</small><h2>${s.n}</h2><p>${s.t}</p><p class="big">${s.b}</p><p>${s.f}</p></article>`).join('');
$('stops').innerHTML=SCENES.map(s=>`<button aria-label="${s.n}">${s.n.replace('The ','').replace(/^./,c=>c.toUpperCase())}</button>`).join('');
const caps=[...document.querySelectorAll('.cap')],stops=[...$('stops').children];
const span=()=>$('ride').offsetHeight-innerHeight;
stops.forEach((b,i)=>b.onclick=()=>scrollTo({top:(SCENES[i].a+SCENES[i].len*(i?.42:.45))/TOTAL*span(),behavior:still?'auto':'smooth'}));
$('again').onclick=()=>{pos=0;scrollTo({top:0})};

// ---------- drawing engine: painted pieces as separate layers ----------
const cv=$('c'),gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const VS=`attribute vec2 q;uniform mat3 M;uniform vec4 U;varying vec2 v,l;void main(){l=q;v=mix(U.xy,U.zw,q);gl_Position=vec4((M*vec3(q,1.)).xy,0,1);}`;
const FS=`precision highp float;varying vec2 v,l;uniform sampler2D T;uniform int K;uniform vec4 C,F,E,W;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.1+7.)*.3+n(p*4.3+3.)*.2;}
void main(){
 if(K==0){vec2 u=v;u.x+=W.x*pow(1.-l.y,1.6)*(sin(t*1.7+l.x*9.)+.5*sin(t*2.9+l.x*23.));u.y+=W.y*l.x*sin(t*1.3+l.x*4.);
  u.x+=W.z*sin(l.y*70.+t*3.)*(.3+l.y);
  vec4 c=texture2D(T,u);float a=c.a;
  if(W.w>0.){float L=dot(c.rgb,vec3(.33));float w=smoothstep(.33,.35,l.y)*(1.-smoothstep(.5,.52,l.y))*smoothstep(.26,.34,L)*(1.-smoothstep(.6,.7,L));c.rgb=mix(c.rgb*C.rgb,vec3(1.,.8,.45)*a,w*W.w);}
  else c.rgb*=C.rgb;
  c.rgb=mix(c.rgb,F.rgb*a,F.a);float e=C.a;if(E.x>0.)e*=mix(1.,0.,smoothstep(E.x,E.y,l.y));gl_FragColor=c*e;}
 else if(K==1){vec2 u=v;float sky=E.x>0.?1.-smoothstep(E.x*.72,E.x,v.y):0.;
  u+=sky*vec2(n(v*vec2(4.,7.)+vec2(t*.05,0.))-.5,n(v*vec2(5.,6.)+vec2(9.,t*.04))-.5)*vec2(.014,.008);
  float d=smoothstep(E.y,E.y+.02,v.y)*(1.-smoothstep(E.z-.02,E.z,v.y));
  float k=(v.y-E.y)/max(E.z-E.y,.01);u.x+=d*E.w*(sin(v.y*420./(1.+k*2.)+t*1.9)+sin(v.y*190./(1.+k)+v.x*14.-t*1.3))*(.35+k);
  gl_FragColor=vec4(texture2D(T,u).rgb*C.rgb,1.);}
 else if(K==2){float f=fbm(l*F.xy+F.zw);float a=C.a*smoothstep(E.x,E.y,f)*mix(1.,smoothstep(0.,.35,l.y)*(1.-smoothstep(.65,1.,l.y)),E.z);gl_FragColor=vec4(C.rgb*a,a);}
 else if(K==3){float r=length(l-.5)*2.;float a=C.a*pow(max(0.,1.-r),2.2);gl_FragColor=vec4(C.rgb*a,0.);}
 else if(K==4){vec2 p=(l-F.xy)*vec2(F.z,1.);p.y*=p.y<0.?1.:.8;float a=smoothstep(F.w,F.w+.05,length(p));gl_FragColor=vec4(C.rgb*a,a);}
 else gl_FragColor=vec4(C.rgb*C.a,C.a);
}`;
const TX={};let P,loc={};
function init(){
 const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 for(const k of 'MUTKCFEWt')loc[k]=gl.getUniformLocation(P,k);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 const q=gl.getAttribLocation(P,'q');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
function addTex(n,im){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
 for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);TX[n]={t,r:im.height/im.width}}

let mx=0,my=0,mgx=0,mgy=0,vw=1,vh=1,asp=1,cam={x:.5,y:H/2,z:1},S=1,T=0,T12=0;
function size(){const d=Math.min(devicePixelRatio||1,1.75);vw=cv.clientWidth;vh=cv.clientHeight;asp=vw/vh;cv.width=vw*d;cv.height=vh*d;gl.viewport(0,0,cv.width,cv.height)}
function look(x,y,z){x+=mx*.014;y+=my*.008;z*=1.012;S=Math.max(vw,vh/H)*z;const hx=vw/S/2,hy=vh/S/2;cam={x:hx>=.5?.5:Math.min(1-hx,Math.max(hx,x)),y:Math.min(H-hy,Math.max(hy,y)),z}}
// one quad. Pixel space in, clip space out
function quad(px,py,pw,ph,rot,o){
 const c=Math.cos(rot||0),s=Math.sin(rot||0),cx=px+pw/2,cy=py+ph/2,X=2/vw,Y=-2/vh;
 gl.uniformMatrix3fv(loc.M,false,[c*pw*X,s*pw*Y,0,-s*ph*X,c*ph*Y,0,(cx-(c*pw-s*ph)/2)*X-1,(cy-(s*pw+c*ph)/2)*Y+1,1]);
 const f=(k,a)=>gl.uniform4f(loc[k],a[0],a[1],a[2],a[3]);
 f('U',o.uv||[0,0,1,1]);f('C',o.c||[1,1,1,1]);f('F',o.f||[0,0,0,0]);f('E',o.e||[0,0,0,0]);f('W',o.w||[0,0,0,0]);
 gl.uniform1i(loc.K,o.k||0);gl.uniform1f(loc.t,o.t??T12);if(o.tex)gl.bindTexture(gl.TEXTURE_2D,TX[o.tex].t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
const sx=x=>(x-cam.x)*S+vw/2,sy=y=>(y-cam.y)*S+vh/2;
const world=(x,y,w,h,o={})=>quad(sx(x),sy(y),w*S,h*S,o.rot,o);                      // inside the painting
const full=o=>quad(0,0,vw,vh,0,o);                                                    // over the whole screen
const plate=(n,e,c)=>world(0,0,1,H,{k:1,tex:n,e,c,t:T});
const glow=(x,y,r,c)=>world(x-r,y-r,2*r,2*r,{k:3,c});
const cell=(i,n)=>[i/n,0,(i+1)/n,1];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const outq=x=>1-(1-cl(x))**2.4,inq=x=>cl(x)**2.2;
const rnd=i=>{const x=Math.sin(i*127.1+11)*43758.5;return x-Math.floor(x)};
const narrow=()=>cl((1.5-asp)/.9);
// birds and animals are drawn on twos: pose changes 12 times a second at most
const bird=(n,x,y,w,ph,o={})=>{const i=Math.floor(T*10+ph)%8;world(x,y-w*.035*Math.sin((i-1)*.785),w,w*TX[n].r*8,{tex:n,uv:cell(i,8),...o})};
const train=(nose,base,w,o={})=>{const h=w*TX.side.r;world(nose-w,base-h,w,h,{tex:'side',...o})};

// ---------- the six scenes, p runs 0 to 1 ----------
const DRAW=[
 p=>{ // dawn, Flinders Street: start in the sky, tilt down, the train arrives, waits, leaves
  const d=ss(.02,.27,p),go=inq((p-.7)/.34),nose=mix(-.02,.8,outq((p-.12)/.3))+go*1.25;
  look(mix(.5,mix(.5,cl(nose-.12,.3,.66),narrow()),d)+go*.05,mix(.12,H*.56,d),mix(1.55,1.06,d));
  plate('plate1',[.34,2,3,0]);
  glow(.117,.583*H,.17+.01*Math.sin(T*.8),[1,.72,.4,.55]);
  for(let i=0;i<3;i++)world((.1+i*.42+T*.004+p*.1)%1.4-.2,.04+i*.055,.2,.2*TX['cloud'+(2+i)].r,{tex:'cloud'+(2+i),c:[1,.83,.84,.5*(1-d*.4)]});
  for(let i=0;i<4;i++)bird('gull',((i*.13+T*.028+p*.9)%1.5)-.2,.13+.028*Math.sin(i*2.1+T*.5)+i*.026,.034+.006*i,i*2.7,{c:[1,.9,.88,1]});
  train(nose,.893*H,.98,{c:[.98,.86,.86,1],w:[0,0,0,.75]});
  glow(nose-.012,.893*H-.035,.06,[1,.85,.55,.55]);
  const k=(.5-cam.x)*.9-go*.35-mx*.02,b=[.8,.68,.74,1];
  world(.56+k,.997*H-.19*TX.bench.r,.19,.19*TX.bench.r,{tex:'bench',c:b});world(.44+k,.992*H-.1*TX.cases.r,.1,.1*TX.cases.r,{tex:'cases',c:b});
  world(.86+k*1.5,.36*H,.15,.15*TX.clock.r,{tex:'clock',c:[.66,.56,.68,1]});
 },
 p=>{ // summer, from straight above: the land slides under the train
  const z=mix(1.62,1.4,p);look(.5,mix(H*.7,H*.3,p),z);
  plate('plate2',[-1,2,3,0]);
  full({k:2,c:[.1,.16,.3,.42],f:[2.4*asp,2.4,T*.03,-p*2.6-T*.02],e:[.5,.66,0,0],t:T});
  const w=.031,L=w/TX.roof.r,top=cam.y+vh/S*mix(.42,mix(-.42,-.02,narrow()),ss(-.05,1.05,p))-.02,gap=.0;
  for(const sh of[1,0])for(let i=2;i>=0;i--){const u=i==0?[0,0,1,1]:i==1?[.17,0,1,1]:[1,0,0,1],l=i==1?L*.83:L,y=top+(i?L+gap:0)+(i==2?L*.83+gap:0);
   world(.5005-l/2+(sh?.011:0),y+l/2-w/2+(sh?.007:0),l,w,{tex:'roof',uv:u,rot:Math.PI/2,c:sh?[0,.02,.1,.42]:[1.08,1.04,.98,1]})}
  for(let i=0;i<5;i++){const n='cloud'+[2,0,3,1,2][i],q=(i*.21+p*.95+T*.004)%1,W=.26+.08*(i%3),R=.31;world([.02,.76,.13,.1,.8][i]-W*.2,cam.y-vh/S/2-R+q*(vh/S+R+.03),W,W*TX[n].r,{tex:n,c:[1,1,1,.93]})}
 },
 p=>{ // autumn viaduct: start close on the train, pull right back
  const o=ss(.03,.6,p),nose=mix(.2,1.12,p*.94+.03),W=.27;
  look(mix(nose-.1,mix(.5,cl(nose-.1),narrow()),o),mix(.42*H,.5*H,o),mix(2.35,1.03,o));
  plate('plate3',[.3,.745,1.02,.0011]);
  glow(.248,.147*H,.13,[1,.85,.55,.4]);
  world(nose-W,.4285*H-W*TX.side.r*.93,W,W*TX.side.r*.93,{tex:'side',uv:[0,0,1,.93],c:[1,.94,.86,1]});
  const m=Math.min(vw,vh*1.3);
  quad(vw-m*.58+m*.3*(1-ss(.2,.65,p))-mx*30,-m*.02,m*.62,m*.62*TX.branch.r,0,{tex:'branch',uv:[1,0,0,1],w:[.004,.0,0,0]});
  leaves(22,p*2.2,1);
 },
 p=>{ // winter forest: only the lamps, then the train comes at you
  const d=.013*Math.exp(ss(0,1.05,p)*2.3+p*2.15),fog=[.70,.79,.86];
  look(.5,H*.55,1.02+p*.16);
  plate('plate4',[-1,2,3,0]);
  const w=.62*1.5*d,h=w*TX.front.r,x=.5,y=(.665+.335*d)*H,far=cl(1-d*2.1);
  full({k:2,c:[...fog,.5*far+.1],f:[1.6*asp,2.6,T*.03,T*.012],e:[.3,.75,1,0],t:T});
  world(x-w/2,y-h,w,h,{tex:'front',f:[...fog,far*.86],c:[.8,.88,.98,ss(.013,.03,d)]});
  for(const u of[.281,.437,.576,.726]){const lx=x-w/2+u*w,ly=y-h+.143*h,r=.007+w*.15;glow(lx,ly,r,[1,.9,.66,.6]);glow(lx,ly,r*.42,[1,1,.92,.9])}
  glow(x,y-h*.8,.12+w*.6,[.8,.8,.72,.22]);
  full({k:2,c:[...fog,.42],f:[1.1*asp,2.1,-T*.045,3+T*.01-p],e:[.38,.8,1,0],t:T});
  veil([1,.985,.93],ss(.8,1,p)*.45);const m=Math.max(vh*mix(.62,.34,narrow()),vw*.3),q=1+p*.7;
  quad(-m*.45*q-mx*36,vh-m*.52*q,m*q,m*q*TX.fernL.r,0,{tex:'fernL',w:[.006,0,0,0],c:[.5,.62,.72,1]});
  quad(vw-m*.55*q-mx*36,vh-m*.5*q,m*q,m*q*TX.fernR.r,0,{tex:'fernR',w:[.006,0,0,0],c:[.5,.62,.72,1]});
 },
 p=>{ // spring lake: long side track, the train and its mirror
  const nose=mix(.02,1.32,p),W=.5,b=.664*H;
  look(mix(.44+.1*p,cl(nose-.1),narrow()),H*.54,1.09);
  plate('plate5',[.47,.70,1.02,.0016]);
  glow(.247,.147*H,.15,[1,.93,.75,.5]);
  world(nose-W,.7*H,W,W*TX.side.r,{tex:'side',uv:[0,1,1,0],c:[.55,.68,.86,.62],w:[0,0,.0016,0],e:[.55,1.05,0,0],t:T});
  train(nose,b,W,{c:[1.02,1,.98,1]});
  for(let i=0;i<16;i++){const a=Math.max(0,Math.sin(T*(1+rnd(i))+i*4))**6;glow(rnd(i+3),(.73+.2*rnd(i+9))*H,.006,[1,1,.95,a*.9])}
  for(let i=0;i<4;i++)bird('ibis',mix(.42,1.0,p)+i*.075-.1+.02*Math.sin(T*.13),(.6-.34*p)*H+[0,.03,-.022,.05][i]+.004*Math.sin(T*2+i),.066-.007*i,i*2.3);
  const m=Math.max(vw*1.12,vh*1.3);quad((vw-m)/2-(p-.5)*vw*.1-mx*36,vh-m*TX.reeds.r*.74,m,m*TX.reeds.r,0,{tex:'reeds',w:[.0045,0,0,0]});
 },
 p=>{ // dusk at the sea: the train slows and stops, kangaroos keep going
  const nose=mix(-.02,.86,outq(p/.62));
  look(mix(.5,cl(nose-.13,.2,.72),narrow()),H*mix(.55,.5,p),mix(1.12,1.02,p));
  plate('plate6',[.6,.655,.775,.0013]);
  glow(.277,.61*H,.2+.008*Math.sin(T),[1,.55,.25,.6]);
  for(let i=0;i<22;i++){const a=Math.max(0,Math.sin(T*(1.2+rnd(i))+i*3))**5;glow(.277+(rnd(i+5)-.5)*.07,(.66+.1*rnd(i+8))*H,.005,[1,.75,.4,a])}
  for(let i=0;i<5;i++)bird('gull',1.15-((i*.07+T*.02+p*.5)%1.5),(.2+.04*Math.sin(i*1.9+T*.4)+i*.03)*H,.03,i*3.1,{c:[.5,.36,.52,1],uv:(u=>[u[2],0,u[0],1])(cell(Math.floor(T*10+i*3.1)%8,8))});
  train(nose,.833*H,.98,{c:[.72,.56,.72,1],w:[0,0,0,1]});
  glow(nose-.012,.833*H-.035,.07,[1,.8,.5,.6]);
  for(let i=0;i<3;i++){const f=Math.floor(T*11+i*3)%8;world(((T*.1+i*.15+p*.4)%1.7)-.3,(.962-.008*i)*H-.125*TX.roo.r*8,.125,.125*TX.roo.r*8,{tex:'roo',uv:cell(f,8),c:[.86,.6,.66,1]})}
  const m=Math.max(vw*1.1,vh*1.3);quad((vw-m)/2-(p-.5)*vw*.08-mx*36,vh-m*TX.dune.r*.36,m,m*TX.dune.r,0,{tex:'dune',w:[.0045,0,0,0],c:[.68,.42,.52,1]});
 }];
function leaves(n,push,al){for(let i=0;i<n;i++){const sp=.035+.05*rnd(i),q=(rnd(i+20)+T*sp+push*(.35+rnd(i+7)*.5))%1.2-.1,s=Math.min(vw,vh)*(.022+.05*rnd(i+40)**2);
 quad(((rnd(i+60)+q*.35+T*.012)%1.1-.05)*vw+Math.sin(T12*1.2+i)*s*.7,q*vh,s*(.45+.55*Math.abs(Math.sin(T12*1.1+i*2))),s,T12*(rnd(i)-.5)*2+i,{tex:'leaves',uv:cell(i%12,12),c:[1,1,1,al]})}}

// ---------- how one season turns into the next. k is 1 when the screen is fully covered, d runs -1 to 1 ----------
const veil=(c,a)=>full({k:5,c:[...c,cl(a)]});
const TURN=[
 (k,d)=>{veil([.95,.96,1],ss(.35,.9,k));for(let i=0;i<11;i++){const n='cloud'+i%6,W=Math.max(vw,vh)*(.55+.3*rnd(i));quad((rnd(i+2)*1.3-.3)*vw,vh*(.5-d*(1.5+.6*rnd(i+5)))-W*.3+(rnd(i+4)-.5)*vh*.6,W,W*TX[n].r,0,{tex:n,c:[1,1,1,ss(0,.3,k)]})}},
 (k,d)=>full({k:4,c:[.035,.06,.12,1],f:[.5,.56,asp,(1-ss(.0,.86,k))*Math.hypot(asp,1.1)*.75-.05]}),
 (k,d)=>{leaves(70,d*1.6+3,ss(0,.25,k));veil([.70,.79,.86],ss(.3,.88,k))},
 (k,d)=>veil([1,.985,.93],ss(.1,.8,k)),
 (k,d)=>{veil([mix(.25,.98,ss(-.6,.6,d)),mix(.5,.62,ss(-.6,.6,d)),mix(.8,.5,ss(-.6,.6,d))],ss(.25,.85,k));const m=Math.max(vw*1.5,vh*2);for(let i=0;i<8;i++)quad((vw-m)*rnd(i+1),vh*(1.02-ss(0,1,k)*1.25)+i*vh*.165,m,m*TX.reeds.r,0,{tex:'reeds',w:[.004,0,0,0],c:[mix(.5,.85,i/7),mix(.8,.5,(d+1)/2),mix(.8,.55,(d+1)/2),1]})}
];

// ---------- sound: every recording belongs to something you can see ----------
// one row per scene, and one per turn between scenes: music level, how open it sounds in Hz, then each looping recording
const LAY=['train','bridge','gulls','cicadas','river','leaves','wind','lake','sea'],LOOP=[12,11,24,24,24,24,24,24,30];
//        music  Hz    train bridge gulls cicad river leaves wind lake sea
const MIX=[[.5, 9000,  .3,  0,   .75, 0,   0,   0,   0,   0,   0],
 [.5,18000,  .6,  0,   0,   .7,  0,   0,   .1,  0,   0],
 [.5,16000,  0,   .45, 0,   0,   .6,  .5,  0,   0,   0],
 [.24,1500,  .3,  0,   0,   0,   0,   0,   .9,  0,   0],
 [.6,19000,  .3,  0,   0,   0,   0,   .1,  0,   1,   0],
 [.42,9000,  .3,  0,   0,   0,   0,   0,   0,   0,   1]],
 CUT=[[.5,9000,.2,0,.1,.1,0,0,.6,0,0],[.25,420,.4,1,0,0,0,0,0,0,0],[.35,2600,0,.1,0,0,.1,1,.4,0,0],[.4,1300,.8,0,0,0,0,0,.4,0,0],[.5,12000,.1,0,0,0,0,.9,0,.3,.4]];
// things that happen once, as the ride passes them: place, recording, level, seconds into the recording
const CUE=[[.5,'brakes',.55,2.6],[1.78,'horn',.7,0],[2.2,'whoosh',.8,1.2],[4.2,'whoosh',.6,1.4],[6.62,'hornfar',.7,0],[7.7,'pass',.8,2.6],[10.75,'brakes',.55,2.6]],HITS=['brakes','horn','hornfar','pass','whoosh','hop','flap'];
let ac,lp,master,gains,hits={},fired='',playing=false,speed=0,was=0,pose=[];
const snd=$('snd');
function mixAt(){let i=SCENES.findIndex(s=>pos<s.a+s.len);if(i<0)i=5;const s=SCENES[i],p=cl((pos-s.a)/s.len),e=.42/s.len,m=MIX[i],a=i?CUT[i-1]:m,b=i<5?CUT[i]:m,q=p<e?[a,m,p/e]:p>1-e?[m,b,1-(1-p)/e]:[m,m,0],k=q[2]*q[2]*(3-2*q[2]);
 return m.map((_,j)=>j===1?q[0][1]*Math.pow(q[1][1]/q[0][1],k):mix(q[0][j],q[1][j],k))}
function hit(n,g,from=0,side=0){const s=ac.createBufferSource(),v=ac.createGain();s.buffer=hits[n];v.gain.value=g;s.connect(v);let o=v;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=cl(side,-.8,.8);v.connect(o)}o.connect(master);
 if(from){v.gain.setValueAtTime(0,ac.currentTime);v.gain.linearRampToValueAtTime(g,ac.currentTime+.4)}s.start(0,from);fired=n}
// wing beats and landings are heard on the drawing that shows them
function poses(){let i=SCENES.findIndex(s=>pos<s.a+s.len);if(i<0)i=5;const p=cl((pos-SCENES[i].a)/SCENES[i].len),at=(k,n,on,f)=>{const was=pose[k];pose[k]=n;if(n===on&&was!==undefined&&was!==on)f()};
 if(i===4)for(let b=0;b<2;b++)at(b,Math.floor(T*10+b*2.3)%8,3,()=>hit('flap',.6-.2*b,0,.2));
 else if(i===5)for(let b=0;b<3;b++){const x=((T*.1+b*.15+p*.4)%1.7)-.24;at(4+b,Math.floor(T*11+b*3)%8,5,()=>{if(x>-.05&&x<1.05)hit('hop',.6-.1*b,0,x*1.4-.7)})}
 else pose=[]}
function tune(dt=0){if(!gains)return;const step=pos-was,v=Math.min(1,Math.abs(step)/Math.max(dt,.001)*1.6);
 if(dt&&step>0&&step<.25)for(const[a,n,g,f]of CUE)if(was<a&&pos>=a)hit(n,g,f);
 was=pos;speed+=(v-speed)*(1-Math.exp(-dt*(v>speed?5:1.1)));if(dt)poses();
 const m=mixAt(),n=ac.currentTime;gains[0].gain.setTargetAtTime(m[0],n,.15);lp.frequency.setTargetAtTime(Math.min(m[1],ac.sampleRate*.45),n,.12);
 for(let j=0;j<LAY.length;j++)gains[j+1].gain.setTargetAtTime(m[j+2]*(j<2?.1+.9*speed:1),n,.15)}
snd.onclick=async()=>{
 if(snd.disabled)return;
 try{
  if(!gains){ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();snd.disabled=true;snd.textContent='Loading sound';
   const bufs=await Promise.all(['song',...LAY,...HITS].map(async f=>{const r=await fetch('snd/'+f+'.mp3');if(!r.ok)throw Error(f+' '+r.status);return ac.decodeAudioData(await r.arrayBuffer())}));
   HITS.forEach((n,j)=>hits[n]=bufs[LAY.length+1+j]);
   master=ac.createGain();master.gain.value=0;master.connect(ac.destination);lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=.5;lp.connect(master);
   gains=bufs.slice(0,LAY.length+1).map((b,j)=>{const g=ac.createGain(),s=ac.createBufferSource();g.gain.value=0;s.buffer=b;s.loop=true;if(j){s.loopStart=.3;s.loopEnd=.3+LOOP[j-1]}s.connect(g).connect(j?master:lp);s.start(0,j?.3:0);return g});was=pos;snd.disabled=false}
  playing=!playing;if(playing){await ac.resume();was=pos}tune();master.gain.setTargetAtTime(playing?.9:0,ac.currentTime,playing?.3:.12);if(!playing)setTimeout(()=>{if(!playing)ac.suspend()},700);
  snd.textContent=playing?'Sound off':'Sound on'
 }catch(e){console.error(e);snd.disabled=false;snd.textContent='Sound did not load, try again'}
};
document.addEventListener('visibilitychange',()=>{if(ac&&playing)document.hidden?ac.suspend():ac.resume()});
window.SOUND=()=>gains&&[ac.state,Math.round(lp.frequency.value),fired,...gains.map((g,j)=>(j?LAY[j-1]:'music')+' '+g.gain.value.toFixed(2)).filter(x=>!x.endsWith('0.00'))].join(', ');

// ---------- clock, scroll and cursor ----------
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mgx=e.clientX/innerWidth*2-1;mgy=e.clientY/innerHeight*2-1}});
let pos=0,last=0,on=-1;
const near=.24;
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(.06,(now-last)/1000||0);last=now;if(document.hidden)return;
 if(!still){T+=dt;mx+=(mgx-mx)*(1-Math.exp(-dt*4));my+=(mgy-my)*(1-Math.exp(-dt*4))}T12=Math.floor(T*12)/12;
 const goal=cl(scrollY/span())*TOTAL;pos=still?goal:pos+(goal-pos)*(1-Math.exp(-dt*7));if(Math.abs(goal-pos)<.0004)pos=goal;
 if(cv.clientWidth!==vw||cv.clientHeight!==vh)size();
 let i=SCENES.findIndex(s=>pos<s.a+s.len);if(i<0)i=5;
 const s=SCENES[i],p=cl((pos-s.a)/s.len);
 DRAW[i](p);if(playing)tune(dt);
 for(let j=1;j<6;j++){const d=(pos-SCENES[j].a)/near;if(Math.abs(d)<1)TURN[j-1](1-Math.abs(d),d)}
 caps.forEach((c,j)=>{const[a,b]=SCENES[j].show,o=j===i?ss(a,a+.06,p)*(1-ss(b-.06,b,p)):0;c.style.opacity=o;c.style.visibility=o>.01?'visible':'hidden';c.style.transform=`translateY(${(1-o)*18}px)`});
 const to=i?0:1-ss(.05,.17,p);$('title').style.opacity=to;$('title').style.visibility=to>.01?'visible':'hidden';$('title').style.transform=`translateY(${-(1-to)*60}px)`;
 const eo=i===5?ss(.66,.78,p):0;$('end').style.opacity=eo;$('end').style.visibility=eo>.01?'visible':'hidden';
 if(i!==on){on=i;stops.forEach((b,j)=>b.setAttribute('aria-current',j===i))}
}
async function boot(){
 if(!gl){$('load').textContent='This page needs WebGL, which is switched off in this browser.';return}
 init();size();addEventListener('resize',size);let n=0;
 await Promise.all(IMG.map(async f=>{const im=new Image(),u='img/'+f+'.webp';let o;try{const r=await fetch(u);if(!r.ok)throw r.status;im.src=o=URL.createObjectURL(await r.blob())}catch{im.src=u}
  await im.decode();addTex(f,im);if(o)URL.revokeObjectURL(o);$('bar').style.width=++n/IMG.length*100+'%'}));
 pos=cl(scrollY/span())*TOTAL;requestAnimationFrame(frame);$('load').classList.add('off');window.READY=true}
boot().catch(e=>{console.error(e);$('load').firstChild.textContent='A picture did not load. Please refresh the page.'});
}
