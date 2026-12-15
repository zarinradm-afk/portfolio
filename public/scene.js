/* MAZR cinematic hero scene.
   One full-screen fragment shader (raw WebGL, no dependencies): a lit sculptural ring that the
   camera travels through as the hero scrolls, ending in a pixel-mosaic dissolve into the next chapter.
   Progressive enhancement: any failure leaves the original CSS hero untouched. */
(() => {
  const hero = document.querySelector('.home .hero');
  const stage = document.querySelector('.home .hero-stage');
  const canvas = hero && hero.querySelector('.hero-scene');
  if (!canvas || !stage) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;

  const vertexSource = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fragmentSource = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uScroll; uniform vec2 uPointer; uniform float uBlock;
const vec3 NIGHT = vec3(.035,.114,.145);
const vec3 COBALT = vec3(.129,.294,.82);
const vec3 LIME = vec3(.765,1.,.282);
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float torus(vec3 p,float R,float r){vec2 q=vec2(length(p.xz)-R,p.y);return length(q)-r;}
float map(vec3 p){
  vec3 a=p; a.xz*=rot(uTime*.18+uPointer.x*.9+uScroll*1.4); a.yz*=rot(1.05+uPointer.y*.5+uScroll*1.9);
  vec3 b=p; b.xy*=rot(-uTime*.11+.6); b.yz*=rot(.5-uScroll*1.2);
  return min(torus(a,.62,.2),torus(b,1.12,.035));
}
vec3 normalAt(vec3 p){
  vec2 e=vec2(.0015,-.0015);
  return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
}
void main(){
  float blk=max(uBlock,1.);
  vec2 fc=floor(gl_FragCoord.xy/blk)*blk+.5*blk;
  float glitch=smoothstep(.55,.92,uScroll);
  fc.x+=(hash(vec2(floor(fc.y/blk),floor(uTime*7.)))-.5)*uRes.x*.05*glitch;
  vec2 uv=(fc-.5*uRes)/uRes.y;
  vec3 ro=vec3(uPointer*.12,3.5-uScroll*3.05);
  vec3 rd=normalize(vec3(uv,-1.55));
  float t=0.,dmin=9.;
  bool hit=false;
  for(int i=0;i<56;i++){
    float d=map(ro+rd*t);
    dmin=min(dmin,d);
    if(d<.002){hit=true;break;}
    t+=d;
    if(t>7.)break;
  }
  vec3 col=NIGHT*.55+COBALT*.20*exp(-dot(uv,uv)*2.2);
  col+=COBALT*.35*exp(-abs(length(uv)-.62)*7.)*.35;
  if(hit){
    vec3 p=ro+rd*t; vec3 n=normalAt(p);
    vec3 l=normalize(vec3(-.55,.75,.6));
    float diff=max(dot(n,l),0.);
    float spec=pow(max(dot(reflect(-l,n),-rd),0.),42.);
    float rim=pow(1.-max(dot(n,-rd),0.),3.);
    vec3 rr=reflect(rd,n);
    vec3 env=mix(NIGHT,COBALT,smoothstep(-.3,.9,rr.y))+LIME*pow(max(.7*rr.y-.5*rr.x,0.),5.);
    col=NIGHT*.4+LIME*diff*.5+LIME*spec*1.1+COBALT*rim*1.5+env*.32;
  }
  col+=mix(COBALT,LIME,.35)*exp(-dmin*7.)*.28*(1.-float(hit));
  col*=smoothstep(0.,1.4,uTime);
  col=mix(col,NIGHT,smoothstep(.86,1.,uScroll));
  col*=1.-.55*dot(uv*.8,uv*.8);
  col+=(hash(gl_FragCoord.xy+uTime*61.)-.5)*.065;
  gl_FragColor=vec4(col,1.);
}`;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  }
  const vs = compile(gl.VERTEX_SHADER, vertexSource);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vs || !fs) return;
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const location = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
  const u = name => gl.getUniformLocation(program, name);
  const uRes = u('uRes'), uTime = u('uTime'), uScroll = u('uScroll'), uPointer = u('uPointer'), uBlock = u('uBlock');

  const small = matchMedia('(max-width: 720px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
  const quality = small ? .55 : .85;
  let width = 0, height = 0, scale = 1;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    scale = dpr * quality;
    width = Math.max(2, Math.round(canvas.clientWidth * scale));
    height = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let target = 0, smooth = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  function readScroll() {
    const rect = stage.getBoundingClientRect();
    const range = Math.max(1, stage.offsetHeight - innerHeight);
    target = clamp(-rect.top / range, 0, 1);
  }

  let running = false, visible = true, frame = 0, start = 0;
  function draw(now) {
    frame = 0;
    if (!running) return;
    if (!start) start = now;
    readScroll();
    smooth += (target - smooth) * .14;
    pointer.x += (pointer.tx - pointer.x) * .06;
    pointer.y += (pointer.ty - pointer.y) * .06;
    const dissolve = clamp((smooth - .55) / .4, 0, 1);
    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform1f(uScroll, smooth);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.uniform1f(uBlock, 1 + dissolve * dissolve * 46 * scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!hero.classList.contains('has-scene')) hero.classList.add('has-scene');
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    const should = visible && !document.hidden;
    if (should && !running) { running = true; frame = requestAnimationFrame(draw); }
    if (!should && running) { running = false; cancelAnimationFrame(frame); }
  }

  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: 0 }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  addEventListener('resize', resize, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', event => {
      const box = hero.getBoundingClientRect();
      pointer.tx = ((event.clientX - box.left) / box.width - .5) * 2;
      pointer.ty = -((event.clientY - box.top) / box.height - .5) * 2;
    }, { passive: true });
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    running = false;
    cancelAnimationFrame(frame);
    hero.classList.remove('has-scene');
  });
  resize();
  sync();
})();
