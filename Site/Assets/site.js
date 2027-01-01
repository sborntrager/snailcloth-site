/* Snail Cloth. Shirts, prices and buy links live in the SHIRTS list just below. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ---------- the shirts ----------
   buy: paste the shop link between the quotes and the Buy button appears. */
const SHIRTS = {
  jazza: { name: 'Jazza Ka Jazza', price: '$30', buy: '', art: 'poster', bg: 'var(--sun)',
    about: 'A 1920s magazine cover, printed big on a white T-shirt. The feathers, the garter, the 25¢ and all.',
    alt: 'Magazine cover lettered Burlesque of the Rubicon, Cap’n Joey’s Jazza-Ka-Jazza, 25¢, Maytime. A dancer in a plumed hat kicks under a swirling striped dress.',
    fromTitle: 'Where she’s from', from: 'She danced across the front of Cap’n Joey’s Jazza-Ka-Jazza, a magazine from the jazz age. Somebody drew every one of those stripes by hand.',
    close: [['The look', 'dancer', .43, .15, 4.2, '#fff'], ['The shoe', 'dancer', .30, .93, 4.8, 'var(--sun)', 'stomp'], ['The feathers', 'dancer', .27, .127, 3.7, '#fff']] },
  ginger: { name: 'Ginger Stories', price: '$30', buy: '', art: 'ginger', bg: '#ff9ec4',
    about: 'Gold satin, a velvet sofa and a telephone she has no plans to answer. The June cover, printed big on a white T-shirt.',
    alt: 'Ginger Stories magazine cover, June, 25¢. A woman with red curls sits on a blue sofa, looking over her shoulder at a telephone.',
    fromTitle: 'Ginger will be preserved', from: 'That’s the promise at the bottom of the cover. We’re keeping it. She fronted the June issue of Ginger Stories, which cost a quarter.',
    close: [['The look', 'ginger', .42, .25, 3.6, '#ff9ec4'], ['The phone', 'ginger', .13, .49, 4.4, '#fff', 'ring'], ['The shoe', 'ginger', .79, .925, 4.6, '#ff9ec4', 'stomp']] },
  spicy: { name: 'Spicy Stories', price: '$30', buy: '', art: 'spicy', bg: 'var(--sun)',
    about: 'Gingham, black heels and a push mower. The September cover, printed big on a white T-shirt.',
    alt: 'Spicy Stories magazine cover, September, 25 cents. A laughing blonde woman in red gingham rides a push lawn mower in black heels.',
    fromTitle: 'Yard work, but make it Spicy', from: 'The September issue of Spicy Stories cost 25 cents and put its writers’ names on the front. She got the mower.',
    close: [['The laugh', 'spicy', .56, .21, 4.2, 'var(--sun)'], ['The mower', 'spicy', .30, .89, 3.4, '#fff', 'ring'], ['The bow', 'spicy', .37, .225, 5, 'var(--sun)', 'ring']] },
  saucy: { name: 'Saucy Stories', price: '$30', buy: '', art: 'saucy', bg: '#86aefc',
    about: 'A redhead, a brunette, a blonde and one gold frame. The August 1, 1922 cover, printed big on a white T-shirt.',
    alt: 'Saucy Stories magazine cover, August 1, 1922, 20 cents. Three women’s faces in a gold oval frame tied with an orange ribbon.',
    fromTitle: 'Twice a month, 20 cents', from: 'Saucy Stories came out twice a month. These three had the August 1, 1922 issue, and none of them was going to share it quietly.',
    close: [['The redhead', 'saucy', .22, .55, 3.7, '#170c0a'], ['The brunette', 'saucy', .48, .60, 3.9, '#170c0a'], ['The blonde', 'saucy', .77, .56, 3.7, '#170c0a']] },
};
$('#year').textContent = new Date().getFullYear();

/* ---------- pieces of the artwork ---------- */
const RATIO = { dancer: 1519 / 1400, poster: 1517 / 1200 };
const file = n => `Assets/art/${n === 'dancer' ? 'dancer-big' : n}.webp`;
function crop(el, name, x, y, z) {
  const h = z * (RATIO[name] || 4 / 3);
  el.style.backgroundImage = `url(${file(name)})`;
  el.style.backgroundSize = `${z * 100}% auto`;
  el.style.backgroundPosition = `${(x * z - .5) / (z - 1) * 100}% ${(y * h - .5) / (h - 1) * 100}%`;
}
const tee = id => `<svg class="tee" viewBox="0 0 600 600" role="img" aria-label="White T-shirt printed with the ${SHIRTS[id].name} cover">
<path d="M205 32 C240 74 360 74 395 32 L470 58 C515 78 552 150 582 226 L486 270 L462 218 C458 340 462 460 470 572 C360 588 240 588 130 572 C138 460 142 340 138 218 L114 270 L18 226 C48 150 85 78 130 58 Z" fill="#fff" stroke="#000" stroke-width="9" stroke-linejoin="round"/>
<path d="M205 32 C232 96 368 96 395 32" fill="none" stroke="#000" stroke-width="6"/>
<path d="M138 218 C140 180 146 150 152 132 M462 218 C460 180 454 150 448 132" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/>
<image href="${file(SHIRTS[id].art)}" x="163" y="106" width="274" height="365"/></svg>`;
$$('[data-tee]').forEach(e => e.innerHTML = tee(e.dataset.tee));
const each = f => Object.entries(SHIRTS).map(([id, d]) => f(id, d)).join('');
$('.line').innerHTML = each((id, d) => `<a href="#${id}">${tee(id)}<span>${d.name}</span></a>`);
$('.panels').innerHTML = each((id, d) => `<a href="#${id}" style="background:${d.bg}"><img src="${file(d.art)}" alt=""><b>${d.name}</b></a>`);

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
const bits = {};
const loadArt = n => bits[n] ||= fetch(file(n)).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'premultiply', resizeWidth: 2048, resizeHeight: 2048, resizeQuality: 'high' }).catch(() => createImageBitmap(b)));
class Layer {
  constructor(cv, frag, textured) {
    this.cv = cv; this.ready = !textured;
    const gl = this.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) { if (textured) cv.style.background = `url(${file(textured)}) center / contain no-repeat`; return; }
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
    this.u = {}; for (const n of ['res', 'mid', 't', 'size', 'zoom', 'tilt', 'dance', 'turn']) this.u[n] = gl.getUniformLocation(pr, n);
    if (textured) loadArt(textured).then(bm => {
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
    gl.uniform1f(u.t, o.t); gl.uniform2f(u.res, w, h); gl.uniform1f(u.turn, o.turn || 0); gl.uniform1f(u.zoom, o.zoom || 0); gl.uniform1f(u.tilt, o.tilt || 0); gl.uniform1f(u.dance, o.dance ?? 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/* ---------- a world for each magazine cover: a moving ground with the living cover on top ----------
   pulls: where on the cover (x, y), how far it moves (x, y), how wide the pull is, speed */
const f1 = n => Number(n).toFixed(4);
const worldShader = (ground, pulls) => HEAD + `
uniform sampler2D art;uniform float turn;
vec2 pull(vec2 u,vec2 at,vec2 by,float s){vec2 d=(u-at)*vec2(.75,1.);return by*exp(-dot(d,d)/(s*s));}
void main(){
  vec2 q=(gl_FragCoord.xy-mid)/res.y; q.y=-q.y; float px=1.4/res.y; vec3 col;
  ${ground}
  vec2 p=(gl_FragCoord.xy-mid)/size; p.y=-p.y;
  float c=cos(tilt),s=sin(tilt); p=mat2(c,-s,s,c)*p;
  vec2 u=vec2(p.x/.75+.5,p.y+.5), d=vec2(0.);
  ${pulls.map(([x, y, dx, dy, w, k], i) => `d+=pull(u,vec2(${f1(x)},${f1(y)}),vec2(${f1(dx)}*sin(t*${f1(k)}+${f1(i * 1.3)}),${f1(dy)}*sin(t*${f1(k * 1.1)}+${f1(i * 1.7 + 1)})),${f1(w)});`).join('')}
  u-=d*dance;
  if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec4 a=texture2D(art,u);col=col*(1.-a.a)+a.rgb;}
  gl_FragColor=vec4(col,1.);
}`;
const COVERS = {
  /* pink, covered in the snail-shell scribbles from her cushion */
  ginger: worldShader(`
  vec2 g=q*mat2(.94,-.34,.34,.94)*2.3+vec2(t*.05,0.); g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g), e=fract(g)-.5; float r=length(e);
  float way=mod(id.x+id.y,2.)<.5?1.:-1.;
  float sp=sin(atan(e.y,e.x)*way+r*42.-t*1.6);
  float ink=smoothstep(-.25,.25,sp)*(1.-smoothstep(.43,.45,r));
  col=mix(vec3(1.,.62,.77),vec3(1.,.45,.66),ink);`,
    [[.435, .23, .012, .008, .17, 1.9], [.78, .80, .020, .022, .13, 2.6], [.14, .43, .005, .004, .10, 34], [.67, .95, .014, .006, .12, 1.4]]),
  /* gingham rushing past under the mower */
  spicy: worldShader(`
  vec2 g=q*mat2(.97,-.24,.24,.97)*4.2+vec2(t*1.5+turn,0.); vec2 w=abs(fract(g)-.5); float e=px*4.2;
  float a=smoothstep(.25-e,.25+e,w.x), b=smoothstep(.25-e,.25+e,w.y);
  col=mix(vec3(1.),vec3(1.,.78,0.),(a+b)*.5);`,
    [[.56, .20, .012, .010, .16, 3.1], [.36, .22, .022, .020, .08, 6], [.30, .39, .008, .010, .15, 3.1], [.77, .45, .004, .008, .14, 6.2], [.28, .89, .002, .005, .16, 19]]),
  /* the oval frame, echoed outwards for ever */
  saucy: worldShader(`
  vec2 o=q/vec2(.74,1.); float r=length(o)*9.-t*.7-turn, k=floor(r), f=fract(r); float e=px*9.*1.6;
  col=mod(k,2.)<.5?vec3(.525,.682,.99):vec3(.11,.25,.68);
  float n=26.; float a=atan(o.y,o.x)*n/6.2832*2.; vec2 bead=vec2((fract(a)-.5)*length(o)*9.*6.2832/(n*2.),f-.5);
  if(mod(k,2.)>.5){float b=length(bead);col=mix(col,vec3(1.,.60,.10),1.-smoothstep(.20-e,.20+e,b));}`,
    [[.27, .54, .010, .014, .14, 1.7], [.49, .58, .006, .014, .14, 2.1], [.745, .54, .010, .014, .14, 1.8], [.243, .81, .022, .004, .07, 2.6], [.748, .78, .022, .004, .07, 2.4], [.21, .34, .014, .010, .08, 2.2], [.79, .34, .014, .010, .08, 2.5]]),
};

/* ---------- the world: one dancer, shared by the home and contact pages ---------- */
const world = $('#world'), bg = new Layer($('.bg', world), DRESS), fg = new Layer($('.fg', world), DANCER, 'dancer');
const names = $$('.name span', world);
const HOLD = 34;                    /* how far she grows when you fall into the dress */
const STRIPE = [-.335, .12];        /* the red stripe you fall into, measured from her waist */
/* the home page is one long scroll, measured in screens */
const PACE = 1.42;   /* higher = less scrolling between shirts; keep .track in site.css at (10.65 / PACE + 1) screens */
const home = {
  say: $('.say'), words: $$('.say span'), shop: $('.shop'), end: $('.end'), scenes: {},
  scene(id, on, clip, o) {
    const el = $(`[data-scene=${id}]`); el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    const L = this.scenes[id] ||= new Layer($('canvas', el), COVERS[id], id);
    el.style.clipPath = clip; L.draw(o);
    const card = $('.card', el); card.style.transform = `translateY(${(1 - o.card) * 130}%)`; card.style.visibility = o.card > 0 ? 'inherit' : 'hidden';
  },
  frame(t) {
    const w = innerWidth, h = $('.stage').clientHeight, small = w < 760, u = scrollY / h * PACE;
    const s0 = Math.min(w * (small ? 1.12 : .54), h * (small ? .62 : .92));
    const dive = ease(.25, 1.6, u), size = s0 * Math.pow(HOLD, dive), k = 1 - Math.pow(HOLD, -dive);
    const x = w * (small ? .5 : .7) - k * STRIPE[0] * size, y = h * .47 - k * STRIPE[1] * size, seen = u < 1.7;
    if (seen) { bg.draw({ x, y, size, t, zoom: u * 2.5 + t * .12 }); fg.draw({ x, y, size, t, dance: calm.matches ? 0 : 1 - dive }); }
    bg.cv.style.visibility = fg.cv.style.visibility = seen ? 'visible' : 'hidden';
    const off = ease(.08, .7, u);
    names.forEach((n, i) => { n.style.transform = `translateX(${(i ? 1 : -1) * off * (i && !small ? 110 : 60)}vw)`; n.style.visibility = off < 1 ? 'visible' : 'hidden'; });
    this.say.style.visibility = u > 1.5 && u < 3.3 ? 'visible' : 'hidden';
    this.words.forEach((el, i) => { const a = ease(1.5 + i * .12, 1.85 + i * .12, u), z = ease(2.3, 3, u); el.style.transform = `translateX(${(1 - a) * (i % 2 ? 110 : -110)}vw) scale(${1 + z * .25})`; });
    const up = ease(2.5, 3.2, u); this.shop.style.visibility = up > 0 && u < 4.8 ? 'visible' : 'hidden'; this.shop.style.clipPath = `circle(${up * 110}vmax at 28% 100%)`;

    const live = calm.matches ? 0 : 1, big = small ? Math.min(h * .66, w * 1.28) : Math.min(h * .97, w * .72), cy = h * (small ? .37 : .5);
    /* Ginger: opens out of the telephone, wherever it is */
    const g = ease(4, 4.8, u), gx = w * (small ? .5 : .32);
    this.scene('ginger', g > 0 && u < 6.5, `circle(${g * 125}vmax at ${gx - big * .27}px ${cy - big * .03}px)`, { x: gx, y: cy, size: big * (1.5 - .5 * g), t, dance: live, card: ease(4.6, 5, u) });
    /* Spicy: she drives in and the gingham unrolls behind her */
    const m = ease(5.7, 6.5, u), sx = w * (small ? .5 : .66), nose = -big * .5 + m * (w + big), mx = Math.min(nose - big * .3, sx);
    this.scene('spicy', m > 0 && u < 8.2, `polygon(0 0,${nose + h * .12}px 0,${nose - h * .12}px 100%,0 100%)`, { x: m === 1 ? sx : mx, y: cy, size: big, t, dance: live, tilt: live * .02 * Math.sin(t * 3.1), turn: u * 3, card: ease(6.3, 6.7, u) });
    /* Saucy: a frame opens, then you fall through it into the dark */
    const f = ease(7.4, 8.2, u), fall = ease(9.1, 10.2, u), grow = Math.pow(16, fall), fx = w * (small ? .5 : .34) + (w * .5 - w * (small ? .5 : .34)) * fall, S = big * grow, hole = 1 - 1 / grow;
    this.scene('saucy', f > 0 && u < 10.3, `ellipse(${f * 95}vmax ${f * 125}vmax at ${w * (small ? .5 : .34)}px ${cy}px)`, { x: fx + hole * S * .019, y: cy + (h * .5 - cy) * fall - hole * S * .36, size: S * (.6 + .4 * f), t, dance: live * (1 - fall), turn: fall * 5, card: Math.min(ease(8.1, 8.5, u), 1 - ease(9.05, 9.35, u)) });
    this.end.style.visibility = u > 10.1 ? 'visible' : 'hidden';
    const e = ease(10.1, 10.6, u); $('h2', this.end).style.transform = `translateX(${(1 - e) * -110}vw)`; $('.line').style.transform = `translateY(${(1 - e) * 110}%)`;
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
const shirtPage = {
  fill(id) {
    const d = SHIRTS[id], r = $('#shirt'); r.style.setProperty('--world', d.bg);
    $('.hang', r).innerHTML = tee(id); $('h1', r).textContent = d.name; $('.price', r).textContent = d.price; $('.about', r).textContent = d.about;
    $('.act', r).innerHTML = d.buy ? `<a class="btn big" target="_blank" rel="noopener">Buy the shirt</a>` : '<span class="soon">On sale soon</span>';
    if (d.buy) $('.act a', r).href = d.buy;
    const strip = $('.close', r); strip.innerHTML = d.close.map(([label, , , , , bg, move]) => `<figure style="background:${bg}"><div class="crop ${move || ''}"></div><figcaption>${label}</figcaption></figure>`).join('');
    $$('.crop', strip).forEach((el, i) => crop(el, ...d.close[i].slice(1, 5))); strip.scrollLeft = 0;
    const im = $('.cover img', r); im.src = file(d.art); im.alt = d.alt; $('.cover h2', r).textContent = d.fromTitle; $('.cover p', r).textContent = d.from;
  }
};
const pages = { home, shirts: {}, shirt: shirtPage, story: {}, contact }, menu = $('#menu'); let now, at = '', raf = 0, last = 0, clock = 1;
function tick(ms) { raf = 0; const dt = Math.min((ms - last) / 1000 || 0, .05); last = ms; if (!calm.matches) clock += dt; if (!now.frame) return; now.frame(clock); if (!calm.matches && !menu.open) kick(); }
function kick() { if (!raf && now) raf = requestAnimationFrame(tick); }
function show(id) {
  if (menu.open) menu.close();
  const page = SHIRTS[id] ? 'shirt' : id; if (SHIRTS[id]) shirtPage.fill(id);
  for (const k in pages) $('#' + k).hidden = k !== page;
  at = id; now = pages[page]; document.body.dataset.at = page; world.hidden = !now.frame;
  document.title = id === 'home' ? 'Snail Cloth' : (SHIRTS[id] ? SHIRTS[id].name + ' shirt' : $('#' + page).dataset.page) + ' | Snail Cloth';
  scrollTo(0, 0); now.frame?.(clock); kick();
  const main = SHIRTS[id] ? 'shirts' : id;
  $$('nav a').forEach(a => a.hash === '#' + main ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
const wanted = () => { const h = location.hash.slice(1); return h === 'shirt' ? 'jazza' : Object.hasOwn(SHIRTS, h) || (h !== 'shirt' && Object.hasOwn(pages, h)) ? h : 'home'; };
function go() {
  const id = wanted(); if (at === id) { if (menu.open) menu.close(); scrollTo(0, 0); return; }
  const land = () => { const h = $((SHIRTS[id] ? '#shirt' : '#' + id) + ' h1'); h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); };
  if (document.startViewTransition && !calm.matches) document.startViewTransition(() => show(id)).updateCallbackDone.then(land); else { show(id); land(); }
}
document.addEventListener('click', e => {
  const root = document.documentElement.style; root.setProperty('--x', (e.clientX || innerWidth / 2) + 'px'); root.setProperty('--y', (e.clientY || innerHeight / 2) + 'px');
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); if (a.hash === location.hash || (a.hash === '#' + wanted())) go(); else location.hash = a.hash; }
  if (e.target.closest('#menu-button')) menu.showModal();
  if (e.target.closest('[data-close]')) menu.close();
});
menu.addEventListener('close', kick);
/* for anyone whose phone or computer has no mail app behind the address link */
$('#copy-address').addEventListener('click', async e => {
  const b = e.currentTarget, link = $('#contact a[href^="mailto:"]');
  try { await navigator.clipboard.writeText(link.textContent); b.textContent = 'Address copied'; }
  catch { getSelection().selectAllChildren(link); b.textContent = 'Address selected, now copy it'; }
  clearTimeout(b.timer); b.timer = setTimeout(() => b.textContent = 'Copy the address', 4000);
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('hashchange', go); addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); calm.addEventListener('change', kick);
show(wanted());
addEventListener('load', () => ['ginger', 'spicy', 'saucy'].forEach(n => loadArt(n).catch(() => { delete bits[n]; })));
}
