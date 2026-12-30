import * as T from './lib/three.module.js';
import SHAPES from './shapes.js';
import { toyKit, PARTS, PINS } from './guns.js';
import { timber } from './timber.js';
import { dress } from './dress.js';
import { fire as flames } from './blast.js';
import * as yard from './yard.js';
import { tower } from './tower.js';
import {sounds} from './sound.js';
import {AIR, air, breathe, stir, show as airShow} from './air.js';
import * as city from './city.js';
import * as space from './space.js';

// ---------------------------------------------------------------- toys
// speed: units a second. true: how far the toy hits exactly where you aim. hole: size of the hole it punches.
// thru: how many cutouts it can fly through. push: how hard it shoves.
const TOYS = [
  {name:'Foam pistol', art:'t_pistol', snd:'pistol', ammo:'Small foam balls', reach:'near and middle', shape:0, trail:'#ff8b3d',  c:'#ff8b3d', mode:'tap',   speed:46, g:.8, drag:.15,range:42, push:1.5, hole:.1,  thru:1, tip:'Small, honest foam balls. True out to about 140 yards.'},
  {name:'Six-barrel', art:'t_six', snd:'six', ammo:'Six foam balls', reach:'near', shape:0, trail:'',   c:'#ffd23f', mode:'tap',   speed:42, g:.9, drag:.3, range:24, push:1.0, hole:.09, thru:1, pellets:6, spread:.045, tip:'Six foam balls at once. Rude at close range.'},
  {name:'Tommy gun', art:'t_belt', snd:'tommy', ammo:'Foam dice', reach:'near', shape:2, trail:'', c:'#7fb23a', mode:'auto',  speed:44, g:.8, drag:.2, range:30, push:.6,  hole:.08, thru:1, rate:13, spread:.028, tip:'Hold to spray foam dice. The house loses.'},
  {name:'Foam sniper', art:'t_sniper', snd:'sniper', ammo:'One very long bullet', reach:'all the way', shape:0, trail:'#7fc4ff',  c:'#4fa3ff', mode:'scope', speed:150,g:.3, drag:0,  range:400,push:3.2, hole:.16, thru:5, tip:'Aim to look down the scope. Reaches the far end of town.'},
  {name:'Disc launcher', art:'t_disc', snd:'disc', ammo:'Free trial discs', reach:'near and middle', shape:1, trail:'',c:'#c77dff', mode:'tap',   speed:36, g:.25,drag:.08,range:40, push:1.8, hole:.2,  thru:1, curve:9, bounce:3, tip:'Swings out wide, then curls in. Leaves a slot, like a mailbox.'},
  {name:'Rubber band', art:'t_band', snd:'band', ammo:'Rubber bands', reach:'near', shape:0, trail:'',  c:'#e8c39e', mode:'tap',   speed:80, g:.4, drag:2.4,range:15, push:1.2, hole:0,   thru:0, tip:'Very fast up close. Gives up before the saloon.'},
  {name:'Water blaster', art:'t_water', snd:'water', ammo:'Water (and Gary)', reach:'near', shape:0, trail:'',c:'#4fe3d0', mode:'auto',  speed:32, g:1.2,drag:.05,range:22, push:.06, hole:0,   thru:0, rate:30, spread:.002, water:1, tip:'One pull, one squirt. Hold to soak. Wet cardboard has no backbone.'},
  {name:'Slingshot', art:'t_sling', snd:'sling', ammo:'Bouncy ball', reach:'near and middle', shape:0, trail:'',    c:'#ff6b6b', mode:'charge',speed:62, g:1,  drag:.02,range:60, push:4.5, hole:.34, thru:2, bounce:2, tip:'Hold to pull back, let go. Put the bead on the target. The lower beads are for 300, 400 and 500 yards.'},
  {name:'Suction bow', art:'t_bow', snd:'bow', ammo:'Suction arrow', reach:'near and middle', shape:0, trail:'#f4ead2',  c:'#e6bd84', mode:'charge',speed:80, g:.7, drag:.02,range:80, push:3.0, hole:0,   thru:0, stick:1, tip:'Hold to draw, let go. Red pin up close, then yellow, green and blue for 300, 400 and 500 yards.'},
  {name:'Rifle', art:'t_rifle', snd:'rifle', ammo:'Rolled-up complaints', reach:'near to far', shape:0, trail:'#f4ead2', c:'#45b5ad', mode:'auto', speed:96, g:.4, drag:.04, range:95, push:1.3, hole:.1, thru:2, rate:6, spread:.002, tip:'Hold for a steady stream. True out to about 310 yards.'},
  {name:'Launcher', art:'t_pop', snd:'launcher', ammo:'Party supplies', reach:'near and middle', shape:0, trail:'#e98ab0', c:'#e98ab0', mode:'tap', speed:36, g:1, drag:0, range:44, push:5, hole:0, thru:0, blast:6.5, tip:'Lobs one slow shot that takes the whole neighborhood with it.'},
  {name:'Soda can', art:'t_soda', snd:'toss', ammo:'Dr. Regret, shaken', reach:'near', shape:0, trail:'', c:'#e2788c', mode:'charge', even:1, fill:.55, speed:23, g:1.2, drag:0, range:24, push:3.4, hole:.2, thru:0, soda:1, tip:'Hold to shake, let go to throw. Shake longer, regret more.'},
];
// the picker's bars. The first three come straight from the numbers above, 0 to 10. The last one is a joke.
const JOKE = {t_pistol:['Manners',9],t_six:['Restraint',1],t_belt:['Volume knob',2],t_sniper:['Small talk',1],t_disc:['Free hours',10],t_band:['Office OK',0],t_water:['Parents OK',10],t_sling:['Safe indoors',1],t_bow:['Commitment',10],t_rifle:['Inner peace',2],t_pop:['Subtlety',0],t_soda:['Regret',10]};
function stats(t) {
  const c = v => Math.max(1,Math.min(10,Math.round(v))), wreck = t.water ? 1 : t.push*(t.pellets||1)*(t.rate ? Math.sqrt(t.rate) : 1)+(t.hole||0)*(t.pellets||1)*6+Math.max(0,t.thru-1)*.5;
  return [['Range',c(Math.log2(t.range/12)*2)],['Speed',c(t.speed/15)],['Mess',t.blast ? 10 : t.soda ? 9 : c(wreck)],JOKE[t.art]];
}
const bars = t => stats(t).map(([n,v],i) => `<span class="bar${i > 2 ? ' joke' : ''}"><i>${n}</i><u style="--v:${v}" role="img" aria-label="${v} of 10"></u></span>`).join('');
const ORDER = [0,1,2,9,3,10,11,6,4,5,7,8]; // how they line up in the picker: the regulars first, then the oddballs
const pace = (t,pw) => t.speed*(t.mode === 'charge' && !t.even ? .35+.65*pw : 1);
const WEST_FINDS = [
  ['fence','Fence cleared','Knock everything off the front fence.'],
  ['center','Dead center','Hit the yellow middle of the paper target.'],
  ['outlaw','Left on the ground','Topple the outlaw who left everyone on read.'],
  ['horse','Everyone\'s a critic','Knock over Kevin\'s $900 horse.'],
  ['birds','Meeting adjourned','Get both HR vultures off the wire.'],
  ['coons','It was them','Hit a raccoon on four different roofs.'],
  ['leak','Plumber needed','Have three leaks going in the water tower at once.'],
  ['tower','Pressure drop','Bring down the water tower.'],
  ['bloom','Emotional support','Give the cactus what it actually needs.'],
  ['boom','Legally, turnips','Find out what is in the red crate.'],
  ['chain','The long way around','Blow up the crate by shooting a sign rope.'],
  ['keg','Adult supervision','Light the powder keg by the saloon.'],
  ['drill','Fire drill','Start a lamp fire, then put it out with the water blaster.'],
  ['pig','Overdraft','Hit the banker when he comes out about the noise.'],
  ['train','Letting off steam','Put a hole in the distant train.'],
  ['bell','500-yard bell','Ring the church bell at the end of the street.'],
  ['sun','Not a morning person','Shoot the sun.'],
  ['rain','Sad weather','Make a cloud cry. It was close anyway.'],
  ['roof','Open floor plan','Bring down a porch roof.'],
  ['pole','No signal','Take out a telegraph pole.'],
  ['needle','Thread the needle','Shoot through a hole you already made and hit something behind it.'],
  ['all','Tried everything','Hit something with every toy.'],
];
// ---------------------------------------------------------------- places and saving
// Each place has its own finds, art, size and light. Only the art for the place you pick is loaded.
const WEST_ART = ['outlaw_man','cactus','horse','vulture','raccoon','pig','beans','bottle','paper','tnt','barrel','sign','sun','cloud','bell','hay','train','boom','weed','bill','store','hotel','sheriff','bank','barber','saloon','church','wheel','lantern','grass','rock','keg','bigboom','flame','_dirt','_sky','_road','_siding','_shingle','_strata','_crate','_tank','_tankroof'];
const PLACES = {
  yard:{name:'Backyard range', line:'Three paper targets, a few balls and a fence that can take it.', the:'yard', finds:yard.FINDS, art:yard.NAMES, home:[0,2.6,5], sky:[92,70], unit:['ft',3.28], bg:'#3f93cf', fog:['#c4dfe4',14,190], air:{reach:95,high:16,most:.5,ink:.6,tint:[1.04,1.02,.92],deep:[1,1,1,60],sheets:[[-52,150,9,.3]],motes:{n:26,color:'#fffbe0',size:.05,area:[9,5,-14,1]},shade:'#1d3320'}, hemi:['#fffbe8','#9fb56a',2.15], sun:['#fff6df',1.75,[-13,30,20],[0,0,-11],[-24,24,22,-22]], look:.03},
  west:{name:'Western town', line:'A whole street with poor judgment.', the:'town', finds:WEST_FINDS, art:WEST_ART, home:[0,2.9,6], sky:[204.5,149.5], unit:['yd',3.3], bg:'#5fb0a8', fog:['#e8d2ac',13,420], air:{reach:140,high:22,most:.55,ink:.75,tint:[1.05,.99,.86],deep:[1,1,1,60],sheets:[[-39,90,7,.2],[-74,150,12,.28],[-108,260,22,.36]],motes:{n:44,color:'#fff0c8',size:.07,area:[14,7,-24,1]},shade:'#4a2c1c'}, hemi:['#fff6e4','#c9a06c',2.1], sun:['#fff3da',1.7,[-16,34,26],[0,0,-22],[-26,26,34,-34]], look:.075},
  city:{reach:1.28, name:'City', line:'Eight million stories. All of them late for something.', the:'city', finds:city.FINDS, art:city.NAMES, home:[0,2.9,6], sky:[204.5,149.5], unit:['yd',3.3], bg:'#38407c', fog:['#a487c0',15,430], air:{reach:165,high:46,most:.46,ink:.85,tint:[1.06,1,.96],deep:[1.62,1.3,.74,62],sheets:[[-40,64,8,.2],[-72,110,15,.26],[-108,220,20,.3],[-140,420,40,.5]],motes:{n:40,color:'#ffd9a8',size:.07,area:[14,8,-26,1]},shade:'#1a1430'}, hemi:['#ffeade','#8d80b4',2.05], sun:['#ffcf9a',1.85,[-22,30,26],[0,0,-22],[-28,28,36,-36]], look:.12},
  space:{reach:1.28, name:'Space colony', line:'Affordable living, if you can call it that.', the:'colony', finds:space.FINDS, art:space.NAMES, grav:.34, home:[0,2.9,6], sky:[204.5,149.5], unit:['yd',3.3], bg:'#0d1024', fog:['#4d9c9a',14,430], air:{reach:150,high:40,most:.5,ink:.8,tint:[1.18,.98,.92],deep:[.78,.98,1.16,70],sheets:[[-42,70,7,.2],[-74,120,13,.28],[-101,220,17,.3],[-140,420,34,.45]],motes:{n:44,color:'#ffc9b0',size:.075,area:[14,8,-26,1]},shade:'#2a0f22'}, hemi:['#e6f6ff','#a8545e',2.0], sun:['#fff0dc',1.95,[-20,30,26],[0,0,-22],[-28,28,36,-36]], look:.12},
};
let G = 1; // gravity here: 1 is ordinary
let P = null; // the place you are in, or null on the picker
const $ = id => document.getElementById(id);
const ML = window.ML, saver = ML.save.create({game:'scenery',version:1,build:'step2'}), shared = ML.input.settings;
let save = {got:{}, used:{}};
{ const s = saver.load(); if (s.data) save = Object.assign(save,s.data); else if (s.status === 'new') try { const o = JSON.parse(localStorage.getItem('cardboard-street-test')); if (o && o.got && o.used) { save.got.west = o.got; save.used = o.used; if (o.fx) save.fx = o.fx; if (o.look !== undefined) save.look = o.look; } } catch {} }
const store = () => saver.write(save), got = id => save.got[id || P.id] ||= {};
for (const k in PLACES) PLACES[k].id = k;
const v3 = (x,y,z) => new T.Vector3(x,y,z), rnd = (a,b) => a+Math.random()*(b-a);

// ---------------------------------------------------------------- scene
const canvas = $('c');
const gl = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color('#5fb0a8'); scene.fog = new T.Fog('#e6d3a8', 45, 420);
const cam = new T.PerspectiveCamera(50, 1, .1, 420);
const HOME = v3(0, 2.9, 6);
const hemi = new T.HemisphereLight('#fff6e4', '#c9a06c', 2.1), sun = new T.DirectionalLight('#fff3da', 1.7);
sun.position.set(-16, 34, 26); sun.target.position.set(0, 0, -22); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .05;
Object.assign(sun.shadow.camera, {left:-26, right:26, top:34, bottom:-34, near:1, far:110});
scene.add(hemi, sun, sun.target);

const tex = {}, REPEAT = ['_card','_road','_lawn','_wood','_planks','_siding','_shingle','_strata','_rope','_crate','_brick','_asphalt','_walk','_sand','_plate'], SHARED = [...Object.keys(PARTS), '_card','_paint','_panel','_wrap','_flute','_tube','_wood','_planks','_rope','puff', 'a_ball','a_pop','a_slug','a_note','a_jaw','a_party','a_disc','a_dice','a_fletch','a_shaft'];
// every texture exists from the start, empty. Its picture arrives when a place needs it
for (const n of new Set([...SHARED,...WEST_ART,...yard.NAMES,...city.NAMES,...space.NAMES])) { const t = tex[n] = new T.Texture(); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (n[0] === '_') t.wrapS = t.wrapT = REPEAT.includes(n) ? T.RepeatWrapping : T.MirroredRepeatWrapping; }
const loaded = {}; let loadBad = 0;
function fetchArt(names, tick) {
  let n = 0; const all = [...new Set(names)]; return Promise.all(all.map(k => (loaded[k] ||= new Promise(ok => { const i = new Image(); i.onload = () => { tex[k].image = i; tex[k].needsUpdate = true; ok(); }; i.onerror = () => { delete loaded[k]; loadBad++; ok(); }; i.src = `art/${k}.webp`; })).then(() => tick?.(++n,all.length))));
}
const mats = {}, mat = c => mats[c] ||= new T.MeshLambertMaterial({color:c});
const cardMat = new T.MeshLambertMaterial({map:tex._card}), rimMat = new T.MeshLambertMaterial({color:'#6b5a4a'}), inkMat = new T.MeshBasicMaterial({color:'#2b2230'});
// foam and drops are inked like everything else: a black edge and halftone dots on the shaded side
const inked = (o,ink = 'vec3(.07,.05,.06)',edge = '.36,.46') => { const m = new T.MeshLambertMaterial(o); m.onBeforeCompile = s => { breathe(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',`float rim = dot(normalize(normal),normalize(vViewPosition)), low = .5-normal.y*.5-normal.x*.25;
  vec2 dq = fract(mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/6.)-.5; outgoingLight = mix(outgoingLight,outgoingLight*.62,step(length(dq),clamp((low-.42)*1.1,0.,.5)));
  outgoingLight = mix(${ink},outgoingLight,smoothstep(${edge},rim));
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'inked'+ink+edge; return m; };
const box = (w,h,d,c) => new T.Mesh(new T.BoxGeometry(w,h,d), c.isMaterial ? c : mat(c));
const cyl = (r,h,c,r2=r) => new T.Mesh(new T.CylinderGeometry(r2,r,h,16), mat(c));
const ball = (r,c) => new T.Mesh(new T.SphereGeometry(r,16,12), mat(c));
const at = (m,x,y,z) => (m.position.set(x,y,z), m);
const group = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };

// ---------------------------------------------------------------- cardboard cutouts
const MAXH = 24, THICK = .07, geos = {};
// real see-through holes with a torn edge: the shader throws away the pixels inside each hole
function holey(map, back) {
  const m = new T.MeshLambertMaterial({map, side:back ? T.BackSide : T.FrontSide});
  m.userData.u = {uH:{value:Array.from({length:MAXH}, () => new T.Vector4())}, uN:{value:0}, uWet:{value:0}, uChar:{value:new T.Vector3()}};
  m.onBeforeCompile = s => {
    breathe(s); Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vL; uniform vec4 uH[${MAXH}]; uniform int uN; uniform float uWet; uniform vec3 uChar;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        for (int i = 0; i < ${MAXH}; i++) { if (i >= uN) break; vec2 q = vL-uH[i].xy; float r = uH[i].z, d = uH[i].w > 1.5 ? max(abs(q.x),abs(q.y))*1.1 : uH[i].w > .5 ? length(q*vec2(.62,3.2)) : length(q); if (d > r*2.2) continue;
          float a = atan(q.y,q.x), k = uH[i].x*7.+uH[i].y*3., e = r*(1.+.16*sin(a*5.+k)+.1*sin(a*11.+k*2.)); if (d < e) discard;
          if (d < e*(1.32+.12*sin(a*7.+k))) diffuseColor.rgb = mix(vec3(.62,.42,.22), vec3(.36,.2,.09), smoothstep(e*1.2,e,d)); }
        diffuseColor.rgb *= 1.-uWet*.45;
        if (uChar.z > 0.) { vec2 q = vL-uChar.xy; float a = atan(q.y,q.x), e = length(q*vec2(1.,.8))/uChar.z*(1.+.13*sin(a*7.+uChar.x)+.08*sin(a*17.)+.05*sin(vL.x*9.)*sin(vL.y*7.)); diffuseColor.rgb *= mix(vec3(.1,.075,.065),vec3(1.),smoothstep(.25,1.,e)); }`);
  };
  m.customProgramCacheKey = () => 'holey'; return m;
}
function cutGeo(name, h, anchor) {
  const key = name+h+anchor; if (geos[key]) return geos[key];
  const s = SHAPES[name], w = h*s.aspect, oy = anchor === 'top' ? -1 : anchor === 'mid' ? -.5 : 0;
  const pts = s.polys.map(p => ({hole:p.hole, p:p.p.map(([a,b]) => [(a-.5)*w, (b+oy)*h])}));
  const outs = pts.filter(p => !p.hole).map(p => new T.Shape(p.p.map(q => new T.Vector2(...q))));
  const inside = (poly, x, y) => { let o = false; for (let i=0,j=poly.length-1;i<poly.length;j=i++) { const [a,b] = poly[i], [c,d] = poly[j]; if ((b > y) !== (d > y) && x < (c-a)*(y-b)/(d-b)+a) o = !o; } return o; };
  for (const q of pts.filter(p => p.hole)) { const i = pts.filter(p => !p.hole).findIndex(p => inside(p.p, ...q.p[0])); if (i >= 0) outs[i].holes.push(new T.Path(q.p.map(k => new T.Vector2(...k)))); }
  const face = new T.ShapeGeometry(outs), uv = face.attributes.uv, pos = face.attributes.position;
  for (let i=0;i<uv.count;i++) uv.setXY(i, pos.getX(i)/w+.5, pos.getY(i)/h-oy);
  const side = [], idx = [];
  for (const q of pts) for (let i=0;i<q.p.length;i++) { const [a,b] = q.p[i], [c,d] = q.p[(i+1)%q.p.length], n = side.length/3; side.push(a,b,THICK/2, c,d,THICK/2, c,d,-THICK/2, a,b,-THICK/2); idx.push(n,n+1,n+2, n,n+2,n+3); }
  const rim = new T.BufferGeometry(); rim.setAttribute('position', new T.Float32BufferAttribute(side,3)); rim.setIndex(idx); rim.computeVertexNormals();
  return geos[key] = {w, h, face, rim, y0:oy*h, inside:(x,y) => { let o = false; for (const q of pts) if (inside(q.p,x,y)) o = !o; return o; }};
}
rimMat.side = T.DoubleSide;
const W = timber(scene,tex,{snap:(p,b) => { sound('crack',p); burst(p,b.color,6,null); burst(p,CARD,5,null); }, thud:p => sound('knock',p), rise:p => sound('boing',p)});
const F = flames(scene,cam);
let stage, cuts = [], houses = [], S;
const NOTES = ['THIS SIDE UP (I think)','hands are hard, OK','EMOTIONALLY FRAGILE','due yesterday','we had a budget of $40','Kevin did this one'];
const noteMats = NOTES.map((n,i) => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = i%2 ? '#e9dcc0' : '#cfae7c'; x.fillRect(0,0,256,96); x.fillStyle = '#3a2a20'; x.font = '700 30px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.fillText(n,128,58,236); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshLambertMaterial({map:t}); });
// kind: stand (hinged at its feet), hang (swings from the top), free (flies about), fixed
function cut(name, h, x, y, z, o = {}) {
  const kind = o.kind || 'stand', anchor = o.anchor || (kind === 'hang' ? 'top' : kind === 'free' ? 'mid' : 'base'), g = cutGeo(name,h,anchor);
  const front = holey(tex[name]), back = holey(tex._card, true); back.userData.u = front.userData.u;
  const a = new T.Mesh(g.face, front), b = new T.Mesh(g.face, back), r = new T.Mesh(g.rim, rimMat); a.position.z = THICK/2; b.position.z = -THICK/2; a.castShadow = r.castShadow = z > -62; a.receiveShadow = b.receiveShadow = true;
  const mesh = group(a,b,r);
  if (h > 1.2 && !o.plain) { const n = new T.Mesh(new T.PlaneGeometry(g.w*.3,g.w*.11), noteMats[cuts.length%NOTES.length]); n.rotation.set(0,Math.PI,.08); n.position.set(0,g.y0+h*.42,-THICK/2-.02); mesh.add(n); if (kind === 'stand') { const p = box(.09,h*.75,.09,cardMat); p.position.set(g.w*.12,h*.33,-.32); p.rotation.x = .28; mesh.add(p); } }
  const c = {name, kind, g, mesh, front, holes:[], pos:v3(x,y,z), home:v3(x,y,z), rot:new T.Euler(0,o.ry||0,0,'YXZ'), ang:0, av:0, ax:0, wet:0, mass:o.mass||1, back:o.back ?? 7, on:true, vel:v3(0,0,0), spin:v3(0,0,0), inv:new T.Matrix4(), hit:o.hit, near:o.near, o};
  stage.add(mesh); cuts.push(c); pose(c); return c;
}
function pose(c) {
  const m = c.mesh; m.visible = c.on; m.position.copy(c.pos); m.rotation.copy(c.rot);
  if (c.kind !== 'free') { m.rotation.x += c.ang; m.rotation.z += c.ax; }
  m.updateMatrixWorld(); c.inv.copy(m.matrixWorld).invert();
}
const holeDist = (h,x,y) => h.w === 2 ? Math.max(Math.abs(x-h.x),Math.abs(y-h.y))*1.1 : h.w === 1 ? Math.hypot((x-h.x)*.62,(y-h.y)*3.2) : Math.hypot(x-h.x,y-h.y);
function punch(c, x, y, r, shape = 0) { // holes never heal. A shot into or beside an old hole makes that hole bigger
  const near = c.holes.reduce((b,h) => { const d = Math.hypot(h.x-x,h.y-y); return h.w === shape && (!b || d < b.d) ? {h,d} : b; },null), full = c.holes.length >= MAXH;
  if (near && (full || shape === 0 && near.d < Math.max(near.h.z,r)*.95)) { const h = near.h, k = r*r/(h.z*h.z+r*r); h.x += (x-h.x)*k; h.y += (y-h.y)*k; h.z = Math.min(c.g.h*.3,Math.sqrt(h.z*h.z+r*r*.7)); }
  else if (full) return; else c.holes.push(new T.Vector4(x,y,r,shape));
  const u = c.front.userData.u; c.holes.forEach((h,i) => u.uH.value[i].copy(h)); u.uN.value = c.holes.length; }
function mend(c) { c.holes = []; c.front.userData.u.uN.value = 0; c.wet = 0; c.front.userData.u.uWet.value = 0; c.front.userData.u.uChar.value.z = 0; }
function shove(c, dir, k, lx = 0, ly = 0) { // dir: world direction, k: strength
  const f = k/c.mass;
  if (c.kind === 'free' || c.o.pops) {
    if (c.kind !== 'free') { c.kind = 'free'; c.t = 0; }
    c.vel.addScaledVector(dir,f*3.2); c.vel.y += f*1.6+(G < 1 ? 3.4 : .8); c.spin.set(-ly*f*9-f*1.5,rnd(-2,2),-lx*f*12+rnd(-2,2)); c.rest = 0; return;
  }
  const s = dir.x*Math.sin(c.rot.y)+dir.z*Math.cos(c.rot.y) < 0 ? -1 : 1; // falls away from the shot
  c.av += s*f*(c.kind === 'hang' ? -1 : 1)*(.8+.5*Math.min(1,Math.abs(ly)/c.g.h)); c.sx = (c.sx||0)-lx*f*.12;
}
// balls stay upright, bounce, roll and knock into boards
function roller(c, dt) {
  if (c.rest || !c.on) return; const r = c.g.h*.48; if (!c.mid) { c.mid = 1; const k = c.g.y0+c.g.h*.5; c.g = cutGeo(c.name,c.g.h,'mid'); c.mesh.children.forEach((m,i) => { if (i < 2) m.geometry = c.g.face; else if (i === 2) m.geometry = c.g.rim; }); c.pos.y += k; for (const h of c.holes) h.y -= k; const u = c.front.userData.u; c.holes.forEach((h,i) => u.uH.value[i].copy(h)); c.rot.x = 0; c.ang = c.ax = 0; }
  const a = c.pos.clone(); c.vel.y -= 13*dt; c.pos.addScaledVector(c.vel,dt); c.rot.z -= c.vel.x/r*dt; c.rot.x = 0; const h = c.vel.lengthSq() > .3 && W.trace(a,c.pos.clone().addScaledVector(c.vel.clone().normalize(),r*.6),null);
  if (h) { h.p = a.clone().lerp(c.pos,.6); const v = c.vel.length(), d = c.vel.clone().normalize(); c.pos.copy(a); if (v > 5) W.hurt(h.b,h.p,d,v*.14,{toy:{}}); const n = c.vel.dot(h.n); if (n < 0) c.vel.addScaledVector(h.n,-1.6*n); sound('tick'); }
  if (c.pos.y < r) { c.pos.y = r; if (c.vel.y < -1.2) sound('tick'); c.vel.y = c.vel.y < -1.2 ? -c.vel.y*.62 : 0; c.vel.x *= .93; c.vel.z *= .93; } if (c.pos.y <= r+.001) { const f = Math.exp(-dt*.7); c.vel.x *= f; c.vel.z *= f; if (c.vel.length() < .12) { c.vel.set(0,0,0); c.rest = 1; } }
}
function topple(c) { if (c.down || c.kind !== 'stand') return; c.down = 1; c.t = 0; c.side = Math.sign(c.ang||-1); c.fell?.(); c.o.fell?.(); sound('flop',c.pos); }
function moveCut(c, dt) {
  c.t = (c.t||0)+dt;
  if (c.kind === 'stand') {
    if (c.down) {
      if (c.up) { c.ang *= Math.exp(-dt*7); c.av = 0; if (Math.abs(c.ang) < .02) { c.ang = 0; c.down = c.up = 0; } }
      else { c.av += c.side*9*dt; c.ang += c.av*dt; if (Math.abs(c.ang) > 1.5) { c.ang = c.side*1.5; c.av *= -.28; if (Math.abs(c.av) > .4) sound('flop',c.pos); } } // it stays down until the town is reset
    } else { c.av += (-c.ang*34-c.av*3.2)*dt; c.ang += c.av*dt; if (Math.abs(c.ang) > .3) topple(c); }
    c.sx = (c.sx||0)*Math.exp(-dt*5); c.ax = (c.o.wag||0)*Math.sin(c.t*24)*0+c.sx;
  } else if (c.kind === 'hang') { c.av += (-c.ang*9-c.av*.7)*dt; const lim = c.o.limit||1.3; c.ang = Math.max(-lim,Math.min(lim,c.ang+c.av*dt)); c.sx = (c.sx||0)*Math.exp(-dt); c.ax = c.sx*Math.cos(c.t*3)+(c.lean||0); }
  else if (c.kind === 'free' && c.o.ball) roller(c,dt);
  else if (c.kind === 'free' && !c.rest) {
    c.vel.y -= 13*G*dt; c.pos.addScaledVector(c.vel,dt); c.rot.x += c.spin.x*dt; c.rot.y += c.spin.y*dt; c.rot.z += c.spin.z*dt;
    const lo = Math.max(.06, Math.abs(Math.cos(c.rot.x))*c.g.h*.4*Math.min(1,c.vel.length()/5));
    if (c.pos.y < lo) { c.pos.y = lo; if (c.vel.y < -1.5) sound('flop',c.pos); c.vel.y *= -.35; c.vel.x *= .6; c.vel.z *= .6; c.spin.multiplyScalar(.5); if (c.vel.length() < 1.2) { c.rest = 1; c.rot.x = -Math.PI/2+.04; c.pos.y = .07; } }
  }
  if (false && c.kind === 'free') { c.kind = c.o.kind || 'stand'; c.pos.copy(c.home); c.rot.set(0,c.o.ry||0,0); c.vel.set(0,0,0); c.ang = c.av = 0; c.rest = 0; mend(c); c.gone = 0; sound('boing',c.pos); }
}

// ---------------------------------------------------------------- the street
const HOUSES = [ // name, x, z, height, turn. Farther ones are smaller, so the street looks longer than it is.
  ['store',-14,-11,9.6,.72],['saloon',-13.4,-29,10.4,.72],['hotel',-12.4,-50,9.4,.7],['barber',-11,-74,7.6,.66],['store',-9.6,-98,6,.6],
  ['sheriff',14,-13,8.6,-.72],['bank',13.6,-31,10,-.72],['barber',12.6,-53,8.4,-.7],['hotel',11,-77,7.4,-.66],['saloon',9.8,-101,6,-.6]];
const ropes = [];
function build() {
  if (stage) { scene.remove(stage); cuts.forEach(c => c.front.dispose()); }
  stage?.traverse(m => { if (m.isInstancedMesh) m.dispose(); m.geometry?.dispose?.(); });
  stage = new T.Group(); scene.add(stage); cuts = []; houses = []; ropes.length = 0; shots.forEach(p => p.mesh.removeFromParent()); shots = []; later.length = 0;
  gouges?.forEach(g => g.count = 0); W.reset(); S = {t:0, night:0, dark:0, coons:new Set(), birds:new Set(), leaks:[], bloom:0, shake:0, money:0, steam:0};
  drops.n = puffs.n = bills.n = foam.n = cola.n = splats.n = scraps.n = tapes.n = 0; geysers.length = 0; F.reset(); shards.length = 0;
  G = W.grav = P.grav||1; space.clear(); P.build(); AIR.uAirOn.value = save.air === 'off' ? 0 : 1; air(stage,P.air,houses,() => cuts); cuts.forEach(pose);
}
// the painted backdrop, on three sides
function backdrop(t, rep, w, h, y) { t.repeat.set(rep,1); S.sky = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({map:t, fog:false})); S.sky.position.set(0,y,-SKYZ-.5); S.sky.renderOrder = 3; stage.add(S.sky);
  for (const x of [-1,1]) { const m = new T.Mesh(S.sky.geometry,S.sky.material); m.position.set(x*(SKYX+.5),y,-60); m.rotation.y = -x*Math.PI/2; m.renderOrder = 3; stage.add(m); } }
PLACES.yard.build = () => yard.build({W, S, cut, stage, tex, v3, rnd, cutGeo, sound, sky:backdrop, find, quip, say, inked});
PLACES.yard.step = dt => { yard.step(dt); };
// a proper explosion for any place: fire, thrown cutouts, broken boards, a black mark
function bang(p, o = {}) {
  const lite = sharp < .85 ? .55 : 1, reach = o.reach||13; S.shake = 1; sound('kaboom',p); if (real()) F.explode(p,lite); else { puffsOut(p,34,5,15); for (const k of PARTY) burst(p,k,5,null,1); }
  for (const c of cuts) { if (!c.on || c.ghost || c.kind === 'fixed') continue; const d = c.pos.clone().sub(p); d.y = 0; const l = Math.max(0,d.length()-c.g.w*.4); if (l > reach) continue; shove(c,d.normalize(),(reach+1-l)*(o.push||.7)); }
  W.blast(p,o.r||8,3.2,{toy:{push:3.2,blast:1},pos:p}); scorch(p.x,p.z,9); sear(p,5.5,4.2); for (const [x,z,s,t] of [[.5,.4,1.3,10],[-1.3,.6,1,7],[1.5,-.6,.9,6]]) burnAt(v3(p.x+x,.35,p.z+z),t,s);
}
PLACES.city.build = () => city.build({F, real, bang, tear, focus, after:setTimeoutS, turnip:m => { stage.add(shadow(m.m)); turnips.push({...m,S,t:0}); }, solid, W, S, cut, stage, tex, v3, rnd, houses, sound, sky:backdrop, find, quip, say, inked, pose, shove, burst, drops, damp, cuts:() => cuts});
PLACES.city.step = dt => city.step(dt);
PLACES.space.build = () => space.build({F, real, bang, tear, focus, after:setTimeoutS, solid, inked, pool, movePool, W, S, cut, stage, tex, v3, rnd, houses, sound, sky:backdrop, find, quip, say, pose, shove, burst, damp, cuts:() => cuts, holeY:(q,p) => { const h = q.holes[q.holes.length-1]; return h ? h.y : q.g.h*.5; }});
PLACES.space.step = dt => space.step(dt);
PLACES.west.build = () => {
  // ground, sky and hills
  const dt = tex._dirt; dt.repeat.set(10.7,16); const gd = new T.Mesh(new T.PlaneGeometry(320,300), new T.MeshLambertMaterial({map:dt})); gd.rotation.x = -Math.PI/2; gd.position.set(0,0,-90); gd.receiveShadow = true; gd.renderOrder = 2; stage.add(gd);
  tex._road.repeat.set(1,11); const rd = new T.Mesh(new T.PlaneGeometry(10.5,130), new T.MeshLambertMaterial({map:tex._road, transparent:true, depthWrite:false})); rd.rotation.x = -Math.PI/2; rd.position.set(0,.012,-52); rd.receiveShadow = true; stage.add(rd);
  backdrop(tex._sky,6.2,1100,340,120);
  const hill = (pts,z,c,side = 0) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))), g = new T.ShapeGeometry(s), m = new T.Mesh(g, new T.MeshLambertMaterial({color:c, map:tex._strata})); g.attributes.uv.array.forEach((v,i,a) => a[i] = i%2 ? v*.042 : v*.021); const b = new T.Mesh(g,inkMat); b.scale.set(1.004,1,1); at(b,0,.55,z-.4); at(m,0,0,z); const k = group(b,m); if (side) { k.rotation.y = -side*Math.PI/2; k.position.z = -60; } stage.add(k); };
  hill([[-170,0],[-170,40],[-138,41],[-134,34],[-112,34],[-108,52],[-70,54],[-66,44],[-52,43],[-50,30],[-42,29],[-38,14],[-14,12],[-10,17],[6,17],[10,12],[30,13],[34,28],[46,30],[50,47],[86,49],[92,36],[112,36],[118,56],[150,57],[170,44],[170,0]],-199,'#d8877a');
  hill([[-170,0],[-170,26],[-128,27],[-120,18],[-92,19],[-88,33],[-62,34],[-56,16],[-36,9],[-16,6],[20,6],[40,10],[58,18],[62,31],[82,32],[88,17],[120,19],[126,30],[170,28],[170,0]],-188,'#e8a660');
  hill([[-170,0],[-150,9],[-96,7],[-60,10],[-24,4],[20,4],[52,9],[90,6],[140,10],[170,5],[170,0]],-180,'#eebb74');
  for (const s of [-1,1]) { hill([[-150,0],[-150,26],[-104,27],[-98,20],[-74,20],[-70,36],[-36,38],[-31,24],[-6,22],[0,12],[22,11],[28,27],[62,29],[66,18],[104,19],[112,34],[150,33],[150,0]],-146,'#d8877a',s); hill([[-150,0],[-150,7],[-90,12],[-50,8],[-8,13],[30,7],[74,11],[110,6],[150,9],[150,0]],-138,'#eebb74',s); }

  for (const [n,x,z,h,ry] of HOUSES) {
    const w = SHAPES[n].aspect*h, f = cut(n,h,x,0,z,{kind:'fixed',ry,plain:1,mass:99}), d = Math.min(7,w*.7);
    f.house = 1; pose(f);
    houses.push({inv:f.inv, min:v3(-w*.47,0,-d-.12), max:v3(w*.47,h*.8,-.12), f});
  }
  const roofCoon = (i,off,t) => { const f = cuts.filter(c => c.house)[i], h = f.g.h, k = h*.24, p = v3(off,h*.8,-.6).applyMatrix4(f.mesh.matrixWorld);
    const c = cut('raccoon',k,p.x,p.y,p.z,{ry:f.rot.y*.45,back:3.2,fell:() => { S.coons.add(i); if (S.coons.size >= 4) find('coons'); quip(['I was never here.','That pizza was load-bearing.','Delete my search history.']); }}); c.peek = {t, lo:h*.8-k*.6, hi:h*.93}; return c; };
  roofCoon(0,.6,0); roofCoon(1,2.6,3); roofCoon(2,-1.6,5); roofCoon(5,1.4,1.6); roofCoon(6,-3,4.2); roofCoon(7,2,2.4);

  // 1. front fence
  S.fence = ['beans','bottle','beans','bottle','beans','bottle'].map((n,i) => cut(n,n === 'beans' ? .85 : 1.15,-5.9+i*.92,1.5,-6.6,{pops:1,mass:.55,back:14}));
  // 2. paper target on a hay bale
  cut('hay',1.7,6.4,0,-10,{kind:'fixed',mass:99}); S.paper = cut('paper',2.5,6.4,1.55,-10.2,{mass:1.6,hit:(p,x,y) => { const g = S.paper.g; if (!p.toy.water && Math.hypot(x,y-g.h*.565) < g.h*.075) { find('center'); sound('bell'); } }});
  // 3. the outlaw
  S.outlaw = cut('outlaw_man',3.9,-4,0,-19,{mass:1.9,back:5,fell:() => { find('outlaw'); quip(['I was going to text back.','Tell them I was cooler than this.','Okay. That one is on me.']); }});
  S.small = cut('outlaw_man',3.4,3,0,-66,{mass:1.5,back:5});
  // 4. horse by Kevin
  S.horse = cut('horse',3.4,-5.2,0,-39,{mass:1.8,ry:.12,back:8,fell:() => { find('horse'); quip(['Kevin charged $900 for that.','Neigh. Whatever.']); sound('neigh'); }});
  // 5. vultures on a wire
  S.vultures = [-1.6,2.2].map((x,i) => cut('vulture',1.8,x,7.95,-24.45,{pops:1,mass:1,back:15,hit:p => { if (p.toy.water) return; S.birds.add(i); if (S.birds.size > 1) find('birds'); sound('squawk',S.pig?.pos && v3(x,8,-24.45)); }}));
  // 6. water tower and cactus
  S.tower = tower({W, S, stage, tex, rnd, inked, holeMat:[skyRim,skyHole], holeGeo:ragged, drops, foam, damp, sound, find, quip, cuts:() => cuts, shove, focus, burst, after:setTimeoutS, douse:p => { F.douse(p,1.8); for (const f of S.flames || []) if (f.p.distanceTo(p) < 2.6) f.life = Math.min(f.life,f.t+.25); }},8.2,-45);
  S.cactus = cut('cactus',3.6,5.6,0,-38,{mass:2.2,back:8}); S.flowers = group(); for (const [x,y] of [[-1.05,2.7],[1.15,2.8],[-.3,3.2],[.62,2.1],[-.7,1.9],[.1,2.35]]) { const f = group(ball(.1,'#ffd23f')); for (let i=0;i<5;i++) f.add(at(ball(.1,'#ff5d8f'),Math.cos(i*1.257)*.15,Math.sin(i*1.257)*.15,0)); f.position.set(x*.85,y,.1); S.flowers.add(f); } S.flowers.scale.setScalar(.001); S.flowers.visible = false; S.cactus.mesh.add(S.flowers);
  // 7. sign, barrel, crate, banker
  S.sign = cut('sign',1.75,-4.9,5.6,-25.6,{kind:'hang',mass:3}); S.ropes = [-1.7,1.7].map(x => { const a = v3(-4.9+x,6.7,-25.6), b = v3(-4.9+x,5.5,-25.6), m = rod(a,b,.05,'#f4ead2'); stage.add(m); const r = {a,b,m,cut:() => cutRope(r,x)}; ropes.push(r); return r; });
  S.barrel = cut('barrel',1.7,-3.4,.85,-25.6,{kind:'fixed',anchor:'mid',mass:4,plain:1,hit:p => { if (!p.toy.water) roll(false); }});
  S.tnt = cut('tnt',1.7,5.4,0,-25.6,{mass:9,hit:p => { if (!p.toy.water) setTimeoutS(.12,() => boom(false)); }});
  const bank = cuts.find(c => c.name === 'bank'), bp = v3(0,0,3.5).applyMatrix4(bank.mesh.matrixWorld);
  S.pig = cut('pig',3,bp.x,-3.4,bp.z,{mass:.65,ry:-.4,back:2.5,fell:() => { find('pig'); quip(['There is a fee for that.','I will be passing this cost on to you.']); S.pigT = Math.min(S.pigT,1.5); }}); S.pig.on = false; S.pigT = 0;
  // 8. far things
  S.train = cut('train',7.5,-60,0,-122,{kind:'fixed',mass:99,plain:1,hit:(p,x,y) => { if (p.toy.water) return; find('train'); if (!S.steam) { sound('toot'); focus(() => S.train.pos.clone().add(v3(0,5,0)),2.6,v3(4,1.5,16)); } S.steam = 4; S.vent = v3(x,y,.2); }});
  S.church = cut('church',27,0,0,-155,{kind:'fixed',mass:99,plain:1});
  S.bell = cut('bell',3.8,0,19,-154.1,{kind:'hang',mass:1.4,plain:1,limit:.1,hit:p => { if (p.toy.water) return; sound('gong'); find('bell'); S.bell.sx = .45; S.bell.t = 0; }});
  S.sun = cut('sun',19,16,56,-176,{kind:'hang',mass:2,plain:1,hit:p => { if (!p.toy.water) sunset(); }}); S.sunRope = rod(v3(16,56,-176),v3(16,110,-176),.18,'#f4ead2'); stage.add(S.sunRope);
  S.clouds = [[-24,31,-100,8],[21,30,-80,6],[-14,46,-140,10]].map(([x,y,z,h]) => { const c = cut('cloud',h,x,y,z,{kind:'hang',mass:3,plain:1,hit:p => { if (p.toy.water) return; if (!c.cry) quip(['It was already having a day.']); c.cry = 5; find('rain'); }}); stage.add(rod(v3(x,y-.5,z),v3(x,90,z),.05,'#f4ead2')); c.cry = 0; return c; });
  S.weed = cut('weed',1.7,-30,.85,-14,{kind:'fixed',anchor:'mid',mass:1,plain:1,hit:p => { if (p.toy.water || S.weedGone) return; S.weedGone = 1; for (let i=0;i<5;i++) puff(S.weed.pos.clone(),v3(rnd(-2,2),rnd(1,3),rnd(-1,1)),.5); sound('pop'); S.weed.on = false; }});
  S.pow = cut('boom',7,0,3.6,-24.8,{kind:'fixed',anchor:'mid',plain:1,mass:99}); S.pow.on = false; S.powT = 9;
  makeKeg();
  dress({W, S, cut, lamp, shove, mend, stage, tex, v3, rnd, houses, cutGeo, drops, sound, mat, find, turnip:(p,n) => { for (let i=0;i<n;i++) turnip(p.clone().add(v3(0,.3,0)),v3(rnd(-3,3),rnd(4,8),rnd(-1,4))); }});
};
const shadow = m => (m.castShadow = m.receiveShadow = true, m);
function rod(a, b, r, c) { const m = cyl(r,a.distanceTo(b),c); m.position.copy(a).lerp(b,.5); m.quaternion.setFromUnitVectors(v3(0,1,0),b.clone().sub(a).normalize()); return m; }
let calm = shared.reducedMotion(), quipT = 0; function quip(list) { if (S.t < quipT && quipT-S.t < 9) return; quipT = S.t+4; say('"'+list[Math.floor(Math.random()*list.length)]+'"',2.6); }

// ---------------------------------------------------------------- pooled bits: water, smoke, money
function pool(geo, m, n) { const i = new T.InstancedMesh(geo,m,n); i.frustumCulled = false; i.count = 0; scene.add(i); return {i, n:0, max:n, p:[], add(o) { if (this.n >= n) { this.p.shift(); this.n--; } this.p.length = this.n; this.p.push(o); this.n++; }}; }
const drops = pool(new T.SphereGeometry(.09,6,5), new T.MeshLambertMaterial({color:'#4fc3e3'}), 420);
const foam = pool(new T.SphereGeometry(.17,12,9), inked({color:'#fff3da',emissive:'#5a4a38'}), 420), cola = pool(new T.SphereGeometry(.1,8,6), inked({color:'#8a3431'}), 260), damp = pool(new T.CircleGeometry(1,11), new T.MeshBasicMaterial({color:'#4a3328',transparent:true,opacity:.3,depthWrite:false}), 70), splats = pool(new T.CircleGeometry(1,13), new T.MeshBasicMaterial({color:'#7a3a30',transparent:true,opacity:.75,depthWrite:false}), 140);
const pg = cutGeo('puff',1,'mid').face, bg = cutGeo('bill',.42,'mid').face;
const puffs = pool(pg, new T.MeshLambertMaterial({map:tex.puff, side:T.DoubleSide}), 90), bills = pool(bg, new T.MeshLambertMaterial({map:tex.bill, side:T.DoubleSide}), 80);
const scrapGeo = new T.CircleGeometry(.2,5), scraps = pool(scrapGeo, new T.MeshLambertMaterial({map:tex._card, side:T.DoubleSide}), 60), tapes = pool(new T.PlaneGeometry(.62,.13), new T.MeshLambertMaterial({color:'#b9bec4', side:T.DoubleSide}), 12);
const puff = (pos,vel,s = 1,life = 1.5) => puffs.add({pos,vel,s,life,t:0,r:rnd(-.6,.6)});
const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), SC = v3(1,1,1);
function movePool(k, dt, f) { k.p.length = k.n; k.p = k.p.filter(o => (o.t += dt) < o.life && f(o,dt)); k.n = k.p.length; k.p.forEach((o,i) => { E.set(o.rx||0,o.ry||0,o.r||0); M4.compose(o.pos,Q.setFromEuler(E),SC.setScalar(Math.max(.01,o.sc ?? o.s ?? 1))); k.i.setMatrixAt(i,M4); }); k.i.count = k.n; k.i.instanceMatrix.needsUpdate = true; }
function moveBitsAll(dt) {
  const wetten = o => { for (const c of cuts) if (c.on && c.kind !== 'fixed' && Math.abs(o.pos.z-c.pos.z) < .5 && Math.abs(o.pos.x-c.pos.x) < c.g.w*.5 && o.pos.y < c.pos.y+c.g.y0+c.g.h && o.pos.y > c.pos.y+c.g.y0) { c.wet = Math.min(.95,c.wet+.05); c.front.userData.u.uWet.value = c.wet; return true; } return false; };
  movePool(foam,dt,o => { o.vel.y -= 13*dt; o.vel.multiplyScalar(Math.exp(-dt*.5)); o.pos.addScaledVector(o.vel,dt); const k = o.t/o.life; o.sc = o.s*(k < .12 ? .4+k*5 : k > .7 ? (1-k)/.3 : 1); if (o.pos.y < o.s*.1) { o.pos.y = o.s*.1; o.vel.multiplyScalar(.55); o.vel.y = 0; } return !(o.t > .15 && o.wet && wetten(o)); });
  movePool(cola,dt,o => { o.vel.y -= 14*dt; o.pos.addScaledVector(o.vel,dt); if (o.pos.y < .06) { if (o.k) splats.add({pos:v3(o.pos.x,.03+Math.random()*.012,o.pos.z),t:0,life:1e6,s:rnd(.18,.6),r:rnd(0,6)}); return false; } return !(o.t > .1 && wetten(o)); });
  movePool(damp,dt,o => { o.rx = -Math.PI/2; o.sc = o.s*Math.min(1,o.t*7)*Math.min(1,(o.life-o.t)*.5); return true; });
  movePool(splats,dt,o => { o.rx = -Math.PI/2; o.sc = o.s*Math.min(1,o.t*9)*Math.min(1,(o.life-o.t)*.8); return true; });
  for (let i=geysers.length-1;i>=0;i--) { const q = geysers[i]; q.t += dt; const k = q.t/q.life; if (k >= 1 || q.S !== S) { geysers.splice(i,1); continue; }
    const up = (9+9*q.p)*(1-k*.75)*(.85+.15*Math.sin(q.t*31)); q.n += dt*(70+150*q.p)*(1-k*.5); while (q.n > 1) { q.n--; const w = .6+1.2*k, big = Math.random() < .72; (big ? foam : cola).add({pos:q.pos.clone().add(v3(rnd(-.12,.12),.1,rnd(-.12,.12))),vel:v3(rnd(-w,w)*1.5,up*rnd(.72,1.08),rnd(-w,w)*1.5),t:0,life:rnd(1.1,1.9),s:rnd(.7,1.9),k:Math.random() < .5,wet:1}); }
    if ((q.f = (q.f||0)+dt) > .13) { q.f = 0; sound('fizz'); } }
  movePool(drops,dt,o => { o.vel.y -= 11*dt; o.pos.addScaledVector(o.vel,dt); const c = S.cactus; if (c && !c.down && Math.abs(o.pos.x-c.pos.x) < 1.4 && Math.abs(o.pos.z-c.pos.z) < 1.2 && o.pos.y < 3.4) { S.bloom += o.k||1; return false; } return o.pos.y > .05; });
  movePool(puffs,dt,o => { o.vel.multiplyScalar(Math.exp(-dt*1.6)); o.pos.addScaledVector(o.vel,dt); const k = o.t/o.life; o.sc = o.s*(k < .2 ? k*5 : 1-(k-.2)*.9); o.ry = Math.atan2(cam.position.x-o.pos.x,cam.position.z-o.pos.z); return true; });
  for (const k of [scraps,tapes]) movePool(k,dt,o => { o.vel.multiplyScalar(Math.exp(-dt*1.1)); o.vel.y = Math.max(-1.5,o.vel.y-7*dt); o.pos.addScaledVector(o.vel,dt); o.pos.x += Math.sin(o.t*3.2+o.k)*dt*1.1; if (o.pos.y < .05) { o.pos.y = .05; o.vel.set(0,0,0); o.rx = -1.55; } else { o.rx = o.t*2.6+o.k; o.r = Math.sin(o.t*2.3+o.k)*1.4; } o.sc = (o.s||1)*Math.min(1,(o.life-o.t)*1.5); return true; });
  movePool(bills,dt,o => { o.vel.y = Math.max(-2.2,o.vel.y-9*dt); o.pos.addScaledVector(o.vel,dt); o.pos.x += Math.sin(o.t*4+o.k)*dt*1.4; if (o.pos.y < .06) { o.pos.y = .06; o.vel.set(0,0,0); o.rx = -1.5; } else { o.rx = o.t*3+o.k; o.r = Math.sin(o.t*3+o.k); } return true; });
}

// ---------------------------------------------------------------- the powder keg
// Real fire and smoke first, then the cardboard "BOOM" somebody clearly made for it, which tears into shrapnel.
const shards = [];
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128,128); for (let i=0;i<128*128;i++) { const u = i%128/64-1, v = (i>>7)/64-1, a = Math.atan2(v,u), e = Math.hypot(u,v)*(1+.12*Math.sin(a*7)+.08*Math.sin(a*13+1)); d.data[i*4] = 22; d.data[i*4+1] = 15; d.data[i*4+2] = 13; d.data[i*4+3] = 235*Math.max(0,Math.min(1,(1-e)*1.8))*(.86+Math.random()*.14); } x.putImageData(d,0,0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const scorchGeo = new T.PlaneGeometry(1,1), scorchMat = new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false});
const fuseCurve = new T.CatmullRomCurve3([v3(0,0,0),v3(-.04,.26,.05),v3(.12,.47,.1),v3(.34,.46,.12),v3(.46,.64,.1)]), fuseGeo = new T.TubeGeometry(fuseCurve,24,.035,6), FUSE = 1.25;
// Realistic: fire and smoke, nothing covering it. Cardboard: painted puffs and a BOOM, much lighter to draw.
const real = () => save.fx !== 'card';
function scorch(x, z, size) { const m = new T.Mesh(scorchGeo,scorchMat); m.rotation.set(-Math.PI/2,0,rnd(0,6)); m.position.set(x,.026+(S.sN = ((S.sN||0)+1)%20)*.0006,z); m.renderOrder = 3; m.scale.setScalar(size); stage.add(m); (S.burns ||= []).push(m); if (S.burns.length > 20) S.burns.shift().removeFromParent(); }
function sear(p, far, size) { for (const k of cuts) { if (!k.on || k.ghost || k.pos.y > 6) continue; if (Math.max(0,Math.hypot(k.pos.x-p.x,k.pos.z-p.z)-k.g.w*.45) > far) continue; const q = p.clone().applyMatrix4(k.inv), z = Math.abs(q.z), u = k.front.userData.u.uChar.value, r = Math.min(size-z*.17,k.kind === 'fixed' ? 99 : k.g.h*.42); if (z < far*1.75 && r > u.z) u.set(q.x,q.y+.4,Math.max(k.g.h*.2,Math.min(1.2,k.g.h*.42),r)); }
  for (const q of W.loose) if (q.pos.distanceTo(p) < far*.9 && !q.sooty) { q.sooty = 1; q.color = q.color.clone().multiplyScalar(.3); } }
function puffsOut(p, n, v0, v1) { for (let i=0;i<n;i++) { const a = rnd(0,6.28), e = rnd(.1,1.3), v = rnd(v0,v1); puff(p.clone(),v3(Math.cos(a)*Math.cos(e)*v,Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v),rnd(1,2.6),rnd(1.2,2.6)); } }
function makeKeg() {
  const c = S.keg = cut('keg',2.05,-9.2,2.2,-21.4,{mass:7,back:9,ry:.22,plain:1,hit:p => { if (p.toy.water) { if (c.lit) { c.lit = 0; for (let i=0;i<6;i++) F.puff(fuseTip(),v3(rnd(-.4,.4),rnd(.6,1.4),0),.2,rnd(.8,1.4),{grow:.7,rise:.8,col:'#e8e4dc',thick:.6}); sound('fizz'); quip(['Responsible. Boring, but responsible.']); } return; } light(); }});
  const f = new T.Mesh(fuseGeo.clone(),mat('#e6cd9c')); f.castShadow = true; f.position.set(0,2.0,0); c.mesh.add(f); c.fuse = f; c.burnt = 0; c.lit = 0;
  S.bigboom = cut('bigboom',5.6,0,0,0,{kind:'fixed',anchor:'mid',plain:1,mass:99}); S.bigboom.on = false; S.bbT = -1; S.bigboom.ghost = 1;
}
const fuseTip = () => { const c = S.keg; return fuseCurve.getPoint(1-Math.min(1,c.burnt)).add(c.fuse.position).applyMatrix4(c.mesh.matrixWorld); };
function light(quick) { const c = S.keg; if (!c.on || c.boomed) return; if (quick) c.burnt = Math.max(c.burnt,quick); if (c.lit) return; c.lit = 1; sound('fuse'); focus(() => c.pos.clone().add(v3(.3,1.5,0)),7,v3(2.6,.8,6),true); }
function kaboom() {
  const c = S.keg, R = real(), p = c.pos.clone().add(v3(0,.9,0)), lite = sharp < .85 ? .55 : 1; c.on = false; c.lit = 0; c.boomed = 1; sound('kaboom',p); S.shake = 1; find('keg');
  for (const [x,z,s,t] of [[.4,.3,1,9],[-1.5,.9,.7,6],[1.7,-.5,.6,5]]) burnAt(v3(p.x+x,.35,p.z+z),t,s*1.3); if (R) F.explode(p,lite); else { puffsOut(p,34,5,15); for (const k of PARTY) burst(p,k,5,null,1); }
  // everything close is thrown and scorched. The far-reaching damage is left to the shrapnel.
  const mid = v3(0,0,0); for (const k of cuts) { if (!k.on || k === c || k.ghost || k.kind === 'fixed') continue; mid.copy(k.pos); mid.y += k.g.y0+k.g.h*.5; const l = Math.max(0,Math.hypot(k.pos.x-p.x,k.pos.z-p.z)-k.g.w*.45); if (l < 6) shove(k,mid.clone().sub(p).setY(0).normalize(),3.4*(1.2-l/6)); }
  W.blast(p,3.3,3.1,{toy:{push:3.2,blast:1},pos:p}); scorch(p.x,p.z,8.5); sear(p,5.5,4.4);
  for (let i=0;i<Math.round(26*lite);i++) { const a = rnd(0,6.28); scraps.add({pos:p.clone(),vel:v3(Math.cos(a)*rnd(1,7),rnd(6,15),Math.sin(a)*rnd(1,7)),t:0,life:1e6,k:rnd(0,6),s:rnd(.5,1.5)}); }
  for (let i=0;i<5;i++) tapes.add({pos:p.clone(),vel:v3(rnd(-4,4),rnd(8,14),rnd(-2,5)),t:0,life:1e6,k:rnd(0,6),s:rnd(.8,1.3)});
  // realistic: the keg itself is the shrapnel. Cardboard: a BOOM pops up, then tears into it.
  if (R) tear(c,'keg',2.05,1.5); else setTimeoutS(.1, () => { const b = S.bigboom, to = v3(HOME.x-p.x,0,HOME.z-p.z).normalize(); b.on = true; b.pos.copy(p).addScaledVector(to,6); b.pos.y = 4.4; b.front.emissive.set('#ffffff'); b.front.emissiveMap = tex.bigboom; b.front.emissiveIntensity = .4; b.home.copy(b.pos); b.rot.set(0,Math.atan2(to.x,to.z),-.04); S.bbT = 0; sound('boing',b.pos); });
  focus(() => p.clone().add(v3(0,1.8,0)),5.2,v3(4.6,1.1,12.5),true);
  setTimeoutS(3.4, () => quip(['That is exactly how it looked in my head.','Nobody tell my mom about the tape.','Worth the whole roll of tape.']));
}
// ---- fires. Realistic: burning oil. Cardboard: paper flames on sticks, more or less.
const flameMat = new T.MeshLambertMaterial({map:tex.flame,emissive:'#ffffff',emissiveMap:tex.flame,emissiveIntensity:.45,side:T.DoubleSide});
function burnAt(p, secs, size) {
  if (real()) { F.burn(p,secs,size); return; } const g = cutGeo('flame',1,'base');
  for (const [x,k] of [[0,1],[-.42,.62],[.4,.7]]) { const m = new T.Mesh(g.face,flameMat); m.position.copy(p).add(v3(x*size,-.25,Math.abs(x)*.3)); stage.add(m); (S.flames ||= []).push({m,k:k*size*1.15,t:0,life:secs,p:p.clone(),ph:rnd(0,6),wet:0}); }
}
function moveFlames(dt) { const f = S.flames; if (!f) return; for (let i=f.length-1;i>=0;i--) { const q = f[i]; q.t += dt; const s = q.k*Math.min(1,q.t*6)*Math.min(1,Math.max(0,q.life-q.t)*3); if (q.t >= q.life) { q.m.removeFromParent(); f.splice(i,1); continue; } q.m.scale.set(s*(1+.1*Math.sin(q.t*13+q.ph)),s*(1+.22*Math.sin(q.t*17+q.ph*2)),1); q.m.rotation.set(0,Math.atan2(HOME.x-q.p.x,HOME.z-q.p.z),.14*Math.sin(q.t*9+q.ph)); } }
function douse(p) { let n = F.douse(p,1.3); for (const f of S.flames || []) if (f.life-f.t > .3 && f.p.distanceTo(p) < 1.9 && ++f.wet > 5) { f.life = f.t+.25; n++; } if (n) { sound('fizz'); find('drill'); } }
// ---- oil lamps: they burst, the oil lands, and whatever it lands on burns for a while
const haloMat = new T.SpriteMaterial({map:(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32,32,2,32,32,32); g.addColorStop(0,'rgba(255,190,70,1)'); g.addColorStop(.35,'rgba(255,150,40,.38)'); g.addColorStop(1,'rgba(255,120,20,0)'); x.fillStyle = g; x.fillRect(0,0,64,64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })(),transparent:true,depthWrite:false,fog:false});
function lamp(name, h, x, y, z, o) {
  const l = cut(name,h,x,y,z,{kind:'hang',pops:1,mass:.5,plain:1,...o,hit:p => { if (!p.toy.water) smash(l); }}); l.lamp = 1; const s = new T.Sprite(haloMat); s.scale.setScalar(h*2.3); s.position.set(0,l.g.y0+h*.42,.12); s.raycast = () => {}; l.mesh.add(s); l.halo = s; l.front.emissive.set('#ffffff'); l.front.emissiveMap = tex[name]; (S.lamps ||= []).push(l); return l;
}
function smash(l) {
  if (!l.on) return; l.on = false; const g = l.g, p = v3(0,g.y0+g.h*.45,0).applyMatrix4(l.mesh.matrixWorld), k = g.h; sound('glass',p); S.shake = Math.max(S.shake,.22);
  if (real()) F.explode(p,sharp < .85 ? .22 : .36,.34*k+.05); else { puffsOut(p,7,2,5); burst(p,PARTY[0],5,null,1); } burst(p,PARTY[1],9,null,1); burst(p,CARD,4,null,1);
  sear(p,1.7,1.5); (S.oil ||= []).push({p:p.clone(),v:.5,n:0});
}
const FLOOR = p => { let y = 0; for (const b of W.list) if (b.up && b.kind === 'planks' && b.sz.y < .6 && b.pos.y < 1) { A2.copy(p).sub(b.pos).applyQuaternion(b.iq); if (Math.abs(A2.x) < b.sz.x/2 && Math.abs(A2.z) < b.sz.z/2) y = Math.max(y,b.pos.y+b.sz.y/2); } return y; };
function moveLamps(dt) {
  haloMat.opacity = .5+.5*S.dark+.05*Math.sin(S.t*11)*Math.sin(S.t*7);
  for (const l of S.lamps || []) { if (!l.on) continue; l.front.emissiveIntensity = .12+.75*S.dark+.05*Math.sin(S.t*9+l.home.x); if (l.kind === 'free' && l.pos.y < l.g.h*.55) smash(l); }
  const o = S.oil; if (o) for (let i=o.length-1;i>=0;i--) { const q = o[i]; q.v += 13*dt; q.p.y -= q.v*dt; q.n += dt*40; q.y ??= FLOOR(q.p); while (q.n > 1) { q.n--; if (real()) F.puff(q.p,v3(rnd(-.3,.3),0,rnd(-.3,.3)),.3,.45,{heat:1,cool:.4,grow:.3,rise:.6,col:'#4a4038'}); }
    if (q.p.y > q.y+.1) continue; o.splice(i,1); const at = v3(q.p.x,q.y+.25,q.p.z), secs = rnd(7,9); burnAt(at,secs,1.5); burnAt(at.clone().add(v3(rnd(.5,.8),0,rnd(-.3,.3))),secs-2,1); burnAt(at.clone().add(v3(-rnd(.5,.8),0,rnd(-.3,.3))),secs-1.5,1.1); sound('whoosh',at); if (q.y < .05) scorch(at.x,at.z,2.8);
    // wood that has been on fire for a while gives up, unless somebody puts it out
    const lit = () => real() ? F.burning(at,.6) : (S.flames||[]).some(f => f.p.distanceTo(at) < .6 && f.life-f.t > .3); setTimeoutS(3.6, () => { if (!lit()) return; W.blast(at.clone().setY(at.y+.5),1.75,3.2,{toy:{}}); sear(at,2,1.6); for (const c of cuts) if (c.on && c.kind === 'stand' && !c.down && c !== S.keg && Math.hypot(c.pos.x-at.x,c.pos.z-at.z) < 1.4) shove(c,v3(0,0,-1),2); });
    if (S.keg?.on && S.keg.pos.distanceTo(at) < 3.2) light(); }
}
// tear the BOOM into wedges, each with its own piece of the painting
function shardGeos(name, h) {
  const g = cutGeo(name,h,'mid'), P = SHAPES[name].polys.filter(q => !q.hole).sort((a,b) => b.p.length-a.p.length)[0].p.map(([a,b]) => [(a-.5)*g.w,(b-.5)*g.h]), out = [], n = P.length, N = 13;
  for (let i=0;i<N;i++) { const a = Math.round(i*n/N), b = Math.round((i+1)*n/N), pts = [[0,0]]; for (let k=a;k<=b;k++) pts.push(P[k%n]); let cx = 0, cy = 0; pts.forEach(q => { cx += q[0]/pts.length; cy += q[1]/pts.length; });
    const s = new T.Shape(pts.map(q => new T.Vector2(q[0]-cx,q[1]-cy))), f = new T.ShapeGeometry(s), uv = f.attributes.uv, po = f.attributes.position; for (let k=0;k<uv.count;k++) uv.setXY(k,(po.getX(k)+cx)/g.w+.5,(po.getY(k)+cy)/g.h+.5); out.push({f,c:v3(cx,cy,0)}); }
  return out;
}
const kits = {}, shardMats = {}, shardBack = new T.MeshLambertMaterial({map:tex._card, side:T.BackSide});
function tear(b, name, h, fast = 1) {
  b.on = false; sound('crack',b.pos); const kit = kits[name] ||= shardGeos(name,h), shardMat = shardMats[name] ||= new T.MeshLambertMaterial({map:tex[name]}), mid = b.pos.clone(); if (name !== 'bigboom') mid.y += h*.5; b.mesh.updateMatrixWorld();
  // most pieces fly anywhere. A few are thrown at something nearby, because luck is not very funny.
  const goals = [S.outlaw,S.horse,...(S.fence||[]).filter(c => c.kind !== 'free').sort(() => Math.random()-.5).slice(0,3),...(S.goals||[])].filter(c => c && c.on && !c.down && c !== b);
  kit.forEach((k,i) => { const a = new T.Mesh(k.f,shardMat), bk = new T.Mesh(k.f,shardBack); a.castShadow = true; bk.position.z = -.05; const m = group(a,bk); m.position.copy(k.c).applyQuaternion(b.mesh.quaternion).add(mid); m.quaternion.copy(b.mesh.quaternion); stage.add(m);
    const v = m.position.clone().sub(mid).normalize().multiplyScalar(rnd(9,15)*fast); v.y = Math.abs(v.y)*.45+rnd(.5,3.5); v.addScaledVector(v3(Math.sin(b.rot.y),0,Math.cos(b.rot.y)),i%3 ? rnd(-9,-2) : rnd(3,7)); const goal = goals[i]; if (goal) { const e = goal.pos.clone(); e.y += goal.g.y0+goal.g.h*.55; e.sub(m.position); const T0 = Math.max(.45,e.length()/19); v.set(e.x/T0,e.y/T0+6*T0,e.z/T0).multiplyScalar(1+.125*T0); if (goal.walk !== undefined) { const w = goal.walk; v.x += (Math.sin((w+T0)*.36)-Math.sin(w*.36))*5/T0; } } shards.push({m,v,w:v3(rnd(-7,7),rnd(-7,7),rnd(-9,9)),t:0,S,skip:new Set([b]),hits:0,smoke:name === 'keg'}); });
}
function moveKeg(dt) {
  const c = S.keg; if (c) {
  c.fuse.visible = c.burnt < .98;
  if (c.on && !c.boomed) { if (c.perch && !c.perch()) { c.vy = (c.vy||0)-13*dt; c.pos.y = Math.max(0,c.pos.y+c.vy*dt); light(.55); } else c.vy = 0; }
  if (c.lit && c.on) { const was = c.burnt; c.burnt += dt/FUSE; const tip = fuseTip(); c.fuse.geometry.setDrawRange(0,Math.max(0,Math.floor((1-c.burnt)*24))*36); F.flash(tip,.13);
    c.n = (c.n||0)+dt*85; while (c.n > 1) { c.n--; F.spark(tip,v3(rnd(-2.6,2.6),rnd(-.6,3.6),rnd(-2,2.6)),rnd(.16,.5),rnd(.016,.034)); } if (Math.random() < dt*16) F.puff(tip,v3(rnd(-.2,.2),rnd(.5,1),0),.1,rnd(.7,1.2),{heat:.5,cool:.12,grow:.5,rise:.9,col:'#cfc8be',thick:.5});
    if (Math.floor(was*6) !== Math.floor(c.burnt*6)) sound('fuse'); if (c.burnt >= 1) kaboom(); }
  if (S.bbT >= 0) { S.bbT += dt; const t = S.bbT, b = S.bigboom; b.mesh.scale.setScalar(t < .13 ? Math.max(.02,t/.13*1.2) : t < .24 ? 1.2-(t-.13)*1.8 : 1); b.pos.x = b.home.x+(t > .85 ? Math.sin(t*90)*.06 : 0); if (t > 1.15) { S.bbT = -1; tear(b,'bigboom',5.6); } }
  }

  for (let i=shards.length-1;i>=0;i--) { const q = shards[i]; q.t += dt; if (q.S !== S || q.rest) { shards.splice(i,1); continue; } if (q.rest) continue;
    A2.copy(q.m.position); if (q.smoke && q.t < .9 && i%2 && Math.random() < dt*15) F.puff(A2,v3(0,.4,0),.16,rnd(.6,1.1),{heat:Math.max(0,.9-q.t*1.6),cool:.25,grow:.45,rise:.5,col:'#8d7f72',thick:.6}); q.v.y -= 12*G*dt; q.v.multiplyScalar(Math.exp(-.25*dt)); q.m.position.addScaledVector(q.v,dt); q.m.rotation.x += q.w.x*dt; q.m.rotation.y += q.w.y*dt; q.m.rotation.z += q.w.z*dt;
    const h = q.hits < 3 && trace(A2,q.m.position,q.skip); if (h && !h.ground) { const d = q.v.clone().normalize(); q.hits++;
      if (h.c) { q.skip.add(h.c); punch(h.c,h.x,h.y,h.c.g.h < 1.3 ? .1 : .24,1); if (h.c.kind !== 'fixed') shove(h.c,d,h.c.g.h < 1.5 ? 1.6 : 5,h.x,h.y-h.c.g.y0); if (h.c === S.tnt || h.c === S.barrel || h.c.lamp || h.c.name === 'vulture') h.c.hit?.({toy:{}},h.x,h.y,d); sound('punch'); burst(h.p,CARD,5,d); q.v.multiplyScalar(.6); }
      else if (h.b) { q.skip.add(h.b); W.hurt(h.b,h.p,d,1.5,{toy:{}}); q.v.multiplyScalar(.6); } else { q.m.position.copy(A2); q.v.reflect(h.n).multiplyScalar(.35); } }
    if (q.m.position.y < .09) { q.m.position.y = .05+Math.random()*.04; q.rest = 1; q.m.rotation.set(q.hits%2 || i%2 ? Math.PI/2 : -Math.PI/2,0,q.m.rotation.z); sound('flop'); } }
  F.step(dt,1-.6*S.dark);
}
const A2 = v3(0,0,0);

// ---------------------------------------------------------------- chain reactions
const later = [];
const setTimeoutS = (s, f) => later.push({t:S.t+s, f});
function leak(l) { S.leaks.push({l,t:14}); if (S.leaks.length > 6) S.leaks.shift(); if (S.leaks.length >= 3) find('leak'); sound('splash'); focus(() => S.cactus.pos.clone().add(v3(0,2.4,0)),2.6,v3(-3.5,1.5,9)); }
function cutRope(r, x) {
  if (S.swing) return; S.swing = {x:Math.sign(x), a:0, v:0}; r.m.visible = false; r.gone = 1; sound('snap'); setTimeoutS(.62, () => roll(true)); focus(() => S.barrel.pos, 7, v3(1.5,1.6,8));
}
function roll(viaRope) { if (S.roll || !S.barrel.on) return; S.roll = {v:viaRope ? 6 : 5, rope:viaRope}; sound('knock'); }
function boom(viaRope) {
  if (!S.tnt.on) return; const p = S.tnt.pos.clone(); S.tnt.on = false; S.barrel.on = false; S.boomT = S.t; S.powT = 0; S.pow.on = true; S.pow.pos.set(p.x-.5,4,p.z+1); S.shake = 1; sound('boom'); find('boom'); if (viaRope) find('chain');
  const R = real(), at0 = p.clone().add(v3(0,1,0)); if (R) { S.pow.on = false; F.explode(at0,sharp < .85 ? .55 : 1); sound('kaboom',at0); tear(S.tnt,'tnt',1.7,1.3); } else puffsOut(at0,34,5,15); burnAt(v3(p.x+.5,.35,p.z+.4),8,1.2); burnAt(v3(p.x-1.2,.35,p.z-.3),6,.8); scorch(p.x,p.z,9);
  for (let i=0;i<14;i++) turnip(p.clone().add(v3(0,1,0)),v3(rnd(-9,9),rnd(7,17),rnd(-5,11))); W.blast(p.clone().add(v3(0,1,0)),9.5,3.4);
  sear(at0,5.5,4.2);
  for (const c of cuts) { if (c.kind === 'fixed' || !c.on || c === S.tnt) continue; const d = c.pos.clone().sub(p), l = d.length(); if (l > 17) continue; d.y = 0; d.normalize(); shove(c,d,(18-l)*.62); if (c.kind === 'stand') c.av += Math.sign(c.av||-1)*2; }
  setTimeoutS(.3, () => light(.6)); const bank = cuts.find(c => c.name === 'bank'); setTimeoutS(.5, () => { S.money = 2.4; S.pigT = 9; S.pig.on = true; S.pig.down = S.pig.up = 0; S.pig.ang = S.pig.av = 0; mend(S.pig); sound('find'); });
  focus(() => p.clone().add(v3(0,2.4,0)), 1.7, v3(-5,1.6,13), true); setTimeoutS(.9, () => focus(() => bank.pos.clone().add(v3(0,4.6,2)), 3, v3(-10,.6,8)));

}
let turnipM; const turnips = [];
function turnip(p, v) { turnipM ||= ['#f7ecdc','#a45fb8','#7fb23a'].map(solid); const o = (r,m) => new T.Mesh(new T.SphereGeometry(r,16,12),turnipM[m]), leaf = s => { const l = o(.1,2); l.scale.set(.45,1.9,.25); l.rotation.z = s; return at(l,-s*.16,.42,0); }, t = group(o(.26,0), at(o(.215,1),0,.1,0), leaf(-.5), leaf(0), leaf(.5)); t.position.copy(p); stage.add(shadow(t)); turnips.push({m:t,S,v,s:rnd(-9,9),t:0}); }
function sunset() { if (S.night) return; S.night = 1; S.sunV = 0; S.sunRope.visible = false; sound('snap'); find('sun'); quip(['Finally. I hate mornings.']); focus(() => S.sun.pos.clone().add(v3(0,-9,0)),2.8,v3(-6,3,46)); }
PLACES.west.step = dt => {
  // things that walk, peek, roll and float
  for (const [c,span,sp,ph] of [[S.outlaw,5,.36,3],[S.small,4.4,.42,0]]) { if (!c.down) c.walk = (c.walk ?? ph)+dt; c.pos.x = Math.sin(c.walk*sp)*span; c.pos.y = Math.abs(Math.sin(c.walk*4.2))*.12; if (!c.down) c.ax += Math.sin(c.walk*4.2)*.1; }
  for (const c of cuts) if (c.peek) { if (!c.down) { c.peek.t += dt; const k = (c.peek.t%8)/8, s = T.MathUtils.smoothstep(k,.05,.12)*(1-T.MathUtils.smoothstep(k,.7,.76)); c.pos.y = c.peek.lo+(c.peek.hi-c.peek.lo)*s; c.on = s > .02; } else if (c.t > 1.2) c.pos.y = Math.max(c.peek.lo-1,c.pos.y-dt*3); }
  if (S.fence.every(c => c.kind === 'free')) find('fence');
  if (S.swing && S.sign.kind === 'hang') { const w = S.swing; w.v += (-Math.sin(w.a-1.35)*9-w.v*.8)*dt; w.a += w.v*dt; const X = 1.7*w.x, c = S.sign, a = w.a*-w.x*-1; c.lean = a; const ox = -X, px = c.home.x-X; c.pos.set(px+(-ox)*Math.cos(a),c.home.y+(-ox)*Math.sin(a),c.home.z); }
  if (S.roll && S.barrel.on) { const b = S.barrel; b.pos.x += S.roll.v*dt; b.rot.z -= S.roll.v*dt/.8; b.pos.y = .85+Math.abs(Math.sin(b.pos.x*1.4))*.08; if (b.pos.x > S.tnt.pos.x-1.7) boom(S.roll.rope); }
  S.tower.step(dt); S.powT += dt; if (S.pow.on) { const t = S.powT, s = t < .16 ? t/.16*1.25 : t < .3 ? 1.25-(t-.16)*1.8 : 1; S.pow.mesh.scale.setScalar(Math.max(.01,s*(t > 1.9 ? 1-(t-1.9)*4 : 1))); if (t > 2.12) S.pow.on = false; }
  if (S.money > 0) { S.money -= dt; const b = cuts.find(c => c.name === 'bank').pos; if (Math.random() < dt*26) bills.add({pos:v3(b.x+rnd(-3,1),rnd(1,3),b.z+rnd(1,3)),vel:v3(rnd(-5,0),rnd(8,14),rnd(0,5)),t:0,life:1e6,k:rnd(0,6),s:1}); }
  if (S.pigT > 0) { S.pigT -= dt; const k = Math.min(1,S.pigT/.4), up = Math.min(1,(9-S.pigT)/.5); S.pig.pos.y = -3.2*(1-Math.min(k,up)); if (S.pigT <= 0) S.pig.on = false; }
  for (let i=S.leaks.length-1;i>=0;i--) { const l = S.leaks[i]; l.t -= dt; if (l.t <= 0) { S.leaks.splice(i,1); continue; } l.a = (l.a||0)+dt*24; while (l.a > 1) { l.a--; if (S.tower.down) { l.t = 0; break; } const w = S.tower.out(l.l), t = Math.sqrt(2*Math.max(.5,w.y-1.6)/11); drops.add({pos:w,vel:v3((S.cactus.pos.x-w.x)/t*.9+rnd(-.35,.35),rnd(-.2,.5),(S.cactus.pos.z-w.z)/t*.95+rnd(-.3,.3)),t:0,life:3}); } }
  if (S.bloom > 40 && !S.flowers.visible) { S.flowers.visible = true; S.flowT = 0; find('bloom'); sound('find'); quip(['We are not going to talk about this.']); }
  if (S.flowers.visible) { S.flowT = Math.min(1,S.flowT+dt*1.4); S.flowers.scale.setScalar(S.flowT*(1.5-S.flowT*.5)); }
  const tr = S.train; tr.pos.x += dt*(S.steam > 0 ? 3.5 : 7); if (tr.pos.x > 62) tr.pos.x = -62; tr.pos.y = Math.abs(Math.sin(S.t*7))*.08; S.chug = (S.chug||0)+dt; if (S.chug > .45) { S.chug = 0; puff(tr.pos.clone().add(v3(-3.4,8,0)),v3(-2,3.4,0),2.1,2.2); }
  if (S.steam > 0) { S.steam = Math.max(0,S.steam-dt); if (Math.random() < dt*22) puff(S.vent.clone().add(tr.pos),v3(rnd(-1,1),rnd(3,6),rnd(9,14)),rnd(1.2,2.4),1.4); }
  if (!S.weedGone) { const w = S.weed; w.pos.x += dt*4.6; w.rot.z -= dt*3.4; w.pos.y = .85+Math.abs(Math.sin(w.pos.x*.8))*.7; if (w.pos.x > 34) S.weedGone = 1; } else if ((S.weedW = (S.weedW||0)+dt) > 7) { S.weedW = S.weedGone = 0; S.weed.on = true; S.weed.pos.x = -26; mend(S.weed); }
  if (S.night) { S.sunV += dt*14; S.sun.pos.y = Math.max(14,S.sun.pos.y-S.sunV*dt); } else S.sun.pos.y += (56-S.sun.pos.y)*Math.min(1,dt*1.5);
  S.dark += (S.night-S.dark)*Math.min(1,dt*1.2); const d = S.dark; hemi.intensity = 2.1-1.35*d; sun.intensity = 1.7-1.35*d; sun.color.set('#fff3da').lerp(new T.Color('#ff9a5c'),d); S.sky.material.color.set('#ffffff').lerp(new T.Color('#5a4a86'),d); scene.fog.color.set('#e8d2ac').lerp(new T.Color('#6a4f7a'),d);
};
function moveJunk(dt) {
  for (let i=turnips.length-1;i>=0;i--) { const q = turnips[i]; q.t += dt; q.v.y -= 13*G*dt; q.m.position.addScaledVector(q.v,dt); q.m.rotation.x += q.s*dt; if (q.m.position.y < .25) { q.m.position.y = .25; q.v.y *= -.5; q.v.x *= .7; q.v.z *= .7; q.s *= .6; } if (q.t > 6 || q.S !== S) turnips.splice(i,1); }
}
function chains(dt) {
  S.t += dt; for (let i=later.length-1;i>=0;i--) if (S.t >= later[i].t) later.splice(i,1)[0].f();
  W.step(dt); for (const c of cuts) { if (c.perch && c !== S.keg && c.kind !== 'free' && !c.perch()) { if (!c.fellOff || c.o.pops) shove(c,v3(rnd(-.4,.4),0,.5),.25); c.fellOff?.(); } moveCut(c,dt); }
  P.step(dt); moveJunk(dt);
  for (const c of S.clouds || []) if (c.cry > 0) { c.cry -= dt; for (let i=0;i<2;i++) drops.add({pos:v3(c.pos.x+rnd(-.4,.4)*c.g.w,c.pos.y-c.g.h*.8,c.pos.z+rnd(-1,1)),vel:v3(0,-6,0),t:0,life:4}); }
  moveKeg(dt); moveFlames(dt); moveLamps(dt); for (const c of cuts) pose(c);
  if (!S.told && S.t > (S.countT||0)) { S.countT = S.t+2; const all = cuts.filter(c => c.kind !== 'fixed' && c.kind !== 'hang' && c !== S.pig && !c.ghost), gone = all.filter(c => c.down || c.kind === 'free' || c.boomed || !c.on && !c.peek); if (gone.length > all.length*.75) { S.told = 1; say(viaTouch ? 'You broke nearly everything. Menu, then Reset, for fresh cardboard.' : 'You broke nearly everything. Press R twice for fresh cardboard.',6); } }
}

// ---------------------------------------------------------------- shots
let shots = [], bits = [], cur = 0, slow = false, cine = null, lastShot = null, kick = 0;
const up3 = v3(0,1,0), tmp = v3(0,0,0), A1 = v3(0,0,0), B1 = v3(0,0,0);
// ammo: painted wraps on solid shapes, inked along the edge like the town. flat = no edge ink, for boxes and discs whose paint already has it
const print = (n,c = '#ffffff',edge) => inked({map:tex[n],color:c,emissive:c,emissiveMap:tex[n],emissiveIntensity:.22},undefined,edge), solid = c => inked({color:c,emissive:c,emissiveIntensity:.18}), flat = (t,c = '#ffffff') => new T.MeshLambertMaterial({map:t,color:c,emissive:c,emissiveMap:t,emissiveIntensity:.22});
const discMat = flat(tex.a_disc), swirlMat = print('a_jaw'), diceTex = [], diceMats = [1,6,3,4,2,5].map(n => { const t = tex.a_dice.clone(); t.repeat.set(.3,.45); t.offset.set((n-1)%3/3+.0167,n > 3 ? .025 : .525); diceTex.push(t); return flat(t); });
const orb = (r,m) => { const b = new T.Mesh(new T.SphereGeometry(r,24,16),m); b.rotation.z = .25; return b; };
// a tube along the way it flies: profile is [distance from the nose, radius]
const lathe = (pts,m) => { const L = pts[pts.length-1][0], q = new T.LatheGeometry(pts.slice().reverse().map(([d,r]) => new T.Vector2(r,L-d)),22), uv = q.attributes.uv, po = q.attributes.position; for (let i=0;i<uv.count;i++) uv.setY(i,po.getY(i)/L); q.translate(0,-L,0); q.rotateX(Math.PI/2); q.computeVertexNormals(); return new T.Mesh(q,m); };
const canvasTex = (w,h,f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'),w,h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshLambertMaterial({map:t}); };
const stripeMat = canvasTex(32,128,(x) => { for (let i=0;i<8;i++) { x.fillStyle = i%2 ? '#fffaf0' : '#3b7fc4'; x.fillRect(0,i*16,32,16); } });
const POPC = ['#d9423a','#ffd23f','#4f9a4a','#4fa3d8','#ff8b3d','#a45fd0'];
function trailMesh(color, len, r) { const g = new T.CylinderGeometry(r*.1,r,len,8,1,true); g.rotateX(-Math.PI/2); g.translate(0,0,-len/2); const p = g.attributes.position, c = new T.Color(color), a = []; for (let i=0;i<p.count;i++) a.push(c.r,c.g,c.b,Math.max(0,1+p.getZ(i)/len)*.55); g.setAttribute('color',new T.Float32BufferAttribute(a,4)); return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})); }
// every toy fires something with its own shape. +z is the way it flies.
const THIN = '.12,.2'; // long shots are filmed from behind, where the usual ink line would swallow the whole wrap
const AMMO = {
  t_pistol:() => orb(.105,print('a_ball')),
  t_six:i => orb(.15,print('a_pop',POPC[i%6])),
  t_belt:() => new T.Mesh(new T.BoxGeometry(.25,.25,.25),diceMats),
  t_sniper:() => { const m = print('a_slug',undefined,THIN); m.side = T.DoubleSide; return group(lathe([[0,.003],[.02,.022],[.08,.05],[.17,.076],[.28,.098],[.4,.112],[.46,.115],[.61,.115],[.617,.106],[.648,.106],[.655,.115],[.76,.115],[.86,.092],[.861,.001]],m)); },
  t_rifle:() => { const m = print('a_note',undefined,THIN); m.side = T.DoubleSide; return group(lathe([[0,.04],[.01,.078],[.6,.082],[.61,.04],[.611,.001]],m), at(cyl(.036,.02,'#2b2b38'),0,0,-.004)); },
  t_pop:() => { const g = group(orb(.3,print('a_party'))), gold = solid('#f2b01e'); for (const s of [-1,1]) { const l = new T.Mesh(new T.TorusGeometry(.11,.036,8,18),gold); l.rotation.z = s*.5; l.scale.set(1,.72,1); g.add(at(l,s*.12,.36,0)); const e = box(.05,.2,.02,gold); e.rotation.z = s*.7; g.add(at(e,s*.16,.24,.12)); } g.add(at(new T.Mesh(new T.SphereGeometry(.055,12,8),solid('#e8432e')),0,.32,0)); return g; },
  t_soda:() => { const b = new T.Mesh(new T.CylinderGeometry(.17,.17,.52,20,1,true),new T.MeshLambertMaterial({map:tex.g_soda_label})); const tin = solid('#c9ccd4'), c = (a,h,b2) => new T.Mesh(new T.CylinderGeometry(b2,a,h,20),tin), tab = box(.07,.012,.13,solid('#e8432e')); return group(b,at(c(.17,.05,.14),0,.285,0),at(c(.14,.05,.17),0,-.285,0),at(tab,0,.316,.01)); },
  t_disc:() => { const m = new T.Mesh(new T.CylinderGeometry(.36,.36,.04,32),[mat('#2b2b38'),discMat,discMat]); return group(m); },
  t_band:() => { const m = solid('#e8432e'), r = new T.Mesh(new T.TorusGeometry(.2,.042,10,30),m), k = box(.1,.1,.12,print('a_fletch')); r.rotation.x = Math.PI/2; r.scale.set(.55,1.9,1); return group(r,at(k,0,0,-.38)); },
  t_water:() => { const m = new T.Mesh(new T.SphereGeometry(.12,14,10),waterMat); m.scale.set(.8,.8,2.4); return group(m); },
  t_sling:() => orb(.24,swirlMat),
  t_bow:() => { const L = 1.35, b = new T.Mesh(new T.CylinderGeometry(.045,.045,L,12),print('a_shaft',undefined,THIN)), n = new T.Mesh(new T.CylinderGeometry(.06,.06,.12,12),solid('#f2b01e')), c = new T.Mesh(new T.CylinderGeometry(.2,.05,.16,20,1),solid('#1f8a86')), lip = new T.Mesh(new T.TorusGeometry(.19,.022,8,24),solid('#1f8a86')); for (const m of [b,n,c]) m.rotation.x = Math.PI/2; const g = group(at(b,0,0,-L/2-.1),at(n,0,0,-.17),at(c,0,0,-.05),at(lip,0,0,.03)); const s = new T.Shape([[0,0],[.17,-.06],[.19,-.36],[0,-.3]].map(q => new T.Vector2(...q))), fg = new T.ExtrudeGeometry(s,{depth:.018,bevelEnabled:false}), uv = fg.attributes.uv, po = fg.attributes.position; for (let i=0;i<uv.count;i++) uv.setXY(i,-po.getY(i)/.36,1-po.getX(i)/.19); const fm = [flat(tex.a_fletch),new T.MeshLambertMaterial({color:'#c79a62'})]; [0,2.1,4.2].forEach(r => { const f = new T.Mesh(fg,fm), h = group(f); f.rotation.x = Math.PI/2; f.position.set(.035,.009,0); h.rotation.z = r+1.57; g.add(at(h,0,0,-L+.3)); }); return g; },
};
const waterMat = solid('#4cc9ea'), protos = {};
function shotMesh(t, i = 0) {
  const key = t.art+(t.pellets ? i%6 : ''), p = protos[key] ||= (() => { const g = group(AMMO[t.art](i)); g.children[0].traverse(m => { if (m.isMesh) m.castShadow = true; }); if (t.trail) g.add(trailMesh(t.trail,t.art === 't_sniper' ? 7 : 2.6,t.art === 't_sniper' ? .13 : .11)); return g; })();
  return p.clone();
}
// a sniper bullet that meets something it can't go through flattens against it, hangs there a moment, then drops
const mashed = () => { const m = print('a_slug',undefined,THIN); m.side = T.DoubleSide; const k = lathe([[0,.002],[.004,.09],[.02,.17],[.055,.215],[.1,.225],[.125,.205],[.13,.15],[.15,.122],[.2,.116],[.255,.115],[.262,.106],[.29,.106],[.297,.115],[.36,.114],[.45,.092],[.451,.001]],m), a = k.geometry.attributes.position;
  for (let i=0;i<a.count;i++) { const f = clamp((a.getZ(i)+.15)/.09,0,1); if (!f) continue; const w = Math.atan2(a.getY(i),a.getX(i)), e = 1+f*(.13*Math.cos(w*5)+.05*Math.sin(w*3+1)); a.setXYZ(i,a.getX(i)*e,a.getY(i)*e,a.getZ(i)-f*.035*Math.cos(w*5)*Math.min(1,Math.hypot(a.getX(i),a.getY(i))*6)); } k.geometry.computeVertexNormals(); k.castShadow = true; return group(k); };
let mashedOne = null;
function mash(p, at, n) { mashedOne ||= mashed(); p.flat = {hold:cine ? .1 : .35, t:0, turn:0, n:n.clone()}; p.spent = 1; p.thru = p.left = 0; p.offset = null; p.k0 = p.far0 = 0; p.pos.copy(at).addScaledVector(n,.03); p.vel.copy(n).multiplyScalar(1.1); p.vel.x += rnd(-.4,.4); p.mesh.clear(); p.mesh.add(mashedOne.clone()); p.mesh.visible = true; p.mesh.scale.setScalar(1); p.mesh.lookAt(tmp.copy(p.pos).sub(p.flat.n)); place(p); }
function lay(p) { const f = p.flat, b = p.mesh.children[0]; const k = Math.min(1,f.t/(cine ? .012 : .06)); b.scale.set(.5+.5*k,.5+.5*k,1.9-.9*k); // squashes as it lands
  if (p.rest) { p.mesh.position.y += .16; tmp.set(-f.n.x,0,-f.n.z); if (tmp.lengthSq() < .05) tmp.set(.8,0,-.6); p.mesh.lookAt(tmp.add(p.mesh.position)); b.rotation.set(-.26,0,p.roll); } else b.rotation.x = f.turn; }
let SKYZ = 204.5, SKYX = 149.5;
// nearest thing along a segment. Cutouts are tested against their real outline, holes included.
function trace(a, b, skip, p) {
  let best = null; const len = a.distanceTo(b);
  for (const c of cuts) {
    if (!c.on || c.ghost || (skip && skip.has(c))) continue; A1.copy(a).applyMatrix4(c.inv); B1.copy(b).applyMatrix4(c.inv); if (A1.z*B1.z > 0 || A1.z === B1.z) continue;
    const t = A1.z/(A1.z-B1.z); if (best && t >= best.t) continue; const x = A1.x+(B1.x-A1.x)*t, y = A1.y+(B1.y-A1.y)*t;
    if (Math.abs(x) > c.g.w/2 || y < c.g.y0 || y > c.g.y0+c.g.h || !c.g.inside(x,y)) continue;
    if (c.holes.some(h => holeDist(h,x,y) < h.z*.92)) { if (p) p.needle = c; continue; }
    best = {t, c, x, y, back:A1.z < 0};
  }
  for (const h of houses) { A1.copy(a).applyMatrix4(h.inv); B1.copy(b).applyMatrix4(h.inv); let t0 = 0, t1 = 1, ax = null; for (const k of 'xyz') { const d = B1[k]-A1[k]; if (Math.abs(d) < 1e-9) { if (A1[k] < h.min[k] || A1[k] > h.max[k]) { t1 = -1; break; } continue; } let u = (h.min[k]-A1[k])/d, w = (h.max[k]-A1[k])/d; if (u > w) [u,w] = [w,u]; if (u > t0) { t0 = u; ax = k; } t1 = Math.min(t1,w); } if (t0 <= t1 && ax && (!best || t0 < best.t)) best = {t:t0, wall:1, n:v3(ax === 'x' ? Math.sign(A1.x-B1.x) : 0, ax === 'y' ? Math.sign(A1.y-B1.y) : 0, ax === 'z' ? Math.sign(A1.z-B1.z) : 0).transformDirection(h.f.mesh.matrixWorld)}; }
  if (!skip || !skip.open) best = W.trace(a,b,best,skip);
  if (S.balls) best = S.balls.trace(a,b,best,skip);
  if (S.tower && !(skip && skip.open)) best = S.tower.trace(a,b,best,skip);
  if (b.y < 0 && a.y >= 0) { const t = a.y/(a.y-b.y); if (!best || t < best.t) best = {t, wall:1, ground:1, n:v3(0,1,0)}; }
  // the painted sky is a real wall on three sides, so nothing flies out of the arena
  for (const [t,n] of [[b.z < -SKYZ && a.z > -SKYZ ? (a.z+SKYZ)/(a.z-b.z) : 9,v3(0,0,1)],[Math.abs(b.x) > SKYX && Math.abs(a.x) < SKYX ? (Math.sign(b.x)*SKYX-a.x)/(b.x-a.x) : 9,v3(-Math.sign(b.x),0,0)]]) if (t <= 1 && (!best || t < best.t)) best = {t, wall:1, sky:1, n};
  if (best) { best.p = a.clone().lerp(b,best.t); best.d = best.t*len; } return best;
}
function stepShot(p, h) { const t = p.toy; p.vel.y -= 9.8*(p.spent ? 1 : t.g)*h; if (t.drag) p.vel.multiplyScalar(Math.exp(-t.drag*h)); if (t.curve && !p.spent) { tmp.crossVectors(p.vel,up3).normalize(); p.vel.addScaledVector(tmp,t.curve*h); } }
// every toy is zeroed: inside its true range it lands exactly on the crosshair, whatever it does on the way
function launch(t, from, target, speed) {
  const reach = Math.min(from.distanceTo(target), t.range*(speed/t.speed)), goal = target.clone().sub(from).setLength(reach).add(from), aim = goal.clone();
  for (let n=0;n<5;n++) { const q = {toy:t, pos:from.clone(), vel:aim.clone().sub(from).setLength(speed)}; let k = 0, prev = q.pos.clone(); while (q.pos.distanceTo(from) < reach && k++ < 500) { prev.copy(q.pos); stepShot(q,1/90); q.pos.addScaledVector(q.vel,1/90); } const d1 = prev.distanceTo(from), d2 = q.pos.distanceTo(from); prev.lerp(q.pos,d2 > d1 ? Math.min(1,(reach-d1)/(d2-d1)) : 1); aim.add(goal).sub(prev); }
  return aim.sub(from).normalize();
}
function fire(power = 1) {
  const t = TOYS[cur], dir = aimDir(), from = cam.position.clone(), end = from.clone().addScaledVector(dir,260), h = trace(from,end); let far = h ? h.d : 260;
  for (const r of ropes) if (!r.gone && segDist(from,end,r.a,r.b) < .4) far = Math.min(far,from.distanceTo(r.a)); // ropes are thin, so zero on them too
  // the real flight starts at the crosshair. The drawn dart starts at the toy and slides onto that line.
  const target = from.clone().addScaledVector(dir,far), scoped = zoom > .5 && isScope(), tip0 = muzzleAt(0), depth = scoped ? 1 : Math.max(.4,tip0.clone().sub(from).dot(dir)), muzzle = from.clone().addScaledVector(dir,depth), speed = pace(t,power), base = launch(t,muzzle,target,speed);
  if (t.water) { jet = {t,muzzle,base,speed,off:muzzleAt(0).sub(muzzle)}; for (let j=spurts-1;j>=0;j--) spurt(j/t.rate); if (slow && !cine && freshJet) startCine(lastShot,far); freshJet = false; }
  else for (let i=0;i<(t.pellets||1);i++) {
    const v = base.clone(); if (t.spread && (i || !t.pellets)) v.x += rnd(-1,1)*t.spread, v.y += rnd(-1,1)*t.spread, v.z += rnd(-.5,.5)*t.spread;
    const p = {toy:t, mesh:shotMesh(t,i), pos:muzzle.clone(), start:muzzle.clone(), vel:v.normalize().multiplyScalar(speed), age:0, spin:0, roll:0, n:i, left:t.bounce||0, thru:t.thru, power, skip:new Set(), offset:scoped ? v3(0,0,0) : muzzleAt(i).sub(muzzle), k0:SIZE0[t.art], far0:scoped ? 1 : 0};
    scene.add(p.mesh); shots.push(p); place(p); if (i === 0) { lastShot = p; if (slow && !cine) startCine(p,far); }
  }
  while (shots.length > 150) shots.shift().mesh.removeFromParent();
  if (!scoped && !t.water && !gun.bands && !t.soda) burst(tip0,new T.Color(t.c),5,dir,.1); if (gun.turns !== undefined) gun.turns++;
  kick = (t.mode === 'auto' ? .45 : 1)*(calm ? .4 : 1); since = 0; if (!viaTouch) input.rumble(undefined,t.blast ? 160 : 50,t.blast ? .8 : .25); sound(t.snd);
}
// Water: one pull is half a second of stream, and holding keeps it going. Each blob flies, soaks and lands on its own.
// What you see is one ribbon drawn through them, so a stream costs about as much as a single shot.
const SQUIRT = .5; let jet = null, jetN = 0, blobN = 0, flowT = 0, flowA = 0, spurts = 1, freshJet = false, tipAt = null;
function spurt(late) {
  const {t,muzzle,base,speed,off} = jet, w = blobN/t.rate, v = base.clone(); v.x += Math.sin(w*13)*.005+rnd(-1,1)*t.spread; v.y += Math.sin(w*19)*.004+rnd(-1,1)*t.spread; v.normalize().multiplyScalar(speed);
  const p = {toy:t, mesh:shotMesh(t), pos:muzzle.clone(), start:muzzle.clone(), vel:v, age:0, spin:0, roll:0, left:0, thru:0, power:1, skip:new Set(), offset:off.clone(), k0:0, far0:0, jet:jetN, seq:blobN++, late};
  p.mesh.visible = false; scene.add(p.mesh); shots.push(p); place(p); lastShot = p;
}
function flow(dt) { // dt runs slow in slow motion, and so does the stream
  if (!TOYS[cur].water || !jet || !(flowT > 0 || held)) { flowA = 0; return; }
  flowT = Math.max(0,flowT-dt); flowA += dt*jet.t.rate; spurts = Math.min(6,Math.floor(flowA)); if (spurts) { flowA = Math.min(1,flowA-spurts); if (cine) for (let j=spurts-1;j>=0;j--) spurt(j/jet.t.rate); else fire(); } spurts = 1;
}
const RIB = 340, ribP = new Float32Array(RIB*6), ribU = new Float32Array(RIB*4), ribI = new Uint16Array(RIB*6), ribGeo = new T.BufferGeometry();
ribGeo.setAttribute('position',new T.BufferAttribute(ribP,3)); ribGeo.setAttribute('uv',new T.BufferAttribute(ribU,2)); ribGeo.setIndex(new T.BufferAttribute(ribI,1));
const ribTex = (() => { // ink on both edges, flat blue, a loose white streak
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), im = x.createImageData(64,128), W2 = Math.PI*2/128;
  for (let j=0;j<128;j++) for (let i=0;i<64;i++) { const u = Math.abs(i-31.5)/32, e = .84+.1*Math.sin(j*W2*3)+.05*Math.sin(j*W2*7+i*.02+(i > 31 ? 2 : 0)), s = Math.abs(i-(21+4*Math.sin(j*W2*2))), d = Math.abs(i-(43+3*Math.sin(j*W2*3+1))), k = (j*W2)%1; const q = u > e ? null : u > e-.2 ? [24,52,78] : s < 4+2*Math.sin(j*W2*5) ? [235,252,255] : d < 3 && Math.sin(j*W2*4) > -.2 ? [47,160,205] : [84,204,236]; im.data.set(q ? [...q,255] : [24,52,78,0],(j*64+i)*4); }
  x.putImageData(im,0,0); const t = new T.CanvasTexture(c); t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t; })();
const ribbon = new T.Mesh(ribGeo,new T.MeshBasicMaterial({map:ribTex,transparent:true,depthWrite:false,side:T.DoubleSide,alphaTest:.05})); ribbon.frustumCulled = false; ribbon.visible = false; scene.add(ribbon);
const rA = v3(0,0,0), rB = v3(0,0,0), rS = v3(1,0,0);
function drawStream(dt) {
  if (tipAt) tipAt.t += dt; let n = 0, ix = 0; const w = shots.filter(p => p.toy.water && !p.dead);
  const run = a => { // newest last. Free ends taper, and the far part starts to break into drops
    const end = a[0], tail = a[a.length-1], pts = []; if (tipAt && tipAt.t < .09 && tipAt.jet === end.jet && end.seq-tipAt.seq < 3 && end.seq > tipAt.seq) pts.push([tipAt.p,end.seq-1,0,1]);
    for (const p of a) pts.push([p.mesh.position,p.seq,p.pos.distanceTo(p.start),0]);
    const on = tail.seq === blobN-1 && (flowT > 0 || held) && TOYS[cur].water; if (on) pts.push([cine ? rB.copy(jet.muzzle).add(jet.off).clone() : muzzleAt(0),tail.seq+1,0,1]);
    if (pts.length < 2) pts.push([pts[0][0].clone().addScaledVector(end.vel,-.02),end.seq+.6,1,0]);
    const base = n; pts.forEach((q,i) => { if (n >= RIB) return; const P = q[0]; rA.copy(pts[Math.max(0,i-1)][0]).sub(pts[Math.min(pts.length-1,i+1)][0]); rB.copy(cam.position).sub(P); rA.cross(rB); if (rA.lengthSq() > 1e-6) rS.copy(rA).normalize();
      const far = clamp((q[2]-11)/12,0,1), free = Math.min(q[3] ? 9 : i+(pts[0][3] ? 9 : 0),pts.length-1-i+(pts[pts.length-1][3] ? 9 : 0)), h = (.06+.13*clamp(q[2]/7,0,1)+(q[3] && i === 0 ? .16 : 0))*(1-far*.7*(.5+.5*Math.sin(q[1]*2.4)))*(free < 1 ? .15 : free < 2 ? .7 : 1);
      ribP.set([P.x-rS.x*h,P.y-rS.y*h,P.z-rS.z*h,P.x+rS.x*h,P.y+rS.y*h,P.z+rS.z*h],n*6); const V = q[1]%64*.5; ribU.set([0,V,1,V],n*4); if (n > base) { const k = n*2; ribI.set([k-2,k-1,k,k-1,k+1,k],ix); ix += 6; } n++; });
  };
  let a = []; for (const p of w) { const l = a[a.length-1]; if (l && (l.jet !== p.jet || p.seq-l.seq > 2 || l.pos.distanceTo(p.pos) > 5)) { run(a); a = []; } a.push(p); } if (a.length) run(a);
  ribbon.visible = ix > 0; if (!ix) return; ribGeo.setDrawRange(0,ix); for (const k of ['position','uv']) ribGeo.attributes[k].needsUpdate = true; ribGeo.index.needsUpdate = true;
}
function splash(p, q) { // where it lands: a few drops, and a dark patch on the road that dries
  tipAt = {p:q.p.clone(),jet:p.jet,seq:p.seq,t:0}; const n = q.n || tmp.copy(p.vel).normalize().negate(); for (let i=0;i<2;i++) drops.add({pos:q.p.clone().addScaledVector(n,.08),vel:v3(rnd(-1.8,1.8),rnd(.8,3.2),rnd(-1.2,1.2)).addScaledVector(n,1.6),t:0,life:.7,k:.05,s:rnd(.5,1.1)});
  if (q.ground && p.seq%2 === 0) damp.add({pos:v3(q.p.x+rnd(-.25,.25),.026+Math.random()*.01,q.p.z+rnd(-.25,.25)),t:0,life:rnd(6,9),s:rnd(.3,.7),r:rnd(0,6)});
}
// drawn at the size that fits the barrel, then full size once it is clear
const SIZE0 = {t_pistol:.32,t_six:.18,t_belt:.17,t_sniper:.36,t_disc:.46,t_band:.4,t_water:.3,t_sling:.19,t_bow:.34,t_rifle:.24,t_pop:.26,t_soda:.39};
// Slow motion spin, in radians per second of SCREEN time, so a shot turns at the same pace however far it has to go.
// +z points down range: a positive roll is clockwise from behind, like a rifled barrel. A negative flip is backspin. Six-barrel balls each get their own way round.
// Everything here only turns during slow motion, apart from the arrow, whose lazy roll is always on.
const ROLL = {t_sniper:7, t_rifle:8.5, t_pistol:6, t_six:5, t_bow:2.6, t_disc:3, t_band:4.5}, TUMBLE = [[-1,0,0],[.3,1,.2],[1,.2,-.3],[-.4,-1,.3],[-.6,.5,1],[.7,-.6,-.8]].map(a => v3(...a).normalize());
function place(p) { p.mesh.position.copy(p.pos); if (p.flat) return lay(p); if (p.k0) { const f = p.pos.distanceTo(p.start)/5; p.mesh.scale.setScalar(p.k0+(1-p.k0)*Math.min(1,f)); if (f >= 1) p.k0 = 0; } if (p.offset && !p.rest) { const k = 1-p.pos.distanceTo(p.start)/9; if (k > 0) p.mesh.position.addScaledVector(p.offset,k); else p.offset = null; } if (p.far0) { p.mesh.visible = p.pos.distanceTo(p.start) > 12 || !!p.rest || !!cine; if (p.mesh.visible) p.far0 = 0; } if (!p.rest) { tmp.copy(p.pos).add(p.vel); if (p.vel.lengthSq() > .5) p.mesh.lookAt(tmp); const b = p.mesh.children[0], a = p.toy.art; if (a === 't_disc') { b.rotation.set(0,p.spin+p.roll,.22,'ZYX'); } else if (a === 't_sniper' || a === 't_rifle') b.rotation.z = p.roll; else if (a === 't_bow') b.rotation.z = p.roll+p.spin*.2; else if (a === 't_pistol') b.rotation.x = -p.roll; else if (a === 't_six') { if (p.roll) b.quaternion.setFromAxisAngle(TUMBLE[p.n%6],p.roll); } else if (a === 't_belt') b.rotation.set(p.spin*1.3,p.spin*.8,0); else if (a === 't_sling') b.rotation.x = p.spin*.7; else if (a === 't_pop') b.rotation.x = p.spin*.4; else if (a === 't_soda') { b.rotation.x = p.fizz > 0 ? 1.57 : p.spin*.6; } else if (a === 't_band') { const w = p.spin*2.2+p.roll*1.6; b.scale.set(1+.35*Math.sin(w),1,1-.22*Math.sin(w)); b.rotation.set(Math.sin(p.roll*.9)*.35,Math.sin(p.roll*.6)*.25,p.spin*.5+p.roll*.5); } }
  const tr = p.mesh.children[1]; if (tr) tr.visible = !cine && !p.rest && !p.spent && p.pos.distanceTo(p.start) > (p.toy.art === 't_sniper' ? 5 : 1.5); }
function moveShots(dt) {
  for (let i=shots.length-1;i>=0;i--) {
    const p = shots[i]; p.age += dt; if (p.held?.going) { p.held = null; p.rest = 0; p.spent = 1; p.age = 10; p.vel.set(0,0,0); } if (p.perch && !p.perch.up) { p.perch = null; p.rest = 0; p.spent = 1; p.age = 10; p.vel.set(0,0,0); } if (p.fizz > 0 && p.mesh.parent === scene) fizzle(p,dt); if (p.age > (p.toy.water ? 3 : 14)) p.dead = 1;
    let left = p.late || dt; if (p.flat) { p.flat.t += dt; if (p.flat.t < p.flat.hold) left = 0; else if (!p.rest) p.flat.turn -= dt*7; } p.late = 0; if (p.toy.water) p.mesh.visible = !!cine && cine.p === p; const prev = v3(0,0,0);
    while (left > 1e-6 && !p.rest && !p.dead) { const h = Math.min(left,1/60); left -= h; stepShot(p,h); p.spin += h*14; if (cine && ROLL[p.toy.art]) p.roll += h*ROLL[p.toy.art]/cine.pace; prev.copy(p.pos); p.pos.addScaledVector(p.vel,h);
      if (!p.spent && !p.toy.water) for (const r of ropes) if (!r.gone && segDist(prev,p.pos,r.a,r.b) < .2) r.cut();
      if (p.toy.blast) for (const c of cuts) if (c.on && c.kind !== 'fixed' && !p.dead) { tmp.copy(c.pos); tmp.y += c.g.y0+c.g.h*.5; if (c.g.h < 2 && tmp.distanceTo(p.pos) < .4+c.g.h*.35) hit(p,{c,x:0,y:c.g.y0+c.g.h*.5,p:p.pos.clone()}); } // a fat ball does not need to be neat
      let q, n = 0; while (!p.rest && !p.dead && n++ < 6 && (q = trace(prev,p.pos,p.skip,p))) { const end = p.pos.clone(); hit(p,q); if (p.flew) { p.flew = 0; prev.copy(q.p); p.pos.copy(end); } else break; }
    }
    if (p.dead) { p.mesh.removeFromParent(); shots.splice(i,1); } else if (p.mesh.parent === scene) place(p);
  }
}
// the backyard has no explosions: confetti, a pop, and a shove for the balls and paper
function pop(pos, r, p) {
  p.dead = 1; sound('pop',pos); if (!p.toy.soda) for (const c of PARTY) burst(pos,c,6,null,1);
  for (const c of cuts) if (c.on && c.kind === 'hang') { const l = c.pos.distanceTo(pos); if (l < r) shove(c,c.pos.clone().sub(pos).setY(0).normalize(),p.toy.push*(1-l/r)); }
  S.balls.blast(pos,r*.75,p.toy.push*.8);
}
// everything within r gets a push away from the middle. Rope, barrel and crate join in, so chains still work.
const PARTY = ['#e8432e','#f2b01e','#1f8a86','#e98ab0','#f4ead2','#7fb23a'].map(c => new T.Color(c));
function blast(pos, r, p) {
  if (P.id === 'yard') return pop(pos,r,p); p.dead = 1; sound('boom',pos); S.shake = Math.max(S.shake,.55); const n = Math.round(r*2.2);
  const hot = p.toy.blast && real(); if (hot) { F.explode(pos,sharp < .85 ? .3 : .45,.52); setTimeoutS(.05,() => { if (pos.y < 2.5) scorch(pos.x,pos.z,3.4); sear(pos,2.6,1.7); }); }
  if (!hot) for (let i=0;i<n;i++) { const a = rnd(0,6.28), e = rnd(0,1.4), v = rnd(2,r); puff(pos.clone(),v3(Math.cos(a)*Math.cos(e)*v,Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v),rnd(.5,1.5),rnd(.6,1.3)); }
  if (!p.toy.soda) for (const c of PARTY) burst(pos,c,7,null,1); const mid = v3(0,0,0);
  for (const c of cuts) { if (!c.on || c.kind === 'fixed' && c !== S.barrel) continue; mid.copy(c.pos); mid.y += c.g.y0+c.g.h*.5; const d = mid.clone().sub(pos), l = Math.max(0,d.length()-c.g.h*.4); if (l > r) continue; if (c === S.tnt || c === S.barrel || c === S.keg || c.lamp || c.name === 'vulture') c.hit?.(p,0,0,d); d.y = 0; if (d.lengthSq() < .01) d.set(0,0,-1); if (c.kind !== 'fixed') shove(c,d.normalize(),p.toy.push*(1.15-l/r)*(p.toy.soda ? 2.2 : 1)); }
  W.blast(pos,r*.8,p.toy.push*(p.toy.soda ? .8 : .7),p);
  for (const q of ropes) if (!q.gone && Math.min(pos.distanceTo(q.a),pos.distanceTo(q.b)) < r*.6) q.cut();
}
// a shaken can: it lands, then goes wherever it likes
// the finish. The can swells, goes off, and the rest of the soda leaves straight up
const geysers = [];
function sodaBoom(p) {
  const at = p.pos.clone(), k = p.power*(P.id === 'yard' ? .35 : 1), r = 3.2+5*k; blast(at,r,p); sound('gush',at); if (P.id !== 'yard') S.shake = Math.max(S.shake,.55+.45*k);
  for (let i=0,n=Math.round(40+90*k);i<n;i++) { const a = rnd(0,6.28), e = rnd(.02,1.1), v = rnd(4,7+8*k); foam.add({pos:at.clone(),vel:v3(Math.cos(a)*Math.cos(e)*v,1+Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v),t:0,life:rnd(.9,1.8),s:rnd(1,2.6+k),wet:1}); }
  for (let i=0,n=Math.round(30+60*k);i<n;i++) { const a = rnd(0,6.28), v = rnd(5,9+7*k); cola.add({pos:at.clone(),vel:v3(Math.cos(a)*v,rnd(2,8),Math.sin(a)*v),t:0,life:3,s:rnd(.8,1.8),k:1}); }
  splats.add({pos:v3(at.x,.035,at.z),t:0,life:1e6,s:1.4+2.2*k,r:rnd(0,6)}); geysers.push({pos:v3(at.x,Math.max(.1,at.y-.2),at.z),t:0,life:.8+1.5*k,p:k,n:0,S});
  const can = AMMO.t_soda(0); can.position.copy(at); stage.add(shadow(can)); turnips.push({m:can,S,v:v3(rnd(-3,3),13+9*k,rnd(-1,4)),s:rnd(14,22),t:0});
}
function fizzle(p, dt) {
  p.fizz -= dt; p.rest = 0; p.spent = 1; p.thru = 0; p.dirA += (3.4+Math.sin(p.age*7+p.power*9)*4+Math.sin(p.age*3.1)*3)*dt; const f = v3(Math.sin(p.dirA),0,Math.cos(p.dirA)); p.vel.addScaledVector(f,(11+11*p.power)*dt); p.vel.x += (p.spot.x-p.pos.x)*4*dt; p.vel.z += (p.spot.z-p.pos.z)*4*dt; p.vel.multiplyScalar(Math.exp(-dt*2.2)); if (p.pos.y < .5) p.vel.y += (12+3*Math.sin(p.age*11))*dt;
  if (p.power > .4 && p.fizz < .45) { const q = 1-Math.max(0,p.fizz)/.45; p.mesh.children[0].scale.set(1+.9*q+.12*Math.sin(p.age*70),1+.35*q,1+.9*q+.12*Math.cos(p.age*70)); p.vel.multiplyScalar(Math.exp(-dt*9)); }
  p.jet = (p.jet||0)+dt*70; while (p.jet > 1) { p.jet--; drops.add({pos:p.pos.clone(),vel:f.clone().multiplyScalar(-5).add(v3(rnd(-1.6,1.6),rnd(1,5),rnd(-1.6,1.6))),t:0,life:1.4,k:.4}); }
  if ((p.tock = (p.tock||0)+dt) > .12) { p.tock = 0; sound('fizz'); for (const c of cuts) if (c.on && c.kind !== 'fixed' && Math.hypot(c.pos.x-p.pos.x,c.pos.z-p.pos.z) < 2.4 && Math.abs(c.pos.y-p.pos.y) < 3) { c.wet = Math.min(1,c.wet+.1); c.front.userData.u.uWet.value = c.wet; shove(c,f,.9+.9*p.power); } }
  if (p.fizz <= 0) { if (p.power > .4) sodaBoom(p); else { p.dead = 1; geysers.push({pos:p.pos.clone(),t:0,life:.5,p:.1,n:0,S}); for (let i=0;i<4;i++) puff(p.pos.clone(),v3(rnd(-1,1),rnd(1,2),rnd(-1,1)),.5,.8); sound('pop'); } }
}
function segDist(a, b, c, d) { let m = 9; for (let i=0;i<=8;i++) { const q = c.clone().lerp(d,i/8), ab = tmp.copy(b).sub(a), t = Math.max(0,Math.min(1,q.clone().sub(a).dot(ab)/ab.lengthSq())); m = Math.min(m,q.distanceTo(a.clone().addScaledVector(ab,t))); } return m; }
const CARD = new T.Color('#d9b07a');
function hit(p, q) {
  const t = p.toy, dir = p.vel.clone().normalize(); p.landed = 1; if (t.soda && p.fizz === undefined) { p.fizz = .5+2.9*p.power; p.dirA = Math.atan2(p.vel.x,p.vel.z); p.spot = q.p.clone(); }
  if (q.c && !p.spent) {
    const c = q.c; p.skip.add(c); if (p.needle && p.needle !== c) find('needle');
    if (P.id === 'west' && !save.used[t.name]) { save.used[t.name] = 1; store(); if (TOYS.every(x => save.used[x.name])) find('all'); }
    if (t.blast) { c.hit?.(p,q.x,q.y,dir); punch(c,q.x,q.y,Math.min(.55,c.g.h*.2)); if (cine && cine.p === p && !cine.at) impactCine(q.p,p,c); blast(q.p.clone().addScaledVector(dir,-.4),t.blast,p); return; }
    const pw = t.mode === 'charge' && !t.even ? .4+.6*p.power : 1;
    if (t.hole) { const local = t.hole*(c.g.h < 1.3 ? .7 : 1)*pw*(q.p.z < -90 ? 1.9 : 1); punch(c,q.x,q.y,local,t.shape); burst(q.p,CARD,t.pellets ? 3 : 7,dir); }
    if (t.water) { c.wet = Math.min(1,c.wet+.018); c.front.userData.u.uWet.value = c.wet; if (c === S.cactus) S.bloom += .5; if (c.wet >= 1 && c.kind === 'stand' && !c.down) { c.ang = -.31; topple(c); quip(['It is mostly soup now.','Cardboard has one weakness. You found it.']); } } else sound('punch',q.p);
    if (c.kind !== 'fixed' && !(t.water && c.lamp)) shove(c,dir,t.push*pw*Math.min(1,p.vel.length()/t.speed+.3),q.x,q.y-c.g.y0);
    if (S.mid && c.kind === 'free' && !c.rest && c.t > .3 && c.pos.y > .25 && !p.toy.water) S.mid(c); // hit again in the air
    c.hit?.(p,q.x,q.y,dir);
    if (cine && cine.p === p && !cine.at) impactCine(q.p,p,c);
    if (t.water) { p.dead = 1; splash(p,q); return; }
    if (t.stick) { sound('stick',q.p); p.rest = 1; p.age = -30; p.pos.copy(q.p); p.mesh.position.copy(q.p); c.mesh.attach(p.mesh); return; }
    if (t.hole && p.thru-- > 0) { p.flew = 1; p.vel.multiplyScalar(t.thru > 3 ? .93 : .72); return; }
    if (t.mode === 'scope') return mash(p,q.p,tmp.set(0,0,q.back ? -1 : 1).transformDirection(c.mesh.matrixWorld)); const w = dir.clone(); p.pos.copy(q.p).addScaledVector(dir,-.06); p.vel.reflect(tmp.set(0,0,1).transformDirection(c.mesh.matrixWorld)).multiplyScalar(.22); p.vel.y += 1; p.spent = 1; return;
  }
  if (q.c) { p.skip.add(q.c); p.flew = 1; return; }
  if (cine && cine.p === p && !cine.at) impactCine(q.p,p,q.ball ? {g:{h:q.ball.r*2},kind:'free'} : null);
  if (q.ball && !p.spent) { // a solid ball: it takes the push and the shot bounces off
    const b = q.ball, pw = t.mode === 'charge' && !t.even ? .4+.6*p.power : 1; yard.struck(b,p,q.p,dir,t.push*pw*Math.min(1,p.vel.length()/t.speed+.3));
    if (t.blast) { blast(q.p.clone().addScaledVector(q.n,.2),t.blast,p); return; } if (t.water) { p.dead = 1; splash(p,q); return; } sound('punch',q.p);
    if (t.stick) { sound('stick',q.p); p.rest = 1; p.age = -30; p.pos.copy(q.p); p.mesh.position.copy(q.p); b.mesh.attach(p.mesh); return; }
    if (t.mode === 'scope') return mash(p,q.p,q.n); p.pos.copy(q.p).addScaledVector(q.n,.06); p.vel.reflect(q.n).multiplyScalar(p.left > 0 ? .7 : .3); if (p.left > 0) p.left--; else p.spent = 1; return;
  }
  if (q.tank && !p.spent) { if (t.hole && !t.blast && !t.soda) { if (S.tower.hole(q,t.hole*(t.mode === 'charge' ? .6+.4*p.power : 1)*1.7)) leak(q.l); burst(q.p,new T.Color('#4a92d6'),t.pellets || t.mode === 'auto' ? 2 : 5,dir); sound('punch',q.p); p.dead = 1; return; } if (t.stick) { sound('stick',q.p); p.rest = 1; p.pos.copy(q.p); place(p); p.held = S.tower; return; } }
  if (t.blast && !p.spent) { if (q.sky) hitSky(p,q); blast(q.p.clone().addScaledVector(q.n,.3),t.blast,p); return; }
  if (p.needle && !q.ground && !q.sky && !p.spent) find('needle');
  if (q.sky && !p.toy.water) { hitSky(p,q); return; }
  if (t.water) { p.dead = 1; douse(q.p); splash(p,q); return; }
  if (q.b?.o.tough === 1 && !p.spent && t.hole) { scar(q.p,q.n,t.hole*(t.mode === 'charge' && !t.even ? .6+.4*p.power : 1),t.shape === 1); burst(q.p,CARD,t.pellets || t.mode === 'auto' ? 2 : 5,dir); sound('punch',q.p); if (!t.soda) { p.dead = 1; return; } } // the backyard fence takes the hole and stays up
  if (q.b && !p.spent) { // a board
    const pw = t.mode === 'charge' && !t.even ? .4+.6*p.power : 1; p.skip.add(q.b); const broke = W.hurt(q.b,q.p,dir,q.b.o.tough ? 0 : t.push*pw,p); if (!broke) { sound('punch',q.p); burst(q.p,CARD,t.pellets || t.mode === 'auto' ? 2 : 5,dir); }
    if (broke && t.thru && !t.stick) { p.flew = 1; if (p.thru-- <= 0) p.spent = 1; p.vel.multiplyScalar(t.thru > 3 ? .93 : .6); return; } if (broke) { p.spent = 1; p.vel.multiplyScalar(.2); p.flew = 1; return; } if (t.stick) p.perch = q.b;
  } else if (q.b) { p.skip.add(q.b); }
  else if (q.wall && !q.ground && t.hole && !p.spent && !p.left) { scar(q.p,q.n,t.hole*1.15); burst(q.p,CARD,t.pellets ? 2 : 6); sound('punch',q.p); p.dead = 1; return; } // house sides are cardboard too
  else if (q.ground && !p.spent && !t.pellets) puff(q.p.clone(),v3(rnd(-.4,.4),1,.4),t.mode === 'auto' ? .22 : .4,.6);
  p.pos.copy(q.p).addScaledVector(q.n,.05); if (!p.spent) sound('tick',q.p);
  if (t.stick && !p.spent) { sound('stick',q.p); p.rest = 1; p.pos.copy(q.p); place(p); return; } if (t.mode === 'scope' && !p.spent) return mash(p,q.p,q.n);
  const vn = p.vel.dot(q.n), live = p.left > 0 && !p.spent; p.vel.addScaledVector(q.n,-(1+(live ? .7 : .3))*vn).multiplyScalar(live ? .8 : .45); if (live) { p.left--; p.skip.clear(); } else p.spent = 1;
  if (p.spent && p.vel.length() < .8 && q.n.y > .5) { p.rest = 1; place(p); }
}
const skyHole = new T.MeshBasicMaterial({color:'#2b2230',fog:false}), skyRim = new T.MeshBasicMaterial({color:'#b98a58',fog:false});
let gouges; const GMAX = 900, gM = new T.Object3D();
function gouge(p, n, r0, r1, off, slot) { gouges ||= [skyRim,skyHole].map(m => { const i = new T.InstancedMesh(ragged,m,GMAX); i.frustumCulled = false; i.count = 0; scene.add(i); return i; }); const k = S.gN = (S.gN||0)+1, at = (k-1)%GMAX, turn = rnd(0,6);
  gouges.forEach((g,i) => { gM.position.copy(p).addScaledVector(n,off+i*(off > .05 ? .05 : .012)); gM.lookAt(gM.position.clone().add(n)); gM.rotateZ(slot ? .12 : turn); gM.scale.setScalar(i ? r1 : r0); if (slot) { gM.scale.x *= 1.7; gM.scale.y *= i ? .34 : .5; } gM.updateMatrix(); g.setMatrixAt(at,gM.matrix); g.count = Math.min(k,GMAX); g.instanceMatrix.needsUpdate = true; }); }
const scar = (p,n,r,slot) => gouge(p,n,r*1.45,r,.02,slot);
const ragged = new T.CircleGeometry(1,15); { const a = ragged.attributes.position; for (let i=1;i<a.count;i++) { const k = i === a.count-1 ? 1 : i, s = 1+.16*Math.sin(k*2.4)+.1*Math.sin(k*5.1); a.setXY(i,a.getX(i)*s,a.getY(i)*s); } }
function hitSky(p, q) { // it is only painted cardboard, so shots tear it and stop there
  p.rest = 1; p.pos.copy(q.p).addScaledVector(q.n,.3); place(p); p.age = 2; sound('punch',q.p); burst(q.p,CARD,6);
  gouge(q.p,q.n,.95,.6,.1);
  if (!S.skySaid) { S.skySaid = 1; quip(['The sky is cardboard. Try not to think about it.']); }
}
const bitGeo = new T.BoxGeometry(.1,.1,.025);
function burst(pos, color, n, dir, s = 1) { for (let i=0;i<n;i++) { const m = new T.Mesh(bitGeo,new T.MeshBasicMaterial({color})); m.position.copy(pos); scene.add(m); const v = v3(rnd(-2.2,2.2),rnd(0,3.4),rnd(-2,2)); if (dir) v.addScaledVector(dir,i%2 ? 3 : -2); if (s < 1) { v.multiplyScalar(.28); if (dir) v.addScaledVector(dir,1.2); m.scale.setScalar(s); } bits.push({m,v,s,t:s < 1 ? .45 : .9}); } }
function moveBits(dt) { for (let i=bits.length-1;i>=0;i--) { const b = bits[i]; b.t -= dt; b.v.y -= 9*dt*(b.s < 1 ? .3 : 1); b.m.position.addScaledVector(b.v,dt); b.m.rotation.x += dt*9; b.m.rotation.y += dt*6; b.m.scale.setScalar(Math.max(.01,Math.min(1,b.t*2))*b.s); if (b.t <= 0) { b.m.material.dispose(); b.m.removeFromParent(); bits.splice(i,1); } } }

// ---------------------------------------------------------------- slow motion
function startCine(p, reach = 30) { cine = {p, t:0, scale:Math.min(.5,Math.max(.05,(Math.max(4,reach)/p.vel.length())/2.6)), pos:cam.position.clone(), look:p.pos.clone().addScaledVector(p.vel,.05)}; cine.pace = cine.scale; document.body.classList.add('cine'); release3(); }
function impactCine(q, p, c) {
  if (cine.focus && cine.chained) return; // already following a chain reaction
  const back = p.vel.clone().setY(0).normalize().multiplyScalar(-1); cine.hitAt = cine.t; cine.at = q.clone(); cine.back = back; cine.side = v3(0,1,0).cross(back); if (cine.side.dot(q.clone().sub(HOME)) > 0 !== q.x > 0) cine.flip = 1;
  cine.wide = c ? Math.min(14,1.6+c.g.h*.75) : 3; cine.turn = !calm && c && (c.kind === 'stand' || c.kind === 'free') ? 1.25 : .1; cine.end = cine.t+(c ? 2.6 : 1.1); cine.scale = c ? .1 : .35; cine.c = c;
  if (c && c.g.h < 6) cine.at.y = Math.max(cine.at.y,.9);
  say(`${p.toy.name}: ${Math.round(p.start.distanceTo(q)*P.unit[1])} ${P.unit[0] === 'ft' ? 'feet' : 'yards'} in ${p.age.toFixed(2)} s`,2.5);
}
function focus(pos, secs, off, now) { if (!cine) return; cine.focus = pos; cine.off = off; cine.hitAt ??= cine.t; cine.from = cine.t+(cine.chained || now ? 0 : 1.1); cine.end = cine.from+secs; cine.chained = 1; }
function endCine() { cine = null; document.body.classList.remove('cine'); }
const OPEN = () => { const s = new Set(cuts); s.open = 1; return s; }; // the movie camera sees past cutouts and boards
const ROUND = {t_sniper:1, t_rifle:1, t_bow:1}; // long shots: filmed further round, so the turning wrap is in view
function runCine(dt) {
  const c = cine, p = c.p; c.t += dt; let want, look;
  if (c.focus && c.t > c.from) { look = c.focus().clone(); want = look.clone().add(c.off); c.scale += (.6-c.scale)*Math.min(1,dt*3); }
  else if (c.at) { const k = c.t-c.hitAt, a = .35+c.turn*Math.min(2.2,k); look = c.at; want = c.at.clone().addScaledVector(c.back,c.wide*Math.cos(a)).addScaledVector(c.side,c.wide*Math.sin(a)*(c.flip ? -1 : 1)).add(v3(0,c.wide*.22,0)); if (k > .9) c.scale += (.42-c.scale)*Math.min(1,dt*2); }
  else { const d = p.vel.clone().normalize(), s = v3(0,0,0).crossVectors(d,up3).normalize(); const [ahead,back,side,high] = p.toy.art in ROUND ? cam.aspect > 1 ? [2,1.7,1,.5] : [2,1.7,.3,1] : [2.4,2.1,.6,.42]; look = p.pos.clone().addScaledVector(d,ahead); want = p.pos.clone().addScaledVector(d,-back).addScaledVector(s,side).add(v3(0,high,0)); if (p.dead || p.rest || c.t > 7) c.end ??= c.t+.5; }
  want.y = Math.max(.5,want.y); want.z = Math.min(want.z,8);
  const w = trace(look.clone().addScaledVector(want.clone().sub(look).normalize(),.4), want, OPEN()); if (w && c.at) want.copy(w.p).lerp(look,.12); // never film from inside a building
  c.pos.lerp(want,1-Math.exp(-dt*(c.hitAt === undefined ? 14 : 5))); c.look.lerp(look,1-Math.exp(-dt*10));
  cam.position.copy(c.pos); cam.fov = 50; cam.lookAt(c.look); cam.updateProjectionMatrix(); if (c.end !== undefined && c.t > c.end) endCine();
}
function toggleSlow() {
  slow = !slow; $('slow').setAttribute('aria-pressed',slow); $('slowSt').textContent = slow ? 'on' : 'off'; say(slow ? 'Slow motion on. Every shot gets the movie treatment.' : 'Slow motion off',1.8);
  if (slow && !cine && lastShot && !lastShot.rest && !lastShot.dead && !lastShot.spent && lastShot.age < 2) startCine(lastShot);
  if (!slow && cine) endCine();
}

// ---------------------------------------------------------------- aiming and input
// Hold to aim: the view leans in, the sight comes up, and zy/zp hold the exact direction. Letting go fires.
// zy and zp are where the camera points, and the crosshair is always the middle of the screen, as in any shooter.
let zoom = 0, zy = 0, zp = .075, held = false, rmb = false, charge = 0, since = 9, viaTouch = false, holdT = 0, aimT = 0, moved = 0;
const REACH = .86, deg = T.MathUtils.degToRad; // REACH: how far left and right you can look, in radians. A place can set its own `reach`
let baseFov = 50;
// on a slow device, draw fewer pixels rather than fewer frames
let sharp = 1, slowT = 0, tickN = 0; const pixels = () => Math.max(.75,Math.min(devicePixelRatio,2)*sharp);
function pace60(dt) { if (dt > .2) return; slowT = dt > .024 ? slowT+dt : Math.max(0,slowT-dt*2); if (slowT > 1.5 && sharp > .5) { sharp -= .17; slowT = 0; resize(); if (real() && !save.told) { save.told = 1; store(); say('Running slow? Open Settings and switch Effects to Cardboard.',6); } } }
function resize() { const w = innerWidth, h = innerHeight; gl.setPixelRatio(pixels()); gl.setSize(w,h,false); cam.aspect = w/h; baseFov = w < h ? 62 : 50; }
addEventListener('resize',() => { resize(); if (P && window.READY && paused()) draw(); });
const isScope = () => TOYS[cur].mode === 'scope';
// rmb: the sights are up. Drawing the bow, stretching the slingshot or shaking the can leans in too
const drawn = () => held && TOYS[cur].mode === 'charge', aiming = () => rmb || drawn();
const aimFov = () => isScope() ? (cam.aspect < 1 ? 10 : 7) : baseFov*.68;
const ease = () => zoom*zoom*(3-2*zoom);
function homeCam() { cam.position.copy(HOME); cam.rotation.order = 'YXZ'; cam.rotation.set(zp,zy,0); cam.fov = baseFov+(aimFov()-baseFov)*ease(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const aimDir = () => new T.Vector3(0,0,-1).applyEuler(new T.Euler(zp,zy,0,'YXZ'));
// stay zoomed in on the target until the shot lands, plus a moment to enjoy it. Looking away ends it early.
let follow = null, followT = 0, followMove = 0;
const following = () => followT > 0;
function watch(p) { follow = p; followT = p ? 2.4 : .5; followMove = 0; }
function followStep(dt) { if (followT <= 0) return; followT -= dt; if (follow && (follow.rest || follow.dead || follow.landed)) { follow = null; followT = Math.min(followT,.55); } }
// Fire shoots at once, and keeps going for spray toys. Toys you draw or shake wait for you to let go.
function press() {
  if (cine) { if (cine.t > .35) endCine(); return; }
  audio(); if (held) return; const t = TOYS[cur]; held = true; charge = holdT = 0; followT = 0; if (t.water) { if (!(flowT > 0)) { jetN++; flowA = 0; freshJet = true; flowT = SQUIRT; fire(); } flowT = SQUIRT; } else if (t.mode !== 'charge' && (t.mode !== 'auto' || since > 1/t.rate)) fire();
}
function release3() { held = false; charge = 0; }
function letGo(cancel) {
  if (cancel) flowT = 0;
  if (!held) return; if (!cancel && !cine && TOYS[cur].mode === 'charge') { fire(Math.max(.12,charge)); if (!rmb) watch(lastShot); }
  release3();
}
// Aim is a switch, but holding it works too: a press longer than a tap drops the sights when you let go
let aimAt = 0, aimNew = false;
function setAim(on) { rmb = on; followT = 0; if (!on && !held) aimT = 0; $('aimBtn').setAttribute('aria-pressed',on); }
function aimDown(e) { if (cine) { endCine(); aimNew = false; return; } audio(); aimNew = !rmb; aimAt = e ? e.timeStamp : performance.now(); setAim(!rmb); }
function aimUp(e) { if (aimNew && rmb && (e && e.timeStamp || performance.now())-aimAt > 320) setAim(false); aimNew = false; }
function nudge(dx,dy) { const k = deg(cam.fov)*1.1; turn(-dx*k,dy*k); } // keys and sticks, in screen shares
function turn(y,p) { zy = clamp(zy+y,-(P?.reach||REACH),P?.reach||REACH); zp = clamp(zp+p,-.42,.7); swayX += y; swayY += p; }
const looked = d => { if (following()) { followMove += d; if (followMove > 60) { followT = 0; follow = null; } } };
// slow drags are precise. Quick ones swing the view a long way. The zoom never moves while you drag: only Aim changes it.
let dragAt = 0, speed = 0, swayX = 0, swayY = 0;
function drag(dx,dy) {
  const now = performance.now(), ms = Math.max(4,Math.min(60,now-dragAt)); dragAt = now; const d = Math.hypot(dx,dy); speed += (d/ms-speed)*.4; moved += d; looked(d);
 
  const on = aiming(), k = LOOK[save.look ?? 1][1]*deg(cam.fov)/innerHeight*1.25*(1+Math.min(on && isScope() ? 8 : 3,Math.max(0,speed-.2)*(on && isScope() ? 6 : 1.6))); turn(-dx*k,-dy*k);
}
function mouseLook(dx,dy) { const k = .0021*LOOK[save.look ?? 1][1]*Math.tan(deg(cam.fov)/2)/Math.tan(deg(50)/2); moved += Math.hypot(dx,dy); looked(Math.hypot(dx,dy)); turn(-dx*k,-dy*k); }
const LOOK = [['slow',.6],['normal',1],['fast',1.6]];
function aimStep(dt) {
  if (performance.now()-dragAt > 90) speed *= Math.exp(-dt*12);
  if (held) holdT += dt; if (fingers.size) edges(dt);
  if (lockBad && overCanvas && !viaTouch) { const e = (v,m) => v < m*.03 ? -1 : v > m*.97 ? 1 : 0; nudge(e(lx,innerWidth)*dt*.9,-e(ly,innerHeight)*dt*.9); } // the mouse ran out of screen
  followStep(dt); aimT = aiming() ? aimT+dt : 0;
  zoom = clamp(zoom+(aimT > (rmb ? 0 : .1) ? dt*6 : following() && !held ? 0 : -dt*(isScope() ? 6 : 4)),0,1);
}
const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
let lx = 0, ly = 0, overCanvas = false;
// touch and pen
// Moving a finger right away looks around. Holding it still for a moment, anywhere, fires, and it can then slide to keep aiming.
// While one finger looks, a second one fires at once. A quick tap fires too. Sliding on Aim or Fire turns the view as well.
// Waiting is counted in frames, so a slow frame is never mistaken for holding still.
const touching = () => { viaTouch = true; document.body.classList.add('touch'); }, HOLD = .2, STILL = 7, fingers = new Map();
// a finger that slides to the side of the screen has run out of room, so the view keeps turning until it comes back
function edges(dt) { let e = 0; for (const f of fingers.values()) { e += f.edge; if (f.scene && !f.fire && !f.look && (f.wait += Math.min(dt,.034)) > HOLD) shootBy(f); } if (e) nudge(clamp(e,-1,1)*dt*.9,0); }
function shootBy(f) { f.fire = 1; if (held) return; press(); f.own = held; }
function slider(el, down, up) {
  const end = (e,c) => { const f = fingers.get(e.pointerId); if (!f || f.el !== el) return; fingers.delete(e.pointerId); if (![...fingers.values()].some(q => q.el === el)) el.classList.remove('on'); up(c,e,f); };
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && el === canvas || el !== canvas && [...fingers.values()].some(q => q.el === el)) return; e.preventDefault(); const f = {el, x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, wait:0, edge:0}; if (!fingers.size) speed = 0; dragAt = performance.now(); if (e.pointerType !== 'mouse') touching(); try { el.setPointerCapture(e.pointerId); } catch {} el.classList.add('on'); down(e,f); fingers.set(e.pointerId,f); });
  el.addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (!f || f.el !== el) return; const dx = e.clientX-f.x, far = Math.hypot(e.clientX-f.x0,e.clientY-f.y0); drag(dx,e.clientY-f.y); f.x = e.clientX; f.y = e.clientY; if (far > STILL) f.look = 1;
    if (dx) f.edge = far > 14 && dx > 0 && f.x > innerWidth-30 ? 1 : far > 14 && dx < 0 && f.x < 30 ? -1 : f.edge && Math.sign(dx) === f.edge ? f.edge : 0; });
  el.addEventListener('pointerup', e => end(e,false)); el.addEventListener('pointercancel', e => end(e,true)); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('touchstart', e => e.preventDefault(), {passive:false});
  addEventListener('blur', () => { for (const [id,f] of fingers) if (f.el === el) { fingers.delete(id); el.classList.remove('on'); up(true,null,f); } });
}
slider(canvas, (e,f) => { f.scene = 1; if ([...fingers.values()].some(q => q.look && !q.fire)) shootBy(f); }, (c,e,f) => { if (!f.fire && !f.look && !c) shootBy(f); if (f.own) letGo(c); });
slider($('fireBtn'), (e,f) => shootBy(f), (c,e,f) => { if (f.own) letGo(c); }); slider($('aimBtn'), aimDown, (c,e) => aimUp(e));
$('aimBtn').addEventListener('click', e => { if (!e.detail) setAim(!rmb); }); $('fireBtn').addEventListener('click', e => { if (!e.detail) { press(); letGo(); } }); // from a keyboard or screen reader
// mouse: the first click captures it, then moving it turns the view. Esc lets it go. If the page is not allowed to
// capture it, plain movement turns the view and the screen edges keep turning.
let lockBad = !canvas.requestPointerLock, everLocked = false; const locked = () => document.pointerLockElement === canvas, mousey = () => { viaTouch = false; document.body.classList.remove('touch'); };
const freeState = () => document.body.classList.toggle('free',!locked() && !lockBad);
const noLock = () => { if (!everLocked) { lockBad = true; freeState(); } };
function grab() { if (locked() || lockBad) return; try { const q = canvas.requestPointerLock(); q?.catch?.(noLock); } catch { noLock(); } }
document.addEventListener('pointerlockerror',noLock);
document.addEventListener('pointerlockchange',() => { if (locked()) everLocked = true; else { setAim(false); letGo(true); if (P && window.READY && !paused() && !NOPAUSE) { freedAt = performance.now(); relock = false; openList(true); } } freeState(); });
canvas.addEventListener('mousedown', e => {
  mousey(); lx = e.clientX; ly = e.clientY; audio(); if (!locked() && !lockBad) { grab(); return; }
  if (e.button === 2) aimDown(e); else if (e.button === 0) press();
});
addEventListener('mouseup', e => { if (viaTouch) return; if (e.button === 2) aimUp(e); else if (e.button === 0) letGo(); });
addEventListener('mousemove', e => { overCanvas = e.target === canvas; if (locked()) mouseLook(e.movementX,e.movementY); else if (lockBad && overCanvas) { mousey(); mouseLook(e.clientX-lx,e.clientY-ly); } lx = e.clientX; ly = e.clientY; });
freeState();
canvas.addEventListener('wheel', e => { e.preventDefault(); if (!held && !cine && Math.abs(e.deltaY) > 3 && performance.now()-wheelAt > 160) { wheelAt = performance.now(); next(e.deltaY > 0 ? 1 : -1); } }, {passive:false}); let wheelAt = 0;
const keys = {};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (paused()) { if (!P || menus.top()) return; if (k === 'l' || k === 't' && !$('pick').hidden) { openList(false); openPick(false); } else if (!$('pick').hidden && k.length === 1 && KEYS.includes(k)) { openPick(false); pick(ORDER[KEYS.indexOf(k)]); } return; }
  if (!window.READY) return;
  if (document.activeElement?.tagName === 'BUTTON' && (k === ' ' || k === 'enter')) return;
  if (k.startsWith('arrow') || k === ' ') e.preventDefault(); if (e.repeat) return; keys[k] = 1;
  if (k === ' ' || k === 'enter') { viaTouch = false; press(); }
  else if (k === 't') openPick(true); else if (k.length === 1 && KEYS.includes(k)) pick(ORDER[KEYS.indexOf(k)]); else if (k === 'q') next(-1); else if (k === 'e') next(1);
  else if (k === 'c') aimDown(e); else if (k === 'f') toggleSlow(); else if (k === 'r') { if (S.askR > performance.now()) restock(); else { S.askR = performance.now()+3500; say('Press R again to reset the whole '+P.the+'.',3); } } else if (k === 'l') openList(true);
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys[k] = 0; if (k === ' ' || k === 'enter') letGo(); else if (k === 'c') aimUp(e); });
addEventListener('blur', () => { setAim(false); for (const k in keys) keys[k] = 0; letGo(true); });
const panel = () => !$('places').hidden ? $('places') : !$('list').hidden ? $('list') : !$('pick').hidden ? $('pick') : null, paused = () => !!(panel() || menus.top());
let padWas = [], padHold = false;
function pads(dt) {
  let x = (keys.arrowright||keys.d ? 1 : 0)-(keys.arrowleft||keys.a ? 1 : 0), y = (keys.arrowup||keys.w ? 1 : 0)-(keys.arrowdown||keys.s ? 1 : 0);
  let g = null; try { g = [...navigator.getGamepads()].find(q => q && q.connected); } catch {}
  if (g) {
    const dz = v => Math.abs(v) < .16 ? 0 : v*Math.abs(v); x += dz(g.axes[0]||0)+dz(g.axes[2]||0); y -= dz(g.axes[1]||0)+dz(g.axes[3]||0);
    const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .4)), now = [0,1,2,3,4,5,6,7,9,12,13,14,15].reduce((o,i) => (o[i] = b(i),o),{}), hit1 = i => now[i] && !padWas[i];
    x += (now[15]?.6:0)-(now[14]?.6:0); y += (now[12]?.6:0)-(now[13]?.6:0);
    if (paused()) { padHold = true; x = y = 0; for (const i in now) now[i] = true;
    } else if (hit1(1)) openList(true); else if (hit1(2)) openPick(true); else {
      if (now[6] !== !!padWas[6]) { setAim(now[6]); mousey(); } const f = now[0] || now[7]; if (f && !padHold) { mousey(); press(); } if (!f && padHold) letGo(); padHold = f;
      if (hit1(4)) next(-1); if (hit1(5)) next(1); if (hit1(3)) toggleSlow();
    }
    padWas = now;
  }
  if (x || y) { nudge(x*dt*1.1,y*dt*1.1); looked(Math.hypot(x,y)*dt*300); }
}

// ---------------------------------------------------------------- the toy in your hand
let gun, kit; const toys = {}, hold = new T.Group(), TIPLIT = new T.MeshBasicMaterial({color:'#ffe94a',fog:false});
const rodBetween = (m,a,b,w) => { m.position.copy(a).lerp(b,.5); tmp.copy(b).sub(a); m.scale.set(w,tmp.length(),w); m.quaternion.setFromUnitVectors(up3,tmp.normalize()); };
scene.add(cam); cam.add(hold);
function toy(art) {
  if (toys[art]) return toys[art]; kit ||= toyKit(tex); const t = TOYS.find(q => q.art === art), b = toys[art] = kit.build(art.slice(2),{dice:diceMats, disc:discMat, swirl:swirlMat, stripes:stripeMat.map, arrow:AMMO.t_bow});
  if (b.loadAt) { const m = AMMO[art](0); m.scale.setScalar(b.loadK); m.rotation.y = Math.PI; b.load = group(m); b.load.position.copy(b.loadAt); b.g.add(b.load); } // a round waiting in the barrel
  if (b.tip) b.tipMat = b.tip.material;
  if (b.pinZ !== undefined) { const D = -(b.ads+b.pinZ); ladder(t,1).filter(m => m.D >= 300).forEach((m,i) => { const y = b.sight.y+m.y*D; b.g.add(at(kit.bead(b.bowTip ? .004 : .0065,PINS[i]),b.sight.x+m.x*D,y,b.pinZ+.002)); if (b.pinX) b.g.add(at(kit.bx(.04,.0028,.0028,'#c9ccd0'),b.pinX,y,b.pinZ)); }); } // real pins, placed where the shot drops
  if (b.bands) string(b,0,true); return b;
}
function makeGun() { if (gun) hold.remove(gun.g); gun = toy(TOYS[cur].art); if (gun.stock) gun.stock.visible = false; hold.add(gun.g); holdGun(0); }
function string(b, c, on) { const q = v3(0,0,0).copy(b.rest).addScaledVector(b.pull,c); b.load.position.copy(q); b.load.visible = on; if (!on) q.copy(b.rest); if (b.bowTip) q.x += (b.bands[0].a.x-q.x)*.0; for (const k of b.bands) rodBetween(k.r,k.a,q,k.w); }
function holdGun(dt) {
  kick = Math.max(0,kick-dt*7); const z = ease(), wide = Math.min(1,Math.max(.4,cam.aspect*.75)), H = gun.hip || v3(.25,-.215,-.74), S0 = gun.sight; gun.g.visible = !cine && !(isScope() && zoom > .75);
  const f = Math.exp(-dt*9); swayX = clamp(swayX*f,-.3,.3); swayY = clamp(swayY*f,-.3,.3); const w = 1-z, br = Math.sin(performance.now()/900)*.0025*w;
  // hip: off to the side, pointing at the middle of the screen. aiming: the sight sits exactly on the middle.
  hold.position.set(H.x*wide*w-S0.x*z+swayX*.12*w, H.y*w-S0.y*z-swayY*.1*w+br, H.z*w+gun.ads*z+kick*.045);
  hold.rotation.set(w*.03+kick*(.1*w+.012),(gun.yaw ?? .09)*w+swayX*.25*w,(gun.roll||0)*w);
  if (gun.anim) gun.anim(kick,dt,since,charge,performance.now()/1000); if (gun.bands) string(gun,charge,since > .25); else if (gun.load) gun.load.visible = since > .25;
  if (gun.tip) { gun.tip.material = lit && aiming() ? TIPLIT : gun.tipMat; } hold.updateMatrixWorld(true);
}
// where this toy's shot really comes out, in the world
function muzzleAt(i) { const q = gun.muzzles ? gun.muzzles[i%6].clone() : gun.bands ? gun.load.position.clone() : gun.muzzle.clone(); if (gun.bowTip) q.z += gun.bowTip; return gun.g.localToWorld(q); }

// ---------------------------------------------------------------- sound (recordings, see sound.js)
const earV = new T.Vector3(), ears = sounds({settings:shared, slow:() => cine, ear:p => { earV.set(1,0,0).applyQuaternion(cam.quaternion); const x = p.x-HOME.x, z = p.z-HOME.z, d = Math.hypot(x,z)*(P.id === 'yard' ? .33 : 1); return {d, x:(x*earV.x+z*earV.z)/(Math.hypot(x,z)||1)}; }}), level = ears.level;
function audio() { ears.wake(); }
function sound(n,p) { ears.play(n,p); }

// ---------------------------------------------------------------- screen furniture
const pic = t => `<span class="pic"><img src="${t.pic}" alt=""></span>`;
function fillPicker() {
  $('grid').innerHTML = ORDER.map(i => [TOYS[i],i]).map(([t,i]) => `<button data-i="${i}" aria-pressed="${i === cur}" style="--c:${t.c}">${pic(t)}<b>${t.name}</b><span class="am"><img src="${t.icon}" alt="">${t.ammo}</span><span class="bars">${bars(t)}</span></button>`).join(''); const n = TOYS[cur]; $('now').innerHTML = `<b>${n.name}</b><span class="bars">${bars(n)}</span>`;
}
// each ammo picture is a real render of the thing that flies
function ammoIcons() {
  const s = new T.Scene(), c = new T.PerspectiveCamera(20,1.6,.1,50); s.background = new T.Color('#fff3d6'); s.add(new T.HemisphereLight('#fff','#d8b48a',3.2)); const l = new T.DirectionalLight('#fff',1.6); l.position.set(-2,4,3); s.add(l); gl.setPixelRatio(1); gl.setSize(128,80,false);
  for (const t of TOYS) { const g = group(); for (let i=0;i<(t.pellets||1);i++) { const m = AMMO[t.art](i); if (t.pellets) m.position.set((i%3-1)*.3+(i > 2 ? .12 : 0),(i > 2 ? -.15 : .13),0); g.add(m); } const flat = t.art === 't_disc' || t.art === 't_band', stand = t.soda; g.rotation.set(flat ? 1.05 : t.art === 't_belt' ? .5 : .12,flat ? .3 : t.art === 't_belt' ? .7 : t.pellets || stand ? 0 : -1.25,flat ? 0 : .18); const b = new T.Box3().setFromObject(g), q = b.getCenter(v3(0,0,0)), z = b.getSize(v3(0,0,0)); g.position.sub(q); const h = group(g); s.add(h); c.position.set(0,0,Math.max(z.y,z.x/1.6)*.62/Math.tan(deg(10))); gl.render(s,c); t.icon = canvas.toDataURL('image/png'); s.remove(h); }
  s.background = null; gl.setClearColor(0,0); gl.setSize(360,200,false); c.aspect = 1.8; c.updateProjectionMatrix(); // the toys themselves, seen from the side
  for (const t of TOYS) { const b = toy(t.art), up = b.bands, g = group(b.g); if (b.stock) b.stock.visible = true; b.g.position.set(0,0,0); g.rotation.set(up ? .1 : .22,up ? (b.bowTip ? 1.0 : -.3) : 1.2,0,'XYZ'); const h = group(g); s.add(h); const o = new T.Box3().setFromObject(g), q = o.getCenter(v3(0,0,0)), z = o.getSize(v3(0,0,0)); g.position.sub(q); c.position.set(0,0,Math.max(z.y,z.x/1.8)*.56/Math.tan(deg(10))+z.z*.5); gl.render(s,c); t.pic = canvas.toDataURL('image/png'); b.g.removeFromParent(); s.remove(h); }
  resize();
}
$('grid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; audio(); pick(+b.dataset.i); openPick(false); });
$('pick').addEventListener('click', e => { if (e.target === $('pick')) openPick(false); });
let relock = false;
function openPick(o) { if (o === !$('pick').hidden) return; if (cine) endCine(); panelMouse(o); letGo(true); if (o && !$('list').hidden) openList(false); $('pick').hidden = !o; if (o) { fillPicker(); const b = $('grid').children[ORDER.indexOf(cur)]; b.focus({focusVisible:!viaTouch,preventScroll:true}); b.scrollIntoView({block:'nearest'}); } else document.activeElement?.blur(); }
$('toyBtn').onclick = () => { audio(); openPick($('pick').hidden); }; $('pickX').onclick = () => openPick(false);
$('slow').onclick = e => { audio(); if (e.detail) e.currentTarget.blur(); toggleSlow(); };
let tipT = 0;
const next = d => pick(ORDER[(ORDER.indexOf(cur)+d+ORDER.length)%ORDER.length]), KEYS = '1234567890-=';
const YARD_TIP = {t_pop:'Lobs one slow shot. Out back it only goes pop. The loud version is in town.', t_sniper:'Aim to look down the scope. It is only 90 yards of lawn, so you will be fine.'};
function pick(i) { letGo(true); cur = (i+TOYS.length)%TOYS.length; zoom = 0; const t = TOYS[cur]; $('toyBtn').style.setProperty('--c',t.c); $('toyPic').innerHTML = t.pic ? pic(t) : ''; $('toyName').textContent = t.name; $('toyAmmo').textContent = t.ammo; $('tip').textContent = P && P.unit[0] === 'ft' ? (YARD_TIP[t.art] || t.tip).replace(/yards/g,'feet').replace('the far end of town','the far roof').replace('the saloon','the fence') : t.tip; $('tip').classList.remove('off'); tipT = 6; since = 9; if (window.READY) makeGun(); }
function restock() { endCine(); zy = 0; zp = P.look; followT = 0; build(); say('Fresh cardboard',1.2); }
let sayT = 0; function say(m,s = 2.6) { $('say').textContent = m; $('say').classList.add('on'); sayT = s; }
function find(id) { const f = P.finds.find(q => q[0] === id); if (!f || got()[id]) return; got()[id] = 1; store(); say('Found: '+f[1],3.2); sound('find'); pct(); }
function pct() { $('finds').textContent = `${P.finds.filter(f => got()[f[0]]).length} of ${P.finds.length} found`; }
function panelMouse(o) { if (o) { relock = locked(); if (relock) document.exitPointerLock(); } else if (relock && !viaTouch) { relock = false; grab(); } } // hand the pointer back for menus
function openList(o) {
  if (o === !$('list').hidden) return; if (o && !P) return; panelMouse(o); letGo(true); setAim(false); if (o && cine) endCine(); if (o && !$('pick').hidden) openPick(false); $('list').hidden = !o;
  if (o) { $('where').textContent = P.name; $('restock').textContent = 'Reset the '+P.the; $('close').textContent = 'Back to the '+P.the; $('ol').innerHTML = P.finds.map(f => `<li class="${got()[f[0]] ? 'got' : ''}"><b>${f[1]}</b>${f[2]}</li>`).join(''); $('close').focus({focusVisible:!viaTouch,preventScroll:true}); $('list').scrollTop = 0; } else document.activeElement?.blur();
}
$('menuBtn').onclick = () => openList(true); $('close').onclick = () => { if (performance.now()-freedAt > 250) openList(false); };
$('restock').onclick = () => { openList(false); restock(); };
$('leave').onclick = () => { relock = false; leave(); };

// ---------------------------------------------------------------- the studio's shared menus
const input = ML.input.create({
  actions:{
    look:{keys:['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'],pad:[],axis:[0,1],label:'Look around',touch:'Drag the scene'}, fire:{keys:['Space'],pad:[7,0],label:'Fire',touch:'Fire, or hold anywhere'}, sights:{keys:['KeyC'],pad:[6],label:'Aim',touch:'Aim'},
    toys:{keys:['KeyT'],pad:[2],label:'Pick a toy',touch:'Toy button'}, prev:{keys:['KeyQ'],pad:[4],label:'Last toy'}, next:{keys:['KeyE'],pad:[5],label:'Next toy'}, slow:{keys:['KeyF'],pad:[3],label:'Slow motion',touch:'Slow-mo'},
    pause:{keys:['Escape','KeyP'],pad:[9],label:'Menu',touch:'Menu'}, help:{keys:['KeyH','Slash'],pad:[8],label:'How to play'}, mute:{keys:['KeyM'],pad:[],label:'Sound on or off'},
  },
  onPause:() => { if (P && window.READY && !paused() && !NOPAUSE) openList(true); },
  onPauseKey:() => { if (!P || !window.READY || menus.top()) return; if (!$('pick').hidden) openPick(false); else if (!$('list').hidden) openList(false); else if (performance.now()-freedAt > 250) openList(true); },
});
const NOPAUSE = /test/.test(location.hash); let freedAt = -999;
const radios = (title,key,list,cur,set) => { const f = document.createElement('fieldset'); f.innerHTML = `<legend>${title}</legend>`+list.map(([v,n]) => `<label><input type="radio" name="g-${key}" value="${v}"${v === String(cur) ? ' checked' : ''}> ${n}</label>`).join(''); f.addEventListener('change',e => set(e.target.value)); return f; };
const menus = ML.menus({ input, screen:() => panel(), table:['look','sights','fire','toys','prev','next','slow','pause','help','mute'],
  help:`<p>Pick a toy and shoot whatever you like. There is no score, no timer and no wrong answer. Damage stays until you reset.</p><ul>
    <li><b>Aim</b> brings the toy up to your eye. Its sight turns yellow when the shot is lined up with something.</li><li><b>Touch:</b> move a finger to look. Tap or hold still anywhere to fire, then slide to keep aiming. A second finger fires while the first one looks.</li><li><b>Hold fire</b> with the tommy gun, rifle and water blaster to keep going.</li><li><b>The bow, slingshot and soda can</b> work the other way: hold fire to get ready, let go to shoot.</li><li>The bow and slingshot have extra beads for far shots.</li><li><b>Mouse:</b> move to look, left button fires, right button aims. Click it again to stop, or hold it. The wheel swaps toys and Esc frees the mouse.</li><li><b>Keyboard:</b> the number row picks a toy, and R twice puts everything back.</li></ul>`,
  extra:() => { const d = document.createElement('div'); d.className = 'ml-settings'; d.style.marginTop = '12px'; d.append(radios('Effects','fx',[['real','Realistic'],['card','Cardboard (lighter)']],real() ? 'real' : 'card',v => { save.fx = v; store(); }),radios('Distance haze','air',[['on','On'],['off','Off']],save.air === 'off' ? 'off' : 'on',v => { save.air = v; airShow(v === 'on'); store(); }),radios('Look speed','look',LOOK.map((l,i) => [String(i),l[0][0].toUpperCase()+l[0].slice(1)]),save.look ?? 1,v => { save.look = +v; store(); })); return d; },
  apply:() => { level(); calm = shared.reducedMotion(); }, beforeOpen:() => { if (P && !panel()) openList(true); } });
$('version').textContent = 'Version 1.1. Sounds are cut from real recordings by Joseph Sardin, BigSoundBank.com (CC0).';

// ---------------------------------------------------------------- pick a place
function fillPlaces() {
  $('cards').innerHTML = Object.values(PLACES).map(p => { const n = p.soon ? 0 : p.finds.filter(f => (save.got[p.id]||{})[f[0]]).length; return `<button type="button" data-p="${p.id}"${p.soon ? ' disabled' : ''}${(save.last || 'yard') === p.id ? ' data-ml-default' : ''}><span class="shot">${p.soon ? '<i>Wet paint</i>' : `<img src="art/p_${p.id}.webp" alt="">`}</span><b>${p.name}</b><span class="ln">${p.line}</span><span class="cnt">${p.soon ? 'Not built yet' : n === p.finds.length ? 'All '+n+' found' : n+' of '+p.finds.length+' found'}</span></button>`; }).join('');
}
$('cards').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { audio(); enter(b.dataset.p); } });
function leave() {
  endCine(); letGo(true); setAim(false); openList(false); openPick(false); if (locked()) document.exitPointerLock(); window.READY = 0; P = null; document.body.classList.remove('ready'); fillPlaces(); $('places').hidden = false; if (!viaTouch) $('cards').querySelector('[data-ml-default]')?.focus({focusVisible:false});
}
let tries = 0, iconsDone = false;
async function enter(id) {
  const me = ++tries, to = PLACES[id]; $('places').hidden = true; document.body.classList.remove('ready'); $('tip').classList.remove('off'); loadBad = 0;
  // hand back the memory of the place you left
  for (const q of Object.values(PLACES)) if (q !== to && q.art) for (const n of q.art) if (loaded[n] && !to.art.includes(n) && !SHARED.includes(n)) { delete loaded[n]; tex[n].dispose(); tex[n].image = null; tex[n].version = 0; }
  $('tip').textContent = `Painting the ${to.the}`; await fetchArt([...SHARED,...to.art],(a,b) => { if (me === tries) $('tip').textContent = `Painting the ${to.the}: ${a} of ${b}`; }); if (me !== tries) return;
  P = to; save.last = id; store(); HOME.set(...P.home); [SKYZ,SKYX] = P.sky; scene.background.set(P.bg); scene.fog.color.set(P.fog[0]); scene.fog.near = P.fog[1]; scene.fog.far = P.fog[2];
  hemi.color.set(P.hemi[0]); hemi.groundColor.set(P.hemi[1]); hemi.intensity = P.hemi[2]; sun.color.set(P.sun[0]); sun.intensity = P.sun[1]; sun.position.set(...P.sun[2]); sun.target.position.set(...P.sun[3]); const [l,r,t,b] = P.sun[4]; Object.assign(sun.shadow.camera,{left:l,right:r,top:t,bottom:b}); sun.shadow.camera.updateProjectionMatrix();
  if (!iconsDone) { iconsDone = true; for (const q of diceTex) q.needsUpdate = true; ammoIcons(); } zy = 0; zp = P.look; followT = 0; build(); window.READY = 1; document.body.classList.add('ready'); was = performance.now(); pick(cur); pct(); if (loadBad) say('A few pieces did not load. Try reloading the page.',6);
}

// ---------------------------------------------------------------- main loop
let was = performance.now();
function step(dt) { // real seconds
  if (paused()) { pads(0); return; }
  if (tipT > 0 && (tipT -= dt) <= 0) $('tip').classList.add('off');
  const sdt = dt*(cine ? cine.scale : 1); pads(cine ? 0 : dt);
  if (!cine) {
    aimStep(dt); homeCam(); const t = TOYS[cur]; since += dt;
    if (held && t.mode === 'charge') { const c0 = charge; charge = Math.min(1,charge+dt*(t.fill||1.3)); if (t.soda && Math.floor(c0*9) !== Math.floor(charge*9)) sound('slosh'); }
    if (held && t.mode === 'auto' && !t.water && since > 1/t.rate) fire();
  }
  holdGun(dt); flow(sdt); chains(sdt); moveShots(sdt); drawStream(sdt); moveBits(sdt); moveBitsAll(sdt); if (cine) runCine(dt);
  if (S.shake > 0) { S.shake = Math.max(0,S.shake-dt*1.4); const k = calm || !shared.get().shake ? 0 : S.shake**2*(cine ? .25 : .12); cam.position.x += rnd(-k,k); cam.position.y += rnd(-k,k); cam.updateMatrixWorld(); }
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on');
}
// ---------------------------------------------------------------- sights
let lit = false, far1 = 0, checkT = 0;
// where a shot really is, as an angle from the crosshair, once it has flown each distance
const DIST = [50,100,150,200,300,400,500], ladders = {};
function ladder(t, pw, tilt = 0) {
  tilt = Math.round(tilt*40)/40; const key = t.art+Math.round(pw*20)+'/'+tilt; if (ladders[key]) return ladders[key]; const sp = pace(t,pw), out = [], from = v3(0,0,0), q = {toy:t,pos:v3(0,0,0),vel:launch(t,from,v3(0,Math.sin(tilt)*300,-Math.cos(tilt)*300),sp).multiplyScalar(sp)};
  let d0 = 0, k = 0; const own = t.range*sp/t.speed; for (const D of DIST) { const u = D/3.3; if (u < own*1.08) continue; while (d0 < u && k++ < 900) { stepShot(q,1/90); q.pos.addScaledVector(q.vel,1/90); d0 = q.pos.length(); if (q.vel.z > -4) k = 900; } if (d0 < u) break; out.push({D,x:-q.pos.x/q.pos.z,y:Math.tan(Math.atan2(q.pos.y,-q.pos.z)-tilt)}); } return ladders[key] = out;
}
// fly the shot ahead of time: does it land on a cutout?
function foresee(t, pw, dir, dist) {
  const sp = pace(t,pw), pos = cam.position.clone().addScaledVector(dir,1), q = {toy:t,pos,vel:launch(t,pos,cam.position.clone().addScaledVector(dir,dist),sp).multiplyScalar(sp)}, prev = v3(0,0,0);
  for (let i=0;i<240;i++) { prev.copy(q.pos); for (let n=0;n<2;n++) { stepShot(q,1/60); q.pos.addScaledVector(q.vel,1/60); } const h = trace(prev,q.pos); if (h) return h; } return null;
}
function sight(dt) {
  const on = aiming() && !cine, t = TOYS[cur], sc = isScope(); document.body.classList.toggle('aim',on); $('cross').style.opacity = on ? 0 : 1; $('scope').style.opacity = $('sight').style.opacity = sc && !cine ? clamp(zoom*2-1,0,1) : 0; $('yd').style.opacity = on && (sc || gun.bands || t.blast) ? 1 : 0; if (!on) { lit = false; checkT = 0; return; }
  if ((checkT -= dt) > 0) return; checkT = .09; const d = aimDir(), a = cam.position, h = trace(a,a.clone().addScaledVector(d,260)); far1 = h ? h.d : 260; const w = foresee(t,t.mode === 'charge' ? Math.max(.12,charge) : 1,d,far1); lit = !!(w && (w.c || w.ball || w.tank)); $('sight').classList.toggle('lit',lit); $('yd').textContent = h && h.sky ? 'sky' : Math.round(far1*P.unit[1])+' '+P.unit[0];
}
function draw(dt = 1/60) { sight(dt); stir(dt,scene.fog.color,calm,isScope() ? zoom : 0); gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = tickN++%2 === 0; gl.render(scene,cam); } // shadows every other frame
function loop(n) { requestAnimationFrame(loop); const raw = Math.max(0,(n-was)/1000), dt = Math.min(.05,raw); was = n; if (!P || !window.READY) return; if (paused()) { step(dt); return; } pace60(raw); step(dt); draw(dt); }
resize(); viaTouch = matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('touch',viaTouch); fillPlaces();
{ const h = location.hash.slice(1).split('-'), id = h.find(q => PLACES[q] && !PLACES[q].soon) || (h[0] === 'test' ? 'west' : null); if (id) enter(id); else fetchArt(SHARED); if (h[0] !== 'test') requestAnimationFrame(loop); }
window.TEST = {airShow, ears, step, draw, get S(){return S;}, get cine(){return cine;}, get shots(){return shots;}, get cuts(){return cuts;}, W, TOYS, get FINDS(){return P.finds;}, saved:save, save:{get got(){return got();}, set got(v){save.got[P.id] = v;}, get used(){return save.used;}, set used(v){save.used = v;}}, enter, leave, menus, shared, get P(){return P;}, stats, pick, fire, press, letGo, homeCam, cam, foresee, ladder, openPick, openList, get view(){return {yaw:cam.rotation.y,pitch:cam.rotation.x,followT,fov:cam.fov};}, look(y,p){zy=y;zp=p;homeCam();holdGun(0);}, aimAt(x,y,z){const d=v3(x,y,z).sub(HOME).normalize();zy=zp=0;turn(Math.atan2(-d.x,-d.z),Math.asin(d.y));homeCam();holdGun(0);}, F, kaboom, light, shards, real, AMMO, T, gl, ammoSheet(){ const s = new T.Scene(), c = new T.PerspectiveCamera(20,16/9,.1,50); s.background = new T.Color('#e7cf9a'); s.add(new T.HemisphereLight('#fff6e4','#c9a06c',2.1)); const l = new T.DirectionalLight('#fff3da',1.7); l.position.set(-2,4,3); s.add(l); TOYS.forEach((t,i) => { const m = AMMO[t.art](0), g = group(m), bx = new T.Box3().setFromObject(m), z = bx.getSize(v3(0,0,0)), q = bx.getCenter(v3(0,0,0)); m.position.sub(q); g.rotation.set(t.art === 't_disc' ? 1.1 : t.art === 't_band' ? .9 : t.art === 't_belt' ? .5 : .15,t.art === 't_belt' ? .7 : t.soda || t.pellets || t.art === 't_disc' ? 0 : -1.1,.1); g.scale.setScalar(1.15/Math.max(z.x,z.y,z.z)); g.position.set((i%4-1.5)*1.5,(1-(i/4|0))*1.25,0); s.add(g); }); c.position.set(0,0,11.5); gl.setSize(1280,720,false); gl.render(s,c); const u = gl.domElement.toDataURL('image/png'); return u; }, get gun(){return gun;}, muzzleAt, set rmb(v){setAim(v);}, get lockBad(){return lockBad;}, get reach(){return [REACH,-.42,.7];}, locked, HOME, get aim(){return {zy,zp,zoom,held,lit,far1,charge,cur};}, set touch(v){viaTouch=v;}, toggleSlow, restock, trace, gl};
