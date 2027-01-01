/* A GPU-accelerated living illustration, not a navigable 3D scene.
   Source coordinates are aligned to the original object-fit image, keeping the moon link in place. */
(() => {
  "use strict";
  const hero = document.querySelector(".hero");
  const original = hero?.querySelector(".landscape");
  const surface = hero?.querySelector(".cinematic-landscape");
  const toggle = document.getElementById("cinematic-toggle");
  if (!original || !surface || !toggle) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");
  const vertex = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  gl_Position = vec4(a_position,0.0,1.0);
  v_uv=vec2(a_position.x*.5+.5,.5-a_position.y*.5);
}`;
  const frag = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_art;
uniform vec2 u_view;
uniform vec2 u_image;
uniform float u_position;
uniform float u_time;
uniform float u_scroll;
uniform vec2 u_pointer;
float oval(vec2 p,vec2 center,vec2 radius){
  vec2 q=(p-center)/radius;
  return 1.0-smoothstep(.1,1.0,dot(q,q));
}
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  float fit=max(u_view.x/u_image.x,u_view.y/u_image.y);
  vec2 origin=(u_view-u_image*fit)*vec2(u_position,.5);
  vec2 uv=(v_uv*u_view-origin)/(u_image*fit);
  float t=u_time;
  /* Layered, small optical movement, with still edges and a stable central moon. */
  float depth=smoothstep(.26,.85,uv.y);
  float rim=smoothstep(0.0,.055,uv.x)*smoothstep(0.0,.055,1.0-uv.x)*smoothstep(0.0,.055,uv.y)*smoothstep(0.0,.055,1.0-uv.y);
  float lunar=oval(uv,vec2(.755,.264),vec2(.095,.18));
  vec2 p=uv+(u_pointer*vec2(.005,.006)*(depth+.24)+vec2(0.0,-u_scroll*.007*depth))*rim*(1.0-lunar);
  float cloud=oval(uv,vec2(.55,.365),vec2(.32,.145));
  p.x+=cloud*(sin(t*.23+uv.y*14.0)*.004+sin(t*.09)*.002);
  /* Warp the red scarf and coat in localized, feathered regions; the knot stays fixed. */
  float scarf=oval(uv,vec2(.65,.555),vec2(.105,.12))*(1.0-smoothstep(.695,.756,uv.x));
  p.y+=scarf*(sin(uv.x*71.0-t*2.1)*.013+sin(uv.x*39.0+t*1.1)*.005);
  p.x+=scarf*sin(uv.x*42.0-t*1.5)*.002;
  float coat=oval(uv,vec2(.706,.65),vec2(.052,.092));
  p.x+=coat*.0045*sin(uv.y*36.0+t*1.7);
  p.y+=coat*.003*sin(uv.y*62.0-t*1.47);
  vec3 c=texture2D(u_art,clamp(p,0.001,.999)).rgb;
  /* Fine auroral bands drift through the upper sky, never covering the whole painting. */
  float sky=oval(uv,vec2(.45,.14),vec2(.34,.19))*(1.0-lunar);
  float curtain=.157+.065*sin(uv.x*11.0+t*.24)+.025*sin(uv.x*25.0-t*.31);
  float ribbon=exp(-abs(uv.y-curtain)*38.0)*(.52+.48*sin(uv.x*24.0+t*.28));
  float ribbon2=exp(-abs(uv.y-curtain-.035)*25.0);
  float rays=.70+.30*sin(uv.x*210.0+sin(uv.x*30.0+t*.3));
  c+=sky*rays*(vec3(.035,.225,.168)*ribbon+vec3(.035,.075,.135)*ribbon2)*(.83+.17*sin(t*.24));
  /* Slow cyan moon halo; golden lamps in the valley fluctuate in separate clusters. */
  float halo=oval(uv,vec2(.755,.264),vec2(.17,.32));
  c+=vec3(.01,.026,.044)*halo*(.5+.5*sin(t*.34));
  float village=oval(uv,vec2(.514,.835),vec2(.15,.18));
  float gold=smoothstep(.04,.24,c.r-c.b)*smoothstep(.32,.8,c.r);
  c+=village*gold*(.055+.045*sin(t*2.3+uv.x*390.0+uv.y*180.0))*vec3(1.0,.65,.21);
  /* Minute star glints sit on top of the distant sky. */
  vec2 cell=floor(uv*vec2(62.,30.));
  vec2 starPos=vec2(hash(cell+12.),hash(cell+17.))*.72+.14;
  float star=1.0-smoothstep(.015,.085,length(fract(uv*vec2(62.,30.))-starPos));
  float starMask=(1.0-smoothstep(.18,.38,uv.y))*(1.0-lunar)*smoothstep(.92,.985,hash(cell+9.));
  float pulse=pow(.5+.5*sin(t*1.5+hash(cell)*19.),4.0);
  c+=vec3(.29,.48,.63)*star*starMask*pulse;
  /* A brief wandering meteor, about once every thirteen seconds. */
  float phase=mod(t+2.4,13.0);
  float flight=clamp((phase-1.0)/1.55,0.0,1.0);
  vec2 head=vec2(.66,.065)+flight*vec2(-.23,.16);
  vec2 q=(uv-head)*vec2(2.34,1.0);
  vec2 dir=normalize(vec2(.54,-.16));
  float along=dot(q,dir);
  float across=abs(q.x*dir.y-q.y*dir.x);
  float tail=exp(-across*780.0)*exp(-max(along,0.0)*12.0)*smoothstep(-.009,.006,along)*(1.0-smoothstep(.11,.26,along));
  float tip=exp(-length(q)*280.0);
  float flash=smoothstep(1.0,1.3,phase)*(1.0-smoothstep(2.25,2.55,phase));
  c+=vec3(.38,.78,1.0)*flash*(tail*.55+tip*.95);
  gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);
}`;
  let gl, program, uniforms, buffer, texture, frame=0, last=0, elapsed=0, visible=false, lost=false;
  let enabled=true, ready=false, pointerX=0, pointerY=0, currentX=0, currentY=0, scrollProgress=0;
  let viewWidth=0,viewHeight=0,position=.72;
  const root=document.documentElement;
  try { enabled=localStorage.getItem("sichil-cinematic-motion")!=="off"; } catch (_) {}
  function compile(type, source){
    const shader=gl.createShader(type); gl.shaderSource(shader,source); gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){ gl.deleteShader(shader); throw new Error("Motion shader unsupported"); }
    return shader;
  }
  function updateButton(){
    toggle.setAttribute("aria-pressed",String(enabled&&!motion.matches));
    toggle.title=enabled?"关闭电影画面动效":"开启电影画面动效";
    root.classList.toggle("cinematic-paused",!enabled||motion.matches);
    root.classList.toggle("cinematic-lite-active",root.classList.contains("cinematic-lite")&&enabled&&!motion.matches&&visible&&!document.hidden&&!document.querySelector("dialog[open]"));
  }
  function resize(){
    if(!ready||lost)return;
    viewWidth=original.clientWidth;
    viewHeight=original.clientHeight;
    if(!viewWidth||!viewHeight)return;
    position=parseFloat(getComputedStyle(original).objectPosition)/100 || .72;
    const maxPixels=coarse.matches?560000:1300000;
    const ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(maxPixels/(viewWidth*viewHeight)));
    surface.width=Math.max(1,Math.round(viewWidth*ratio));
    surface.height=Math.max(1,Math.round(viewHeight*ratio));
    gl.viewport(0,0,surface.width,surface.height);
    gl.uniform2f(uniforms.u_view,viewWidth,viewHeight);
    gl.uniform1f(uniforms.u_position,position);
    const rect=hero.getBoundingClientRect();
    scrollProgress=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height)));
  }
  function active(){
    return ready&&!lost&&enabled&&!motion.matches&&visible&&!document.hidden&&!document.querySelector("dialog[open]");
  }
  function draw(now){
    frame=0;
    if(!active())return;
    const interval=coarse.matches?41:32;
    if(!last||now-last>=interval){
      const delta=last?Math.min((now-last)/1000,.075):0;
      elapsed=(elapsed+delta)%3900;
      last=now;
      currentX+=(pointerX-currentX)*.085;
      currentY+=(pointerY-currentY)*.085;
      gl.uniform1f(uniforms.u_time,elapsed);
      gl.uniform1f(uniforms.u_scroll,scrollProgress);
      gl.uniform2f(uniforms.u_pointer,currentX,currentY);
      gl.drawArrays(gl.TRIANGLES,0,6);
      surface.hidden=false;
    }
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;last=0;
    if(!enabled||motion.matches||lost){ surface.hidden=true; }
    if(active())frame=requestAnimationFrame(draw);
    updateButton();
  }
  // Devices without WebGL still get a lightweight moving panorama and artwork effects.
  function initializeFallback(){
    surface.hidden=true; root.classList.add("cinematic-ready","cinematic-lite");
    toggle.hidden=false; sync();
  }
  function initialize(){
    if(ready||lost||!original.naturalWidth)return;
    try {
      gl=surface.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:"low-power"});
      if(!gl){initializeFallback();return;}
      const vs=compile(gl.VERTEX_SHADER,vertex), fs=compile(gl.FRAGMENT_SHADER,frag);
      program=gl.createProgram(); gl.attachShader(program,vs); gl.attachShader(program,fs); gl.linkProgram(program);
      gl.deleteShader(vs);gl.deleteShader(fs);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error("Motion shader link failed");
      gl.useProgram(program);
      uniforms={};
      for(const key of ["u_art","u_view","u_image","u_position","u_time","u_scroll","u_pointer"]) uniforms[key]=gl.getUniformLocation(program,key);
      buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
      const location=gl.getAttribLocation(program,"a_position");
      gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
      texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,original);
      gl.uniform1i(uniforms.u_art,0);
      gl.uniform2f(uniforms.u_image,original.naturalWidth,original.naturalHeight);
      ready=true; root.classList.remove("cinematic-lite","cinematic-lite-active"); root.classList.add("cinematic-ready");toggle.hidden=false; resize();sync();
    }catch(_){ initializeFallback(); }
  }
  surface.addEventListener("webglcontextlost",event=>{
    event.preventDefault();lost=true;ready=false;initializeFallback();
  });
  surface.addEventListener("webglcontextrestored",()=>{lost=false;initialize();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(original);
  const reel=document.querySelector(".reel"); if(reel)new IntersectionObserver(([entry])=>root.classList.toggle("motion-reel-visible",entry.isIntersecting)).observe(reel);
  new ResizeObserver(resize).observe(original);
  document.addEventListener("visibilitychange",sync);
  new MutationObserver(sync).observe(document.body,{subtree:true,attributeFilter:["open"]});
  motion.addEventListener("change",()=>{if(!motion.matches)initialize();sync();});
  coarse.addEventListener("change",()=>{resize();sync();});
  toggle.addEventListener("click",()=>{enabled=!enabled;try{localStorage.setItem("sichil-cinematic-motion",enabled?"on":"off");}catch(_){}sync();});
  hero.addEventListener("pointermove",event=>{
    if(event.pointerType!=="mouse")return;
    const rect=hero.getBoundingClientRect();
    pointerX=Math.max(-1,Math.min(1,(event.clientX-rect.left)/rect.width*2-1));
    pointerY=Math.max(-1,Math.min(1,(event.clientY-rect.top)/rect.height*2-1));
  },{passive:true});
  hero.addEventListener("pointerleave",()=>{pointerX=pointerY=0;});
  window.addEventListener("scroll",()=>{
    const rect=hero.getBoundingClientRect();
    scrollProgress=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height)));
  },{passive:true});
  if(!motion.matches) {
    if(original.complete)initialize();
    else original.addEventListener("load",initialize,{once:true});
  }
})();