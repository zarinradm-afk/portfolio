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
