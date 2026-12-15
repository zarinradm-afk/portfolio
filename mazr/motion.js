// Cinematic layer for the fixed stage: a lit ring that travels through the whole scroll (raw WebGL),
// a pixel-mosaic dissolve between scenes, and kinetic word reveals. No libraries. Any failure leaves the
// plain stage untouched.
function mazrCinema(rtl) {
  const small = matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 8) <= 4
  const state = { alpha: 0, tx: 0, ty: 0, ts: 1, x: 0, y: 0, s: 1, ang: 0, tang: 0, k: 0, wire: 0, twire: 0, px: 0, py: 0, tpx: 0, tpy: 0 }
  const dpr = Math.min(devicePixelRatio || 1, 1.5)
  function layer(z, quality) {
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + z
    document.body.append(canvas)
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' })
    if (!gl) { canvas.remove(); return null }
    const compile = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
    }
    return { canvas, gl, compile, quality }
  }
  function program(l, fragment) {
    const { gl, compile } = l
    const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')
    const fs = compile(gl.FRAGMENT_SHADER, fragment)
    if (!vs || !fs) return null
    const prog = gl.createProgram()
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
    gl.useProgram(prog)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    return prog
  }
  const common = `precision highp float;
  uniform vec2 uRes; uniform float uTime;
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`
  const ringSource = common + `
  uniform vec2 uOff; uniform float uScale; uniform float uAlpha; uniform float uAng; uniform vec2 uPtr; uniform float uWire;
  const vec3 DEEP=vec3(.063,.141,.361); const vec3 ICE=vec3(.945,.988,.98);
  const vec3 COBALT=vec3(.129,.294,.82); const vec3 LIME=vec3(.765,1.,.282);
  mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
  float torus(vec3 p,float R,float r){vec2 q=vec2(length(p.xz)-R,p.y);return length(q)-r;}
  float map(vec3 p){
    vec3 a=p; a.xz*=rot(uTime*.16+uAng+uPtr.x*.7); a.yz*=rot(1.05+uAng*.55+uPtr.y*.4);
    vec3 b=p; b.xy*=rot(-uTime*.1+.6-uAng*.4); b.yz*=rot(.5);
    return min(torus(a,.62,.2),torus(b,1.12,.035));
  }
  vec3 nrm(vec3 p){vec2 e=vec2(.0015,-.0015);
    return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y-uOff;
    vec3 ro=vec3(0.,0.,3.5); vec3 rd=normalize(vec3(uv/uScale,-1.55));
    float t=0.,dmin=9.; bool hit=false;
    for(int i=0;i<52;i++){float d=map(ro+rd*t); dmin=min(dmin,d); if(d<.002){hit=true;break;} t+=d; if(t>7.)break;}
    vec3 col=vec3(0.); float a=0.;
    if(hit){
      vec3 p=ro+rd*t; vec3 n=nrm(p); vec3 l=normalize(vec3(-.55,.75,.6));
      float diff=max(dot(n,l),0.); float spec=pow(max(dot(reflect(-l,n),-rd),0.),42.);
      float rim=pow(1.-max(dot(n,-rd),0.),3.); vec3 rr=reflect(rd,n);
      vec3 env=mix(DEEP,COBALT,smoothstep(-.3,.9,rr.y))+ICE*pow(max(.7*rr.y-.5*rr.x,0.),5.);
      col=DEEP*.9+ICE*diff*.6+LIME*spec*.9+COBALT*rim*1.1+env*.22; a=1.;
      if(uWire>.001){
        // Drafting-line version of the same object: silhouette plus contour lines, no surface.
        float edge=1.-smoothstep(.0,.34,max(dot(n,-rd),0.));
        float st=smoothstep(.93,1.,abs(sin(dot(p,vec3(9.,5.,8.))+uAng*3.)));
        float line=clamp(edge*1.2+st*.85,0.,1.);
        col=mix(col,mix(ICE,LIME,.45)*line,uWire); a=mix(1.,line,uWire);
      }
    } else { float g=exp(-dmin*7.)*.26; col=mix(ICE,LIME,.4)*g; a=g; }
    a*=uAlpha; col=min(col,vec3(1.));
    col+=(hash(gl_FragCoord.xy+uTime*61.)-.5)*.04*a;
    gl_FragColor=vec4(col*a,a);
  }`
  const mosaicSource = common + `
  uniform float uK; uniform float uCell;
  void main(){
    vec2 cell=floor(gl_FragCoord.xy/uCell);
    float h=hash(cell+floor(uTime*6.));
    float edge=hash(cell*1.7+3.1);
    float on=step(edge,uK*1.12);
    float pick=hash(cell*2.3+9.7);
    vec3 col=pick<.07?vec3(.765,1.,.282):(pick<.5?vec3(.129,.294,.82):(pick<.8?vec3(.063,.141,.361):vec3(.027,.075,.2)));
    col*=.82+.18*h;
    float a=on*.96;
    // Thin horizontal smear bars, like the broken-scanline frames of the reference.
    float row=floor(gl_FragCoord.y/(uCell*.45));
    float bar=step(hash(vec2(row,floor(uTime*9.))),uK*.2)*.8;
    vec3 barCol=hash(vec2(row,3.3))>.5?vec3(.945,.988,.98):vec3(.765,1.,.282);
    col=mix(col,barCol,bar); a=max(a,bar);
    gl_FragColor=vec4(col*a,a);
  }`
  const ring = layer(1, small ? .55 : .8)
  const mosaic = layer(8, small ? .5 : .75)
  if (!ring && !mosaic) return null
  const ringProgram = ring && program(ring, ringSource)
  const mosaicProgram = mosaic && program(mosaic, mosaicSource)
  if (ring && !ringProgram) ring.canvas.remove()
  if (mosaic && !mosaicProgram) mosaic.canvas.remove()
  const locations = (l, prog, names) => Object.fromEntries(names.map(n => [n, l.gl.getUniformLocation(prog, n)]))
  const rU = ringProgram && locations(ring, ringProgram, ['uRes', 'uTime', 'uOff', 'uScale', 'uAlpha', 'uAng', 'uPtr', 'uWire'])
  const mU = mosaicProgram && locations(mosaic, mosaicProgram, ['uRes', 'uTime', 'uK', 'uCell'])
  function size(l) {
    const w = Math.max(2, Math.round(l.canvas.clientWidth * dpr * l.quality))
    const h = Math.max(2, Math.round(l.canvas.clientHeight * dpr * l.quality))
    if (l.canvas.width !== w || l.canvas.height !== h) { l.canvas.width = w; l.canvas.height = h }
    l.gl.viewport(0, 0, w, h)
    return [w, h]
  }
  let running = true, start = 0
  function frame(now) {
    if (!running) return
    if (!start) start = now
    const time = (now - start) / 1000
    state.x += (state.tx - state.x) * .07
    state.y += (state.ty - state.y) * .07
    state.s += (state.ts - state.s) * .07
    state.ang += (state.tang - state.ang) * .08
    state.wire += (state.twire - state.wire) * .06
    state.px += (state.tpx - state.px) * .05
    state.py += (state.tpy - state.py) * .05
    if (ringProgram) {
      const { gl } = ring
      gl.useProgram(ringProgram)
      const [w, h] = size(ring)
      if (state.alpha > .004) {
        gl.uniform2f(rU.uRes, w, h); gl.uniform1f(rU.uTime, time)
        gl.uniform2f(rU.uOff, state.x, state.y); gl.uniform1f(rU.uScale, state.s)
        gl.uniform1f(rU.uAlpha, state.alpha); gl.uniform1f(rU.uAng, state.ang)
        gl.uniform2f(rU.uPtr, state.px, state.py); gl.uniform1f(rU.uWire, state.wire)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        ring.drawn = true
      } else if (ring.drawn) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); ring.drawn = false }
    }
    if (mosaicProgram) {
      const { gl } = mosaic
      gl.useProgram(mosaicProgram)
      const [w, h] = size(mosaic)
      if (state.k > .004) {
        gl.uniform2f(mU.uRes, w, h); gl.uniform1f(mU.uTime, time)
        gl.uniform1f(mU.uK, state.k); gl.uniform1f(mU.uCell, (small ? 20 : 30) * dpr * mosaic.quality)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        mosaic.drawn = true
      } else if (mosaic.drawn) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); mosaic.drawn = false }
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  document.addEventListener('visibilitychange', () => {
    const should = !document.hidden
    if (should && !running) { running = true; requestAnimationFrame(frame) }
    if (!should) running = false
  })
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', event => {
      state.tpx = (event.clientX / innerWidth - .5) * 2
      state.tpy = -(event.clientY / innerHeight - .5) * 2
    }, { passive: true })
  }
  const side = rtl ? -1 : 1
  return {
    // index/mix describe the scroll position between two scenes; heroWeight is how visible scene 0 still is.
    update(index, mix, count, heroWeight, drafting) {
      const current = index + (mix > .5 ? 1 : 0)
      state.twire = drafting ? 1 : 0
      state.alpha = Math.min(1, Math.max(0, 1 - heroWeight)) * (current >= count - 1 ? 0 : .92)
      const portrait = innerWidth < innerHeight
      state.tx = portrait ? side * .08 * Math.sin(current * 1.3) : side * (.62 + .12 * Math.sin(current * 1.3))
      state.ty = portrait ? .36 + .05 * Math.sin(current * 1.9) : .1 * Math.sin(current * 1.9 + 1)
      state.k = Math.sin(Math.PI * mix) ** 2
      // The camera pushes through the ring at every cut.
      state.ts = (.7 + .28 * ((current * 7) % 3) / 2) * (1 + 1.5 * state.k)
      state.tang = (index + mix) * .9
      if (mix <= 0) state.k = 0
    }
  }
}

function splitWords(heading) {
  const words = heading.textContent.trim().split(/\s+/)
  heading.textContent = ''
  words.forEach((word, i) => {
    const mask = document.createElement('span')
    mask.className = 'w'
    const inner = document.createElement('span')
    inner.className = 'i'
    inner.textContent = word
    mask.append(inner)
    heading.append(mask)
    if (i < words.length - 1) heading.append(' ')
  })
}
// Fixed camera for the three MAZR homepages. Keep the original reading mode
// for reduced motion, printing via the reading link, and short viewports.
function mountMazrStage() {
  const root = document.documentElement
  const main = document.querySelector('.home #main')
  if (!main || matchMedia('(prefers-reduced-motion: reduce)').matches ||
      location.search.includes('reading=1') || innerHeight < 420) return false
  const one = (selector, parent = main) => parent.querySelector(selector)
  const all = selector => Array.from(main.querySelectorAll(selector))
  const copy = node => node.textContent.trim()
  const rtl = root.dir === 'rtl'
  const hero = one('#intro'), form = one('#contact')
  const host = document.createElement('div')
  const shadow = host.attachShadow({mode:'open'})
  const style = document.createElement('style')
  style.textContent = `
  :host{position:fixed;inset:0;z-index:3;pointer-events:none;color:#f1fcfa}
  *{box-sizing:border-box}
  section{position:absolute;inset:0;display:grid;align-content:center;align-items:center;
    grid-template-columns:1fr 1fr;gap:5vw;padding:12svh 6vw 8svh;overflow:clip;visibility:hidden}
  article{max-height:76svh;overflow:auto;scrollbar-width:thin;padding-block:5px}
  h2,p{margin:0;text-wrap:pretty}
  .w{display:inline-block;overflow:clip;vertical-align:bottom;padding-block:.08em;margin-block:-.08em}
  .i{display:inline-block;will-change:transform}
  h2{font-size:clamp(36px,min(5.5vw,9vh),110px);line-height:1;letter-spacing:-.055em;font-weight:650}
  :host([dir=rtl]) h2{letter-spacing:0;line-height:1.35}
  p{font-size:clamp(16px,1.35vw,25px);line-height:1.55;margin-top:1.1em;max-width:49ch}
  small,aside{color:#c3ff48;font-size:14px;display:block;margin-bottom:1.2rem}
  a{color:#c3ff48;text-underline-offset:.35em;pointer-events:auto}
  article a{display:inline-block;margin-top:1.5rem}
  figure{margin:0;display:grid;place-items:center;position:relative;perspective:900px}
  img,svg{display:block;width:100%;max-height:72svh;object-fit:contain}
  .bust img,.portrait img{mask-image:radial-gradient(ellipse,#000 48%,transparent 73%)}
  .project img{box-shadow:0 2vw 5vw #0006}
  .project,.concept{grid-template-columns:34% 61%;gap:5%}
  .project figure,.concept figure{width:100%}
  .project a{display:block}
  .ghost{position:absolute;right:-15%;top:50%;width:34%;opacity:.5;pointer-events:none;z-index:-1;
    transform:translateY(-44%) rotateY(-32deg) rotateZ(4deg);filter:saturate(.85) brightness(.85);box-shadow:0 2vw 5vw #0006}
  @media(max-width:760px){.ghost{display:none}}
  .detail svg{fill:none;stroke:#dff5ed88;stroke-width:1.5}
  .detail svg text,.pv-lime,.pv-traveller,.pv-goal{fill:#c3ff48;stroke:none}
  .pv-route,.pv-curve{stroke:#c3ff48;stroke-width:3}
  .pv-columns rect{fill:#c3ff480e;stroke:none}
  .glyph{width:min(35vw,55svh);aspect-ratio:1;border:1px solid #c3ff4877;border-radius:50%;
    display:grid;place-items:center;color:#c3ff48;font:300 min(14vw,23vh)/1 Arial;direction:ltr}
  .glyph:before,.glyph:after{content:'';position:absolute;inset:0;border:1px solid #b5caff88;border-radius:50%;transform:rotateY(65deg) rotateX(30deg)}
  .glyph:after{transform:rotateX(65deg) rotateY(-30deg)}
  aside{position:absolute;inset:auto 5vw 2svh;display:flex;justify-content:space-between;margin:0;font-size:13px;line-height:1.5}
  @media(max-width:760px){
    section,.project,.concept{grid-template-columns:1fr;gap:2svh;padding:11svh 6vw 7svh}
    figure{grid-row:1}img,svg{max-height:34svh}
    h2{font-size:clamp(26px,4.7svh,48px)}
    article{max-height:43svh}small{margin-bottom:.55rem}p{font-size:15px;margin-top:.65em}
    .glyph{width:26svh;font-size:11svh}
  }`
  shadow.append(style)
  const frames = [hero], anchors = {intro:0,main:0,top:0}
  function element(tag,parent,text) {
    const node=document.createElement(tag)
    if(text) node.textContent=text
    parent.append(node)
    return node
  }
  function frame(kind,label,title,description,art,link) {
    const scene=element('section',shadow)
    scene.className=kind
    const words=element('article',scene)
    element('small',words,label)
    element('h2',words,title)
    splitWords(words.querySelector('h2'))
    for(const paragraph of description) element('p',words,paragraph)
    if(link) element('a',words,copy(link).replace(/[↗↖]/g,'').trim()+' ↗').href=link.href
    const figure=element('figure',scene)
    if(typeof art==='string') element('div',figure,art).className='glyph'
    else if(art.tagName==='IMG'){
      const image=element('img',figure)
      image.src=art.src
      image.alt=art.alt
    } else figure.append(art.cloneNode(true))
    frames.push(scene)
    return figure
  }
  frame('bust',copy(one('.structure .kicker')),copy(one('#structure-title')),
    [copy(one('.structure p:not(.kicker)'))],one('.structure img'))
  anchors.work=anchors['featured-project']=frames.length
  const caseLink=one('.featured-project a[href$="marzieh-azizi/"]')
  const shots=all('.motion-gallery img')
  shots.forEach((img,i)=>{
    const a=img.closest('a')
    const figure=frame('project',copy(one('#work-title'))+' / 0'+(i+1),copy(one('#featured-title')),
      [a.getAttribute('aria-label')||copy(a)||copy(one('.featured-heading p:not(.kicker)'))],img,caseLink)
    // The next project peeks in at the edge, tilted, like the stacked gallery in the reference.
    const next=shots[(i+1)%shots.length]
    const ghost=element('img',figure)
    ghost.src=next.src
    ghost.alt=''
    ghost.setAttribute('aria-hidden','true')
    ghost.className='ghost'
    const target=element('a',figure)
    target.href=a.href
    target.setAttribute('aria-label',copy(one('#featured-title'))+' '+(i+1))
    target.append(figure.firstChild)
  })
  all('.concept-slide').forEach(card=>frame('concept',copy(one('.concepts h3')),copy(one('h4',card)),
    [copy(one('p:last-child',card))],one('svg',card)))
  anchors.services=frames.length
  all('.service-slide,.process-step').forEach((card,i)=>frame('detail',
    copy(one(i<4?'#services-title':'#process-title')),copy(one('h3',card)),
    [copy(one('p:not(.process-label)',card))],i<4 ? String(i+1).padStart(2,'0') : one('.process-visual svg',card)))
  anchors.about=frames.length
  frame('portrait','MAZR',copy(one('.about h2')),all('.about-text p').map(copy),one('.about img'),one('.email-card'))
  anchors.contact=frames.length
  frames.push(form)
  const bar=element('aside',shadow)
  const count=element('span',bar)
  const reading=element('a',bar,({fa:'نمای متنی',ar:'وضع القراءة'})[root.lang]||'Reading mode')
  reading.href='?reading=1'
  const css=document.createElement('style')
  css.textContent=`
    html[data-cinema]{scrollbar-width:none;overflow-anchor:none;background:#071338}
    [data-cinema] .home #main{height:var(--travel);padding:0;margin:0;position:relative;
      background:radial-gradient(ellipse at 74% 40%,#214bd1 0%,transparent 57%),#071338;background-attachment:fixed}
    [data-cinema] .home #main>section:not(#intro):not(#contact),[data-cinema] .site-footer{display:none!important}
    [data-cinema] .home #intro,[data-cinema] .home #contact{position:fixed;inset:0;margin:0;
      block-size:100dvh;min-block-size:0;overflow:auto;z-index:2;pointer-events:auto}
    [data-cinema] .home #contact{padding-block:6rem 3rem;z-index:4}
    [data-cinema] .home #contact *{animation:none!important}
    [data-cinema] .home :is(.hero,.wordmark,.wordmark-row span,.hero-bottom),[data-cinema] .home .hero:before{animation:none!important}
    [data-cinema] .home .wordmark-row-secondary{display:none}
    [data-cinema] .home .hero{position:relative;opacity:1;min-height:100dvh}
    [data-cinema] .home .wordmark{inset-block-start:18%!important;font-size:min(24vw,33svh)!important}
    [data-cinema] .home .hero-bottom{background:linear-gradient(transparent,#071338cc);padding-top:2rem;text-shadow:0 2px 6px #071338}
    [data-cinema] .home .hero-footer{text-shadow:none}
    [data-cinema] .home .site-masthead{z-index:10}
  `
  host.dir=root.dir
  main.append(host)
  // Subtle film grain over the whole stage (fixed, non-interactive, drawn once as an SVG tile).
  const grain=document.createElement('div')
  grain.setAttribute('aria-hidden','true')
  grain.style.cssText="position:fixed;inset:0;z-index:9;pointer-events:none;opacity:.1;mix-blend-mode:overlay;"+
    "background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"
  document.body.append(grain)
  let cinema=null
  try { cinema=mazrCinema(rtl) } catch (error) { console.error(error) }
  document.head.append(css)
  root.dataset.cinema=''
  let unit,previous=-1,queued=false
  const last=frames.length-1
  function render(){
    queued=false
    const position=Math.max(0,Math.min(last,scrollY/unit))
    const index=Math.floor(position)
    const t=Math.max(0,(position-index-.28)/.72)
    const mix=t*t*(3-2*t)
    const current=index+(mix>.5?1:0)
    if(current!==previous){
      previous=current
      count.textContent=String(current+1).padStart(2,'0')+'  /  '+frames.length
      count.dir='ltr'
      bar.style.display=current===last||current===0?'none':'flex'
    }
    if(cinema){
      const now=frames[index+(mix>.5?1:0)]
      cinema.update(index,mix,frames.length,index===0?1-mix:0,!!(now&&now.classList&&now.classList.contains('detail')))
    }
    frames.forEach((panel,i)=>{
      const weight=i===index?1-mix:i===index+1?mix:0
      if(!weight && panel.style.visibility==='hidden') return
      panel.inert=i!==current
      panel.style.visibility=weight?'visible':'hidden'
      panel.style.opacity=String(weight)
      if(!weight) return
      if(i===0) {
        const logo=one('.wordmark',hero)
        logo.style.scale=String(1+1.6*(1-weight))
        logo.style.rotate=((rtl?-1:1)*12*(1-weight))+'deg'
      }
      const offset=(i>index?1:-1)*(1-weight)
      const lateral=panel.classList.contains('project')||panel.classList.contains('concept')
      panel.style.transform=lateral?'translateX('+offset*(rtl?-66:66)+'%)':'scale('+(1-offset*.12)+')'
      const art=panel.querySelector('figure')
      if(art) art.style.transform='perspective(1100px) rotateY('+(offset*38)+'deg) scale('+(1-offset*.32)+')'
      if(i!==0&&i!==last)panel.style.pointerEvents=i===current?'auto':'none'
      // Text changes in sequence: the outgoing copy leaves first, the incoming copy arrives late,
      // so two paragraphs are never readable on top of each other.
      const words=panel.getRootNode()===shadow?panel.querySelector('article'):null
      if(words){
        const visible=i===index?Math.max(0,1-mix*2.4):Math.max(0,mix*2.4-1.4)
        words.style.opacity=String(visible)
        words.style.translate='0 '+((1-visible)*(i>index?1:-1)*3)+'svh'
        // Headline words rise out of a mask one after another, and leave the same way.
        const pieces=panel._pieces||(panel._pieces=Array.from(words.querySelectorAll('.i')))
        pieces.forEach((piece,j)=>{
          const local=Math.min(1,Math.max(0,visible*2.4-j*.32))
          piece.style.transform='translateY('+((1-local)*(i>index?1:-1)*108)+'%)'
        })
      }
    })
  }
  function measure(){
    unit=Math.max(400,Math.round(innerHeight*.76))
    main.style.setProperty('--travel',(last*unit+innerHeight)+'px')
    render()
  }
  function go(id,instant=false){
    if(Object.hasOwn(anchors,id)) scrollTo({top:unit*anchors[id],behavior:instant?'instant':'smooth'})
  }
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(render)}},{passive:true})
  addEventListener('resize',measure)
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]')
    if(!a||event.ctrlKey||event.metaKey||!Object.hasOwn(anchors,a.hash.slice(1)))return
    event.preventDefault()
    history.pushState(null,'',a.hash)
    go(a.hash.slice(1))
  },true)
  addEventListener('hashchange',()=>go(location.hash.slice(1)))
  measure()
  if(location.hash)go(location.hash.slice(1),true)
  return true
}

// Smooth scrolling and sideways scenes, without a library.
// 1. Mouse-wheel scrolling glides: the wheel sets a target and the page eases toward it. Touch,
//    trackpads, keys, scrollbars and anything inside a scrollable field keep their native feel.
// 2. [data-hscene] sections: on a wide screen the section pins and scrolling slides its cards
//    sideways; on a phone the cards are a native swipe row that snaps card by card.
// Both stay off for visitors who prefer less motion.
(() => {
  let cinema = false
  try { cinema = mountMazrStage() } catch (error) { console.error(error) }
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 900px) and (min-height: 560px)");
  const root = document.documentElement;

  /* ---------- Sideways scenes ---------- */
  const scenes = cinema ? [] : Array.from(document.querySelectorAll("[data-hscene]")).map(el => ({
    el,
    track: el.querySelector(".hscene-track"),
    cards: Array.from(el.querySelectorAll(".hscene-card")),
    count: el.querySelector("[data-hscene-index]"),
    pinned: false, top: 0, range: 0, distance: 0, rtl: false, active: -1,
  }));

  function show(scene, index) {
    if (index === scene.active) return;
    scene.active = index;
    scene.cards.forEach((card, i) => card.toggleAttribute("data-active", i === index));
    if (scene.count) scene.count.textContent = String(index + 1).padStart(2, "0");
  }

  // Everything that needs layout is read here, on load and resize only; scrolling reads scrollY.
  function measure() {
    for (const scene of scenes) {
      scene.pinned = wide.matches && !still.matches;
      scene.el.toggleAttribute("data-hscene-on", scene.pinned);
      scene.track.style.transform = "";
      scene.el.style.removeProperty("block-size");
      scene.rtl = getComputedStyle(scene.el).direction === "rtl";
      if (!scene.pinned) continue;
      scene.distance = Math.max(0, scene.track.scrollWidth - scene.track.clientWidth);
      // One pixel of scrolling moves the cards one pixel, plus a little hold at each end.
      const hold = innerHeight * 0.25;
      scene.el.style.blockSize = Math.round(innerHeight + scene.distance + hold * 2) + "px";
      scene.hold = hold;
      scene.top = scene.el.getBoundingClientRect().top + scrollY;
      scene.range = scene.distance + hold * 2;
    }
    update();
  }

  function update() {
    const y = scrollY;
    for (const scene of scenes) {
      if (!scene.pinned) continue;
      const into = y - scene.top;
      if (into < -innerHeight || into > scene.range + innerHeight) continue;
      const moved = Math.min(scene.distance, Math.max(0, into - scene.hold));
      const progress = scene.distance ? moved / scene.distance : 0;
      scene.track.style.transform = "translate3d(" + (scene.rtl ? moved : -moved).toFixed(1) + "px,0,0)";
      scene.el.style.setProperty("--p", progress.toFixed(4));
      show(scene, Math.round(progress * (scene.cards.length - 1)));
    }
  }

  // On a phone the row scrolls itself; the counter follows the card nearest the middle.
  for (const scene of scenes) {
    let queued = false;
    scene.track.addEventListener("scroll", () => {
      if (scene.pinned || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const step = scene.cards[1] ? Math.abs(scene.cards[1].offsetLeft - scene.cards[0].offsetLeft) : 1;
        const index = Math.round(Math.abs(scene.track.scrollLeft) / step);
        show(scene, Math.min(scene.cards.length - 1, index));
        scene.el.style.setProperty("--p", (index / Math.max(1, scene.cards.length - 1)).toFixed(4));
      });
    }, { passive: true });
    show(scene, 0);
  }

  /* ---------- Smooth wheel ---------- */
  let target = scrollY, current = scrollY, gliding = false, last = 0;

  function scrollableParent(node) {
    for (let el = node; el && el !== document.body; el = el.parentElement) {
      if (!(el instanceof HTMLElement)) continue;
      if (el.matches("textarea, select, [data-native-scroll]")) return el;
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) return el;
    }
    return null;
  }

  // Eases by elapsed time, not by frame, so a slow frame never makes the page jump or stall.
  function glide(now) {
    const dt = Math.min(64, now - (last || now));
    last = now;
    current += (target - current) * (1 - Math.exp(-dt / 95));
    if (Math.abs(target - current) < 0.5) { current = target; gliding = false; }
    scrollTo(0, current);
    if (gliding) requestAnimationFrame(glide);
    else root.style.removeProperty("scroll-behavior");
  }

  function stop() { gliding = false; current = target = scrollY; }

  addEventListener("wheel", event => {
    if (still.matches || event.ctrlKey || event.defaultPrevented || scrollableParent(event.composedPath()[0])) return;
    // Horizontal wheel or a precise trackpad (pixel deltas, small steps) keeps its own feel.
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.deltaMode === 0 && Math.abs(event.deltaY) < 50) { if (gliding) stop(); return; }
    event.preventDefault();
    if (!gliding) { current = target = scrollY; }
    const delta = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaMode === 2 ? event.deltaY * innerHeight : event.deltaY;
    target = Math.max(0, Math.min(root.scrollHeight - innerHeight, target + delta));
    if (!gliding) { gliding = true; last = 0; root.style.scrollBehavior = "auto"; requestAnimationFrame(glide); }
  }, { passive: false });

  // Anything else that moves the page (keys, scrollbar, touch, anchors) takes over from the glide.
  addEventListener("keydown", stop, { passive: true });
  addEventListener("pointerdown", stop, { passive: true });
  addEventListener("touchstart", stop, { passive: true });

  let queued = false;
  addEventListener("scroll", () => {
    if (!gliding) current = target = scrollY;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }, { passive: true });

  // A phone's address bar showing or hiding changes only the height: nothing to measure again.
  let width = innerWidth, timer = 0;
  addEventListener("resize", () => {
    if (innerWidth === width && !wide.matches) return;
    width = innerWidth;
    clearTimeout(timer);
    timer = setTimeout(measure, 120);
  });
  addEventListener("load", measure);
  wide.addEventListener("change", measure);
  still.addEventListener("change", measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
})();
