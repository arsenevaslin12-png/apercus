/* Modèles architecturaux locaux. Les cotes sont en mètres, Z est vertical.
   Rendu à la demande, sans télémétrie ni bibliothèque externe. */
(()=>{
'use strict';
const host=document.querySelector('[data-villa]'),id=Number(host.dataset.villa);
const root=new URL('.',document.currentScript.src);
const one=(s,el=document)=>el.querySelector(s);
const photos=[...document.querySelectorAll('a.vue')];
const icon=(d)=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const cube=icon('M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10');
const dialog=document.createElement('dialog');
dialog.className='visite';
dialog.setAttribute('aria-labelledby','nomVilla');
dialog.innerHTML='<div class="visitTop"><div><strong id="nomVilla">'+host.dataset.nom+'</strong><small>Étude fictive · Vue libre et rendus</small></div><button class="dismiss" aria-label="Fermer">'+icon('m6 6 12 12M18 6 6 18')+'</button></div>'+
'<div class="space"><canvas aria-label="Maquette 3D. Utilisez les flèches pour tourner et les touches plus et moins pour zoomer." tabindex="0"></canvas><img class="shot" alt="" hidden><div class="hint" role="status"></div><div class="camtools"><button aria-label="Éloigner">'+icon('M5 12h14')+'</button><button aria-label="Recentrer la vue">'+icon('M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0')+'</button><button aria-label="Rapprocher">'+icon('M5 12h14m-7-7v14')+'</button></div></div>'+
'<div class="visitTabs" aria-label="Vues de la maison"><button class="orbit">'+cube+'<span>3D</span></button>'+photos.map((a,i)=>'<button aria-label="Rendu '+(i+1)+'" style="background-image:url('+a.href+')"></button>').join('')+'</div>';
document.body.append(dialog);
const q=s=>one(s,dialog),c=q('canvas'),img=q('.shot'),hint=q('.hint'),bar=q('.camtools'),btns=[...dialog.querySelectorAll('.visitTabs button')];
let index=0,scene=null,loading=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function mesh(model){
 const vertices=[],clear=[];
 for(const [m,x,y,z,w,d,h,ry,rz] of model.parts){
  const co=Math.cos(ry),si=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  function rot(a,b,k){let u=a*co+k*si;return [u*cz-b*sz,u*sz+b*cz,k*co-a*si]}
  const pts=[];
  for(const s of [-1,1])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const v=rot(w*.5*a,d*.5*b,h*.5*s);pts.push([x+v[0],y+v[1],z+v[2]]);
  }
  const col=model.palette[m].match(/../g).map(k=>parseInt(k,16)/255);
  const target=m===7?clear:vertices;
  for(const [i,j,k,l,a,b,t] of [[3,2,1,0,0,0,-1],[4,5,6,7,0,0,1],[0,1,5,4,0,-1,0],[1,2,6,5,1,0,0],[2,3,7,6,0,1,0],[3,0,4,7,-1,0,0]]){
   const norm=rot(a,b,t);
   for(const p of [i,j,k,i,k,l])target.push(...pts[p],...norm,...col,m);
  }
 }
 return {array:new Float32Array(vertices.concat(clear)),solid:vertices.length/10,glass:clear.length/10}
}
// Z-buffer logiciel pour les navigateurs mobiles sans WebGL 2.
function cpuRenderer(canvas,geometry){
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Canvas 2D');
 const {array:a,solid,glass}=geometry;
 const total=solid+glass,proj=new Float32Array(3*total),sun=new Float32Array(3*total);
 const side=768,shade=new Float32Array(side*side);
 let buffer,depth;
 const byte=n=>Math.min(255,Math.max(0,n))|0;
 function triangles(p,w,h,zbuf,pix){
  const count=pix?total:solid;
  for(let i=0;i<count;i+=3){
   const j=i*3,b=i*10;
   const X=p[j],Y=p[j+1],Z=p[j+2],x1=p[j+3]-X,y1=p[j+4]-Y,x2=p[j+6]-X,y2=p[j+7]-Y;
   const area=x1*y2-y1*x2;
   if(area>=-.001||Z<=0||p[j+5]<=0||p[j+8]<=0)continue;
   const loX=Math.max(0,Math.ceil(X+Math.min(0,x1,x2))),hiX=Math.min(w-1,Math.floor(X+Math.max(0,x1,x2)));
   const loY=Math.max(0,Math.ceil(Y+Math.min(0,y1,y2))),hiY=Math.min(h-1,Math.floor(Y+Math.max(0,y1,y2)));
   if(loX>hiX||loY>hiY)continue;
   const du=y2/area,dv=-y1/area,uz=p[j+5]-Z,vz=p[j+8]-Z;
   const k=a[b+9],N=Math.max(0,.48*a[b+3]-.64*a[b+4]+.6*a[b+5]);
   const ambient=(.78+.22*a[b+5]+.08*a[b+3]);
   let r=a[b+6]*255,g=a[b+7]*255,bl=a[b+8]*255;
   if(k===9&&a[b+2]<0&&a[b+5]>.5){r=164;g=172;bl=115}
   if(k===9&&a[b+2]>0){r=74;g=89;bl=53}
   if(k===9&&a[b+5]<.1&&a[b+2]<0){r=112;g=87;bl=66}
   for(let y=loY;y<=hiY;y++){
    let u=(loX-X)*du-(y-Y)*x2/area,v=(loX-X)*dv+(y-Y)*x1/area;
    for(let x=loX,t=y*w+x;x<=hiX;x++,t++,u+=du,v+=dv){
     if(u<-.00001||v<-.00001||u+v>1.00001)continue;
     const z=Z+u*uz+v*vz;
     if(z<=zbuf[t])continue;
     if(!pix){zbuf[t]=z;continue}
     const off=t*4;
     if(k===7){pix[off]=pix[off]*.49+36;pix[off+1]=pix[off+1]*.49+58;pix[off+2]=pix[off+2]*.49+63;pix[off+3]=255;continue}
     zbuf[t]=z;
     let direct=0;
     if(N>0){
      const U=u*p[j+5]/z,V=v*p[j+8]/z,T=1-U-V;
      const sx=(sun[j]*T+sun[j+3]*U+sun[j+6]*V+.5)|0,sy=(sun[j+1]*T+sun[j+4]*U+sun[j+7]*V+.5)|0;
      const sz=sun[j+2]*T+sun[j+5]*U+sun[j+8]*V;
      if(shade[sy*side+sx]<sz+.026/N+.012)direct=N;
     }
     pix[off]=byte(r*(ambient*.74+direct*.655));pix[off+1]=byte(g*(ambient*.79+direct*.535));pix[off+2]=byte(bl*(ambient*.87+direct*.38));pix[off+3]=255;
    }
   }
  }
 }
 for(let i=0,j=0;i<a.length;i+=10,j+=3){
  let x=a[i],y=a[i+1],z=a[i+2];
  sun[j]=side*(.5+(.8*x+.6*y)/42);sun[j+1]=side*(.5-(-.36*x+.48*y+.8*z)/42);sun[j+2]=21+.48*x-.64*y+.6*z;
 }
 triangles(sun,side,side,shade,null);
 return (w,h,x,y,k,j,d,f)=>{
  if(!buffer||w!==buffer.width||h!==buffer.height){buffer=ctx.createImageData(w,h);depth=new Float32Array(w*h)}
  depth.fill(0);buffer.data.fill(0);
  for(let i=0,l=0;i<a.length;i+=10,l+=3){
   let A=a[i],B=a[i+1]+(id===0?2.45:1),C=a[i+2]-[1.35,2.52,2.06][id],q=x*A+y*B;
   let inv=1/(d-k*q-j*C),s=.5*h*f*inv;
   proj[l]=w*.5+s*(-y*A+x*B);proj[l+1]=h*.5-s*(k*C-j*q);proj[l+2]=inv;
  }
  triangles(proj,w,h,depth,buffer.data);ctx.putImageData(buffer,0,0)
 }
}

function start(model){
 const g=c.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false});
 const render=g?hardware(model):cpuRenderer(c,mesh(model));
 function hardware(model){
 const {array,solid,glass}=mesh(model);
 const vert=`#version 300 es
 layout(location=0) in vec3 p;
 layout(location=1) in vec3 n;
 layout(location=2) in vec3 col;
 layout(location=3) in float kind;
 uniform vec3 eye,X,Y,Z;
 uniform vec2 lens;
 uniform bool light;
 out vec3 P,N,C,S;
 flat out int K;
 void main(){
  P=p;N=n;C=col;K=int(kind+.5);
  S=vec3(dot(p,vec3(.8,.6,0.)),dot(p,vec3(-.36,.48,.8)),dot(p,vec3(-.48,.64,-.6)))/21.;
  if(light) gl_Position=vec4(S,1.);
  else {
   vec3 d=p-eye;
   float z=dot(d,Z);
   gl_Position=vec4(dot(d,X)*lens.x,dot(d,Y)*lens.y,1.002*z-.2,z);
  }
 }`;
 const frag=`#version 300 es
 precision highp float;
 precision highp int;
 in vec3 P,N,C,S;
 flat in int K;
 uniform vec3 eye;
 uniform highp sampler2DShadow depths;
 out vec4 outColor;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 void main(){
  vec3 n=normalize(N),v=normalize(eye-P),r=reflect(-v,n);
  float nl=max(dot(n,vec3(.48,-.64,.6)),0.);
  vec3 s=S*.5+.5;s.z-=.00034+.0039*(1.-nl);
  float sh=0.;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) sh+=texture(depths,s+vec3(float(i),float(j),0.)/1536.)/9.;
  vec3 color=C;
  vec2 uv=abs(n.z)>.7?P.xy:vec2(P.x+P.y,P.z);
  float grain=hash(gl_FragCoord.xy);
  color*=.975+.05*grain;
  if(K==5||K==3||K==19)color*=.84+.25*noise(uv*vec2(38.,1.4))+.09*noise(uv*vec2(120.,6.));
  if(K==0||K==15||K==4||K==16)color*=.93+.14*noise(uv*7.);
  if(K==9){
   
   color=mix(vec3(.56,.59,.395),vec3(.7,.712,.51),noise(P.xy*.8)*.72+grain*.28);
   color*=.76+.24*smoothstep(.03,1.5,max(abs(P.x)-7.6,abs(P.y)-3.6));
   if(P.z<0. && n.z<.2)color=vec3(.47,.392,.284); if(P.z>0.)color=vec3(.28,.36,.19)*(.9+.16*grain);
  }
  float sky=.78+.22*n.z+.08*n.x;
  vec3 l=vec3(.74,.79,.87)*sky+vec3(.655,.535,.38)*sh*nl;
  color=color*l;
  if(K==18||K==2)color+=.1*pow(max(r.z,0.),2.);
  float a=1.;
  if(K==7||K==8){
   if(K==8)r.z+=.12*noise(P.xy*vec2(7.,45.));
   vec3 scene=mix(vec3(.25,.33,.23),vec3(.81,.88,.92),smoothstep(.04,.19,r.z+.1*noise(r.xy*18.)));
   if(K==8)color=mix(vec3(.13,.5,.5),scene,.29)+.065*noise(uv*vec2(6.,46.));
   else{color=mix(vec3(.13,.24,.25),scene,.48);a=.48+.45*pow(1.-abs(dot(n,v)),3.);}
  }
  if(K==12)color=vec3(1.,.84,.52);
  outColor=vec4(color,a);
 }`;
 function program(f){
  const o=g.createProgram();
  for(const [type,src] of [[g.VERTEX_SHADER,vert],[g.FRAGMENT_SHADER,f]]){
   let a=g.createShader(type);g.shaderSource(a,src);g.compileShader(a);
   if(!g.getShaderParameter(a,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(a));
   g.attachShader(o,a);g.deleteShader(a)
  }
  g.linkProgram(o);if(!g.getProgramParameter(o,g.LINK_STATUS))throw Error(g.getProgramInfoLog(o));return o
 }
 const shader=program(frag),depth=program('#version 300 es\nprecision highp float;void main(){}');
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,array,g.STATIC_DRAW);
 for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i===3?1:3,g.FLOAT,false,40,12*i)}
 g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);
 const shadow=g.createTexture(),fbo=g.createFramebuffer();
 g.bindTexture(g.TEXTURE_2D,shadow);
 g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,1536,1536);
 for(const [key,val] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE]])g.texParameteri(g.TEXTURE_2D,key,val);
 g.bindFramebuffer(g.FRAMEBUFFER,fbo);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,shadow,0);
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Depth');
 g.useProgram(depth);g.uniform1i(g.getUniformLocation(depth,'light'),1);
 g.viewport(0,0,1536,1536);g.clear(g.DEPTH_BUFFER_BIT);g.disable(g.CULL_FACE);g.drawArrays(g.TRIANGLES,0,solid);
 g.enable(g.CULL_FACE);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(shader);
 const uni=k=>g.getUniformLocation(shader,k);
 return function(w,h,x,y,k,j,dist,f){
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.uniform3f(uni('eye'),dist*x*k,dist*y*k-(id===0?2.45:1),dist*j+[1.35,2.52,2.06][id]);
  g.uniform3f(uni('X'),-y,x,0);g.uniform3f(uni('Y'),-x*j,-y*j,k);g.uniform3f(uni('Z'),-x*k,-y*k,-j);
  g.uniform2f(uni('lens'),f*h/w,f);
  g.drawArrays(g.TRIANGLES,0,solid);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.drawArrays(g.TRIANGLES,solid,glass);g.depthMask(true);g.disable(g.BLEND);
 };
 }
 let az,el,zoom,pending=false;
 function reset(){az=[.48,-.49,.42][id];el=.337;zoom=1;refresh()}
 function refresh(){if(!pending){pending=true;requestAnimationFrame(draw)}}
 function draw(){
  pending=false;if(!dialog.open||index)return;
  const px=Math.min(2,window.devicePixelRatio||1,(g?1700:1100)/Math.max(1,c.clientWidth),(g?1550:1040)/Math.max(1,c.clientHeight));
  const w=Math.round(c.clientWidth*px),h=Math.round(c.clientHeight*px);if(!w||!h)return;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const x=Math.sin(az),y=-Math.cos(az),k=Math.cos(el),j=Math.sin(el),dist=31/zoom;
  const f=Math.min(w/h,1.58)*2.65;
  render(w,h,x,y,k,j,dist,f);
 }
 function move(dx,dy,scale=1){az-=dx;el=clamp(el+dy,.047,1.47);zoom=clamp(zoom*scale,.55,2.45);refresh()}
 const points=new Map(),sep=()=>{const [a,b]=points.values();return Math.max(2,Math.hypot(a[0]-b[0],a[1]-b[1]))};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])};
 c.onpointermove=e=>{if(!points.has(e.pointerId))return;let [x,y]=points.get(e.pointerId),d=points.size===2?sep():0;points.set(e.pointerId,[e.clientX,e.clientY]);if(d)move(0,0,sep()/d);else move((e.clientX-x)*4/c.clientWidth,(e.clientY-y)*2.7/c.clientHeight)};
 c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>points.delete(e.pointerId);
 c.onwheel=e=>{e.preventDefault();move(0,0,Math.exp(-e.deltaY*.0015))};
 c.onkeydown=e=>{let k={ArrowRight:[-.15,0],ArrowLeft:[.15,0],ArrowDown:[0,-.12],ArrowUp:[0,.12],'+':[0,0,1.2],'-':[0,0,.833]}[e.key];if(k){e.preventDefault();move(...k)}if(e.key==='Home')reset()};
 [...bar.children].forEach((b,i)=>b.onclick=()=>i===1?reset():move(0,0,i===0?.8:1.25));
 new ResizeObserver(refresh).observe(c);
 reset();return {refresh,reset}
}
function unavailable(){btns[0].disabled=true;select(1);hint.textContent='3D indisponible sur ce navigateur. Les rendus restent accessibles.'}
function select(i){
 index=i;btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 c.hidden=bar.hidden=!!i;img.hidden=!i;dialog.classList.toggle('photoMode',!!i);
 if(i){
  img.src=photos[i-1].href;img.alt=one('img',photos[i-1]).alt;hint.textContent=img.alt;
 }else if(scene){hint.textContent='Glissez pour tourner · Pincez pour zoomer';scene.refresh()}
 else{
  hint.textContent='Ouverture du modèle 3D…';
  if(!loading)loading=fetch(new URL('villa'+id+'.json',root)).then(r=>r.json()).then(model=>{scene=start(model);if(!index)select(0)}).catch(e=>{console.warn(e);unavailable()})
 }
}
c.addEventListener('webglcontextlost',unavailable);
function open(i){dialog.showModal();document.documentElement.classList.add('inVisit');select(i);if(!i&&scene)scene.reset();q('.dismiss').focus()}
q('.dismiss').onclick=()=>dialog.close();dialog.onclose=()=>document.documentElement.classList.remove('inVisit');
btns.forEach((b,i)=>b.onclick=()=>select(i));
photos.forEach((a,i)=>a.onclick=e=>{if(!dialog.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(!i&&!btns[0].disabled?0:i+1)});
dialog.onkeydown=e=>{if(index&&['ArrowLeft','ArrowRight'].includes(e.key))select(1+(index-1+(e.key==='ArrowRight'?1:-1)+photos.length)%photos.length)};
})();
