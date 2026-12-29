/* Snail Cloth. To change a design, swap the files in Assets/art and the words in index.html. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const NOTIFY = 'https://docs.google.com/forms/d/e/1FAIpQLSdGseB5298OEpcd18HdgVoDz_W7t_zXNinu2aB30sa2puB-Dg/viewform?usp=dialog';
$$('[data-notify]').forEach(a => { a.href = NOTIFY; a.target = '_blank'; a.rel = 'noopener'; });
$('#year').textContent = new Date().getFullYear();

/* ---------- pieces of the artwork ---------- */
const RATIO = { dancer: 1519 / 1400, poster: 1517 / 1200 };
function crop(el, name, x, y, z) {
  const h = z * (name === 'poster' ? RATIO.poster : RATIO.dancer);
  el.style.backgroundImage = `url(Assets/art/${name === 'poster' ? 'poster' : 'dancer-big'}.webp)`;
  el.style.backgroundSize = `${z * 100}% auto`;
  el.style.backgroundPosition = `${(x * z - .5) / (z - 1) * 100}% ${(y * h - .5) / (h - 1) * 100}%`;
}
$$('[data-crop]').forEach(el => { const [n, x, y, z] = el.dataset.crop.split(' '); crop(el, n, +x, +y, +z); });
const TEE = `<svg class="tee" viewBox="0 0 600 600" role="img" aria-label="White T-shirt printed with the dancer magazine cover">
<path d="M205 32 C240 74 360 74 395 32 L470 58 C515 78 552 150 582 226 L486 270 L462 218 C458 340 462 460 470 572 C360 588 240 588 130 572 C138 460 142 340 138 218 L114 270 L18 226 C48 150 85 78 130 58 Z" fill="#fff" stroke="#000" stroke-width="9" stroke-linejoin="round"/>
<path d="M205 32 C232 96 368 96 395 32" fill="none" stroke="#000" stroke-width="6"/>
<path d="M138 218 C140 180 146 150 152 132 M462 218 C460 180 454 150 448 132" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/>
<image href="Assets/art/poster.webp" x="170" y="112" width="260" height="329"/></svg>`;
$$('[data-tee]').forEach(e => e.innerHTML = TEE);

/* ---------- WebGL: the endless dress, and the dancer ---------- */
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const HEAD = `#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec2 res,mid;uniform float t,size,zoom,tilt,dance;`;
/* petticoats: rings of radiating stripes, each with its own hem, growing out from her waist */
const DRESS = HEAD + `
vec3 R=vec3(1.,0.,0.),W=vec3(1.),Y=vec3(1.,.784,0.);
void main(){
  vec2 p=(gl_FragCoord.xy-mid)/size; float r=max(length(p),1e-3), a=atan(p.y,p.x);
  float hem=.10*sin(a*3.+t*.9)+.07*sin(a*5.-t*1.3)+.035*sin(a*9.+t*1.7);
  float v=log(r)/.52-zoom+hem, k=floor(v), f=v-k;
  float dir=mod(k,2.)<.5?1.:-1.;
  float s=sin(13.*a+dir*(3.4*f+t*.55)+k*2.1+.9*sin(a*2.+t*.7));
  float e=fwidth(13.*a+0.)*0.+13.*(1./(size*r))*1.2+.01;
  float m=smoothstep(-e,e,s);
  float c=mod(k,3.);
  vec3 A=c<.5?R:(c<1.5?R:Y), B=c<.5?W:(c<1.5?Y:W);
  vec3 col=mix(A,B,m);
  float px=1./(size*r*.52);
  float edge=min(f,1.-f);
  col*=smoothstep(.028-px,.028+px,edge);
  gl_FragColor=vec4(col,1.);
}`;
/* she moves like a paper puppet: soft handles pull on hands, plume, hem and shoes */
const DANCER = HEAD + `
uniform sampler2D art;
vec2 pull(vec2 u,vec2 at,vec2 by,float s){vec2 d=(u-at)*vec2(1.,1.085);return by*exp(-dot(d,d)/(s*s));}
void main(){
  vec2 p=(gl_FragCoord.xy-mid)/size; p.y=-p.y;
  float b=t*3.2, s1=sin(b), s2=sin(b+1.1), s3=sin(b*.5+.6), s4=sin(b*2.);
  float an=tilt+dance*.055*s3; p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;
  p.y+=dance*.02*abs(s1);
  vec2 u=vec2(p.x+.536,p.y/1.085+.416);
  vec2 d=pull(u,vec2(.05,.58),vec2(-.030*s1,.045*s2),.24)
        +pull(u,vec2(.30,.80),vec2(.030*s2,.030*s1),.22)
        +pull(u,vec2(.97,.36),vec2(.020*s2,.060*s1),.22)
        +pull(u,vec2(.72,.05),vec2(.02*s1,.025*s2),.20)
        +pull(u,vec2(.18,.12),vec2(-.030*s2,.030*s1),.19)
        +pull(u,vec2(.62,.80),vec2(.055*s1,-.035*s2),.17)
        +pull(u,vec2(.29,.96),vec2(-.055*s2,-.030*s1),.20)
        +pull(u,vec2(.33,.54),vec2(.012*s1,.025*s4),.13);
  u-=d*dance;
  if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(0.);return;}
  vec4 c=texture2D(art,u); 
  float w=max(fwidth(u.x)*1400.,.02), k=clamp(.5*w,.04,.5);
  vec3 q=c.rgb/max(c.a,.001);
  float white=smoothstep(.5-k,.5+k,q.g), red=smoothstep(.5-k,.5+k,q.r);
  vec3 col=vec3(max(red,white),white,white);
  float al=smoothstep(.5-k,.5+k,c.a);
  gl_FragColor=vec4(col*al,al);
}`;
let artBits;
const loadArt = () => artBits ||= fetch('Assets/art/dancer-big.webp').then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'premultiply', resizeWidth: 2048, resizeHeight: 2048, resizeQuality: 'high' }));
class Layer {
  constructor(cv, frag, textured) {
    this.cv = cv; this.ready = !textured;
    const gl = this.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    gl.getExtension('OES_standard_derivatives');
    const pr = this.pr = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['res', 'mid', 't', 'size', 'zoom', 'tilt', 'dance']) this.u[n] = gl.getUniformLocation(pr, n);
    if (textured) loadArt().then(bm => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bm);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      this.ready = true; kick();
    });
  }
  /* o.x, o.y, o.size are CSS pixels; y counts down from the top */
  draw(o) {
    const { gl, cv, u } = this; if (!gl || !this.ready) return;
    const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round((o.w ?? cv.clientWidth) * d), h = Math.round((o.h ?? cv.clientHeight) * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.mid, o.x * d, h - o.y * d); gl.uniform1f(u.size, o.size * d);
    gl.uniform1f(u.t, o.t); gl.uniform1f(u.zoom, o.zoom || 0); gl.uniform1f(u.tilt, o.tilt || 0); gl.uniform1f(u.dance, o.dance ?? 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/* ---------- the world: one dancer, shared by the home and contact pages ---------- */
const world = $('#world'), bg = new Layer($('.bg', world), DRESS), fg = new Layer($('.fg', world), DANCER, true);
const names = $$('.name span', world);
const HOLD = 34;                    /* how far she grows when you fall into the dress */
const STRIPE = [-.335, .12];        /* the red stripe you fall into, measured from her waist */
const home = {
  say: $('.say'), words: $$('.say span'), shop: $('.shop'), end: $('.end'),
  frame(t) {
    const w = innerWidth, h = $('.stage').clientHeight, small = w < 760;
    const p = clamp(scrollY / ($('.track').offsetHeight - h));
    const s0 = Math.min(w * (small ? 1.12 : .54), h * (small ? .62 : .92));
    const dive = ease(.05, .30, p), back = ease(.80, .93, p);
    const size = back > 0 ? s0 * (.2 + .8 * back) : s0 * Math.pow(HOLD, dive), k = back > 0 ? 0 : 1 - Math.pow(HOLD, -dive);
    const x = w * (small ? .5 : .7) - k * STRIPE[0] * size, y = h * (back > 0 && small ? .36 : .47) - k * STRIPE[1] * size;
    const seen = p < .32 || p > .79;
    if (seen) { bg.draw({ x, y, size, t, zoom: p * 14 + t * .12 }); fg.draw({ x, y, size, t, dance: calm.matches ? 0 : 1 - dive * (back > 0 ? 0 : 1) }); }
    bg.cv.style.visibility = fg.cv.style.visibility = seen ? 'visible' : 'hidden';
    const off = ease(.02, .14, p);
    names.forEach((n, i) => { n.style.transform = `translateX(${(i ? 1 : -1) * off * (i && !small ? 110 : 60)}vw)`; n.style.visibility = off < 1 ? 'visible' : 'hidden'; });
    this.say.style.visibility = p > .29 && p < .62 ? 'visible' : 'hidden';
    this.words.forEach((el, i) => { const a = ease(.29 + i * .025, .36 + i * .025, p), z = ease(.44, .56, p); el.style.transform = `translateX(${(1 - a) * (i % 2 ? 110 : -110)}vw) scale(${1 + z * .25})`; });
    const up = ease(.46, .58, p), out = ease(.79, .90, p);
    this.shop.style.visibility = up > 0 && out < 1 ? 'visible' : 'hidden';
    this.shop.style.clipPath = out > 0 ? `circle(${(1 - out) * 110}vmax at 50% 50%)` : `circle(${up * 110}vmax at 28% 100%)`;
    this.end.style.visibility = p > .92 ? 'visible' : 'hidden';
  }
};
const contact = {
  frame(t) {
    const w = innerWidth, h = innerHeight, small = w < 760, size = small ? w * 1.05 : Math.min(w * .6, h * 1.05);
    names.forEach(n => n.style.visibility = 'hidden'); bg.cv.style.visibility = fg.cv.style.visibility = 'visible';
    const o = { x: w * (small ? .56 : .7), y: h * (small ? .46 : .5), size, t };
    bg.draw({ ...o, zoom: t * .25 }); fg.draw({ ...o, dance: calm.matches ? 0 : 1.3 });
  }
};

/* ---------- pages ---------- */
const pages = { home, shirt: {}, story: {}, contact }, menu = $('#menu'); let now, raf = 0, last = 0, clock = 1;
function tick(ms) { raf = 0; const dt = Math.min((ms - last) / 1000 || 0, .05); last = ms; if (!calm.matches) clock += dt; if (!now.frame) return; now.frame(clock); if (!calm.matches && !menu.open) kick(); }
function kick() { if (!raf && now) raf = requestAnimationFrame(tick); }
function show(id) {
  if (menu.open) menu.close();
  for (const k in pages) $('#' + k).hidden = k !== id;
  now = pages[id]; document.body.dataset.at = id; world.hidden = !now.frame;
  const el = $('#' + id); document.title = id === 'home' ? 'Snail Cloth' : el.dataset.page + ' | Snail Cloth';
  scrollTo(0, 0); now.frame?.(clock); kick();
  $$('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
const wanted = () => pages[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
function go() {
  const id = wanted(); if (now === pages[id]) { if (menu.open) menu.close(); scrollTo(0, 0); return; }
  const land = () => { const h = $('#' + id + ' h1'); h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); };
  if (document.startViewTransition && !calm.matches) document.startViewTransition(() => show(id)).updateCallbackDone.then(land); else { show(id); land(); }
}
document.addEventListener('click', e => {
  const root = document.documentElement.style; root.setProperty('--x', (e.clientX || innerWidth / 2) + 'px'); root.setProperty('--y', (e.clientY || innerHeight / 2) + 'px');
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); if (a.hash === location.hash || (a.hash === '#' + wanted())) go(); else location.hash = a.hash; }
  if (e.target.closest('#menu-button')) menu.showModal();
  if (e.target.closest('[data-close]')) menu.close();
});
menu.addEventListener('close', kick);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('hashchange', go); addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); calm.addEventListener('change', kick);
show(wanted());
}
