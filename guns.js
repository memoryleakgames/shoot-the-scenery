// The toys, built as 3D cardboard: painted panels, rolled tubes, glued layers and tape.
// Toy space: -z is the way it fires, +y is up, x = 0 is the middle. sight = the point that sits on the crosshair when aiming.
import * as T from './lib/three.module.js';
import PARTS from './parts.js';
export { PARTS };
const PX = .00052, v3 = (x,y,z) => new T.Vector3(x,y,z), v2 = (x,y) => new T.Vector2(x,y);
const at = (m,x,y,z) => (m.position.set(x,y,z), m), group = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
export const PINS = ['#ffd84a','#6fcf5a','#5cb8f0'];
export function toyKit(tex) {
  const mats = {}, geos = {}, M = (key, make) => mats[key] ||= make();
  for (const n of ['_paint','_panel','_wrap','_flute','_tube']) tex[n].wrapS = tex[n].wrapT = n === '_paint' || n === '_wrap' ? T.MirroredRepeatWrapping : T.RepeatWrapping;
  const lam = o => new T.MeshLambertMaterial(o);
  const panel = c => M('p'+c, () => lam({color:c, map:tex._panel, bumpMap:tex._panel, bumpScale:.6}));
  const wrap = c => M('w'+c, () => lam({color:c, map:tex._wrap, bumpMap:tex._wrap, bumpScale:.6}));
  const paint = c => M('c'+c, () => lam({color:c, map:tex._paint}));
  const kraft = () => M('kraft', () => lam({color:'#d3a469', map:tex._tube}));
  const flute = () => M('flute', () => lam({map:tex._flute, side:T.DoubleSide}));
  const tubeMat = () => M('tube', () => lam({map:tex._tube, bumpMap:tex._tube, bumpScale:.4}));
  const dark = () => M('dark', () => lam({color:'#2a1a1c', side:T.BackSide}));
  const glow = c => new T.MeshBasicMaterial({color:c, fog:false});
  // a painted panel cut from thick board: painted sides, a worn cardboard bevel, and a painted or raw corrugated edge
  function block(name, W, {x0, y0, s = PX, raw = false, bevel = .005} = {}) {
    const key = [name,W,x0,y0,s,raw].join(); let g = geos[key];
    if (!g) {
      const d = PARTS[name], [a,b,c,e] = d.bb, pos = [], nor = [], uv = [], col = [], groups = [[],[],[],[]];
      const put = (k,p,n,t,q) => groups[k].push([p,n,t,q||[1,1,1]]);
      for (const poly of d.polys) {
        let P = poly.p.map(([u,v],i) => ({p:v2((a+u*(c-a)-x0)*s,(y0-e+v*(e-b))*s), u:v2(u,v), c:new T.Color('#'+(poly.c?.[i]||'c99c62'))})); if (T.ShapeUtils.area(P.map(q => q.p)) < 0) P.reverse(); const n = P.length;
        const seg = P.map((q,i) => { const r = P[(i+1)%n].p, l = v2(r.y-q.p.y,-(r.x-q.p.x)); return l.normalize(); }); // points outward
        const inP = P.map((q,i) => { const m = seg[i].clone().add(seg[(i+n-1)%n]); if (m.lengthSq() < .05) m.copy(seg[i]); m.normalize(); const k = Math.min(1.6,1/Math.max(.5,m.dot(seg[i]))); return q.p.clone().addScaledVector(m,-bevel*k); });
        const U = (q,r) => { const w = (c-a)*s, h = (e-b)*s; return [((q.x+x0*s)-a*s)/w,(q.y-(y0-e)*s)/h]; };
        for (const f of T.ShapeUtils.triangulateShape(inP,[])) for (const side of [-1,1]) for (const i of side < 0 ? f : [f[0],f[2],f[1]]) put(0,[side*W/2,inP[i].y,inP[i].x],[side,0,0],U(inP[i]));
        let run = 0; for (let i=0;i<n;i++) {
          const j = (i+1)%n, A = P[i], B = P[j], L = A.p.distanceTo(B.p), nn = k => { const m = seg[k].clone(), o = seg[(k+n-1)%n]; return m.dot(o) > .75 ? m.add(o).normalize() : null; }, nA = nn(i)||seg[i], nB = nn(j)||seg[i], x = W/2-bevel;
          const quad = (k,V) => { for (const q of [0,1,2,0,2,3]) put(k,...V[q]); };
          const C = q => [q.c.r,q.c.g,q.c.b], tu = r => raw ? r/.12 : r/.34, tv = z => raw ? (z+W/2)/.06 : (z+W/2)/.34;
          quad(raw ? 1 : 2,[[[-x,A.p.y,A.p.x],[0,nA.y,nA.x],[tu(run),tv(-x)],raw ? null : C(A)],[[x,A.p.y,A.p.x],[0,nA.y,nA.x],[tu(run),tv(x)],raw ? null : C(A)],[[x,B.p.y,B.p.x],[0,nB.y,nB.x],[tu(run+L),tv(x)],raw ? null : C(B)],[[-x,B.p.y,B.p.x],[0,nB.y,nB.x],[tu(run+L),tv(-x)],raw ? null : C(B)]]);
          for (const z of [-1,1]) { const V = [[[z*x,A.p.y,A.p.x],[z*.7,nA.y*.7,nA.x*.7],[run/.2,0]],[[z*x,B.p.y,B.p.x],[z*.7,nB.y*.7,nB.x*.7],[(run+L)/.2,0]],[[z*W/2,inP[j].y,inP[j].x],[z*.7,nB.y*.7,nB.x*.7],[(run+L)/.2,.05]],[[z*W/2,inP[i].y,inP[i].x],[z*.7,nA.y*.7,nA.x*.7],[run/.2,.05]]]; quad(3,z > 0 ? V : [V[1],V[0],V[3],V[2]]); }
          run += L;
        }
      }
      function flush() { g = new T.BufferGeometry(); let k0 = 0; groups.forEach((v,i) => { for (const [p,n,t,q] of v) { pos.push(...p); nor.push(...n); uv.push(...t); col.push(...q); } g.addGroup(k0,v.length,i); k0 += v.length; }); for (const [k,v,z] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]]) g.setAttribute(k,new T.Float32BufferAttribute(v,z)); }
      flush(); geos[key] = g;
    }
    return new T.Mesh(g,[M('f'+name, () => lam({map:tex[name], bumpMap:tex[name], bumpScale:.5})), flute(), M('edge', () => lam({map:tex._paint, vertexColors:true, side:T.DoubleSide})), M('bev', () => lam({color:'#c08a4e', side:T.DoubleSide}))]);
  }
  const bx = (w,h,d,c) => new T.Mesh(new T.BoxGeometry(w,h,d),panel(c));
  const rod = (r,L,c,r2 = r) => { const m = new T.Mesh(new T.CylinderGeometry(r2,r,L,14),paint(c)); return m; };
  const bead = (r,c) => new T.Mesh(new T.SphereGeometry(r,14,10),paint(c));
  // a rolled tube along z, from za (back) to zb (front), hollow at the ends
  function tube(r, za, zb, m, {t = .007, rf = r, y = 0, x = 0} = {}) {
    const L = Math.abs(zb-za), g = group(), o = new T.CylinderGeometry(rf,r,L,22,1,true), q = new T.CylinderGeometry(rf-t,r-t,L,22,1,true); for (const k of [o,q]) k.rotateX(-Math.PI/2);
    const u = o.attributes.uv; if (m === tubeMat()) for (let i=0;i<u.count;i++) u.setXY(i,u.getX(i)*1.2,u.getY(i)*L/.28); g.add(new T.Mesh(o,m), new T.Mesh(q,dark()));
    for (const [z,R] of [[za,r],[zb,rf]]) { const f = new T.RingGeometry(R-t,R,22), w = f.attributes.uv, p = f.attributes.position; for (let i=0;i<w.count;i++) { const a = Math.atan2(p.getY(i),p.getX(i)); w.setXY(i,a/Math.PI*2,(Math.hypot(p.getX(i),p.getY(i))-R+t)/t*.5); } g.add(at(new T.Mesh(f,flute()),0,0,z-(za+zb)/2)); }
    return at(g,x,y,(za+zb)/2);
  }
  const ring = (r,t,c,seg = 28) => new T.Mesh(new T.TorusGeometry(r,t,8,seg),paint(c));
  const plate = (n,w,z,y,h = w*.75) => { const m = new T.Mesh(new T.PlaneGeometry(w,h),M('f'+n, () => lam({map:tex[n]}))); return at(m,0,y,z); };
  const screwed = (...a) => a; void screwed;
  const tapeBand = (w,h,d,z,y) => at(bx(w,h,d,'#efe4c6'),0,y,z);

  const BUILD = {
    pistol() {
      const o = {x0:760,y0:200}, g = group(block('g_pistol_body',.13,o), block('g_pistol_grip',.095,{...o,raw:true}), block('g_pistol_guard',.03,o)), slide = group();
      g.add(tube(.044,-.26,-.36,wrap('#f4ead2')), tube(.057,-.352,-.4,wrap('#e8432e'),{t:.016}), tapeBand(.138,.125,.03,-.225,0));
      slide.add(at(bx(.086,.014,.36,'#f2b01e'),0,.054,-.085)); for (const x of [-1,1]) slide.add(at(bx(.016,.032,.022,'#2b2b38'),x*.021,.077,.07), at(bead(.0055,'#fffaf0'),x*.021,.082,.083));
      const tip = bead(.0075,'#ff5a2e'); slide.add(at(bx(.013,.03,.018,'#2b2b38'),0,.073,-.245), at(tip,0,.089,-.236)); g.add(slide, plate('g_pistol_back',.1,.1125,-.012,.066));
      const load = group(); return {g, tip, tips:tip, load, sight:v3(0,.089,0), muzzle:v3(0,0,-.41), ads:-.7, loadAt:v3(0,0,-.385), loadK:.32, anim:k => { slide.position.z = k*.05; }};
    },
    six() {
      const o = {x0:830,y0:225}, g = group(block('g_six_body',.16,o), block('g_six_grip',.1,{...o,raw:true}), block('g_six_guard',.03,o)), spin = group(), C = ['#e8432e','#ffd23f','#4f9a4a','#4fa3d8','#ff8b3d','#8e5bb5'], muzzles = [];
      for (let i=0;i<6;i++) { const a = i*Math.PI/3+Math.PI/6, x = Math.cos(a)*.056, y = Math.sin(a)*.056; spin.add(tube(.0285,-.2,-.43,wrap(C[i]),{x,y})); muzzles.push(v3(x,y,-.44)); }
      spin.add(tube(.092,-.25,-.275,wrap('#f4ead2'),{t:.01}), tube(.092,-.36,-.385,wrap('#f4ead2'),{t:.01})); g.add(spin, at(bx(.022,.014,.36,'#2b2b38'),0,.1,-.24), at(bx(.12,.016,.2,'#f2b01e'),0,.086,-.06));
      const tip = bead(.0115,'#ff5a2e'); g.add(at(tip,0,.117,-.405)); for (const x of [-1,1]) g.add(at(bx(.02,.022,.02,'#2b2b38'),x*.024,.104,.02)); g.add(plate('g_six_back',.11,.0965,-.01));
      return {g, tip, sight:v3(0,.117,0), muzzle:v3(0,0,-.44), muzzles, ads:-.7, loadK:.17, turns:0, anim(k,dt) { const want = this.turns*Math.PI/3; spin.rotation.z += (want-spin.rotation.z)*Math.min(1,dt*14); }};
    },
    belt() { // a tommy gun: drum, front grip, cooling fins
      const o = {x0:1000,y0:270}, stock = block('g_tommy_stock',.075,o), g = group(block('g_tommy_body',.12,o), block('g_tommy_fore',.07,{...o,raw:true}), block('g_tommy_grip',.09,{...o,raw:true}), block('g_tommy_guard',.03,o), stock), drum = group();
      g.add(tube(.026,-.33,-.53,wrap('#b9bec4')), tube(.034,-.52,-.59,wrap('#e8432e'),{t:.012})); for (let i=0;i<8;i++) g.add(at(ring(.03,.005,'#2b2b38'),0,0,-.36-i*.02));
      const c = new T.Mesh(new T.CylinderGeometry(.12,.12,.1,30,1,true),wrap('#f2b01e')); c.rotation.z = Math.PI/2; drum.add(c); for (const s of [-1,1]) { const m = new T.Mesh(new T.CircleGeometry(.12,30),M('fg_belt_drum', () => lam({map:tex.g_belt_drum}))); m.rotation.y = s*Math.PI/2; drum.add(at(m,s*.0505,0,0)); } g.add(at(drum,0,-.165,-.15));
      const Y = .088, tip = bead(.0068,'#ff5a2e'); g.add(at(bx(.05,.02,.05,'#2b2b38'),0,.045,.02)); for (const x of [-1,1]) g.add(at(bx(.017,.036,.016,'#2b2b38'),x*.0215,Y-.008,.02)); g.add(at(bx(.01,.06,.016,'#2b2b38'),0,Y-.036,-.5), at(tip,0,Y,-.497), at(rod(.012,.03,'#b9bec4'),0,.06,-.12), plate('g_tommy_back',.084,.082,-.012,.058));
      return {g, tip, stock, sight:v3(0,Y,0), muzzle:v3(0,0,-.6), ads:-.6, anim(k,dt) { drum.rotation.x -= k*dt*16; }};
    },
    rifle() {
      const o = {x0:1030,y0:290}, stock = block('g_rifle_stock',.07,o), g = group(block('g_rifle_body',.1,o), block('g_rifle_fore',.085,o), block('g_rifle_mag',.06,o), block('g_rifle_grip',.08,{...o,raw:true}), block('g_rifle_guard',.028,o), stock);
      g.add(tube(.02,-.4,-.5,wrap('#b9bec4')), tube(.03,-.485,-.56,wrap('#f07a2e'),{t:.012}), at(bx(.045,.014,.46,'#2b2b38'),0,.047,-.17)); for (let i=0;i<11;i++) g.add(at(bx(.047,.01,.016,'#2b2b38'),0,.056,.03-i*.04));
      const Y = .112; for (const [w,h,x,y] of [[.098,.011,0,.066],[.011,.086,-.0435,Y],[.011,.086,.0435,Y],[.098,.011,0,.157]]) g.add(at(bx(w,h,.045,'#2b2b38'),x,y,-.07));
      const glass = new T.Mesh(new T.PlaneGeometry(.076,.08),new T.MeshBasicMaterial({color:'#8fe0d8',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})), tip = new T.Mesh(new T.CircleGeometry(.0032,16),glow('#ff2a2a')), halo = new T.Mesh(new T.CircleGeometry(.0072,18),new T.MeshBasicMaterial({color:'#ff2a2a',transparent:true,opacity:.3,depthWrite:false,fog:false}));
      const bolt = at(bx(.018,.018,.03,'#b9bec4'),.056,.012,-.02); g.add(bolt, at(glass,0,Y,-.07), at(halo,0,Y,-.068), at(tip,0,Y,-.067), plate('g_rifle_back',.08,.108,-.01,.06));
      return {g, tip, stock, sight:v3(0,Y,0), muzzle:v3(0,0,-.57), ads:-.56, anim(k) { bolt.position.z = -.02+k*.08; }};
    },
    pop() { // the launcher
      const o = {x0:900,y0:290}, stock = block('g_pop_stock',.07,o), Y = .05, g = group(block('g_pop_body',.1,o), block('g_pop_fore',.1,o), block('g_pop_grip',.09,{...o,raw:true}), block('g_pop_guard',.028,o), stock);
      g.add(tube(.085,.06,-.36,wrap('#e98ab0'),{y:Y,t:.01}), tube(.098,-.33,-.41,wrap('#f2b01e'),{y:Y,t:.022}), tube(.092,.075,.03,wrap('#2b2b38'),{y:Y,t:.016}), tube(.09,-.1,-.13,wrap('#f4ead2'),{y:Y,t:.01}));
      const cap = new T.Mesh(new T.CircleGeometry(.08,26),lam({color:'#8a3a4a'})); g.add(at(cap,0,Y,.07), plate('g_pop_back',.1,.0765,Y-.002,.073));
      const S = .215, tip = bead(.0068,'#ff5a2e'); for (const x of [-1,1]) g.add(at(bx(.009,.12,.014,'#2b2b38'),x*.036,.195,-.2)); for (const y of [.14,.17,.25]) g.add(at(bx(.08,.007,.012,'#2b2b38'),0,y,-.2)); g.add(at(rod(.0026,.045,'#2b2b38'),0,S-.024,-.2), at(tip,0,S,-.198));
      return {g, tip, stock, sight:v3(0,S,0), muzzle:v3(0,Y,-.42), ads:-.62, loadAt:v3(0,Y,-.36), loadK:.24, anim() {}};
    },
    soda() { // no trigger. Hold to shake, let go to throw. The pull tab is the sight.
      const can = group(), g = group(can), body = new T.Mesh(new T.CylinderGeometry(.066,.066,.2,30,1,true),M('fg_soda_label', () => lam({map:tex.g_soda_label}))); body.rotation.y = -1.5; const tin = '#c9ccd4';
      can.add(body, at(new T.Mesh(new T.CylinderGeometry(.054,.066,.018,30),paint(tin)),0,.109,0), at(new T.Mesh(new T.CylinderGeometry(.066,.052,.018,30),paint(tin)),0,-.109,0), (() => { const r = ring(.054,.004,tin); r.rotation.x = Math.PI/2; return at(r,0,.118,0); })());
      const Y = .158, tip = bead(.0042,'#ff5a2e'); can.add(at(ring(.027,.0055,'#e8432e'),0,Y,0), at(bx(.018,.02,.007,'#e8432e'),0,.122,0), at(rod(.0022,.024,'#2b2b38'),0,Y-.014,0), at(tip,0,Y,.002));
      return {g, tip, load:can, sight:v3(0,Y,0), muzzle:v3(0,0,-.03), ads:-.62, hip:v3(.2,-.17,-.66), yaw:.3, anim(k,dt,s,c,t) { const a = c > 0 ? .3+.7*c : 0; can.position.y = Math.sin(t*46)*.012*a; can.rotation.z = Math.sin(t*39)*.07*a; }};
    },
    sniper() {
      const o = {x0:1120,y0:270}, stock = block('g_sniper_stock',.075,o), g = group(stock, block('g_sniper_body',.115,o), block('g_sniper_grip',.095,{...o,raw:true}), block('g_sniper_guard',.03,o), block('g_sniper_mag',.07,o)), bolt = group();
      g.add(tube(.034,-.28,-.36,wrap('#f4ead2')), tube(.026,-.36,-.74,M('stripe', () => lam({map:this.stripes}))), tube(.04,-.72,-.78,wrap('#e8432e'),{t:.014}), tapeBand(.123,.105,.03,-.2,0));
      g.add(tube(.038,.07,-.2,tubeMat(),{y:.125}), tube(.038,-.2,-.27,tubeMat(),{y:.125,rf:.053}), tube(.046,.115,.06,wrap('#2b2b38'),{y:.125}), at(new T.Mesh(new T.CircleGeometry(.036,22),lam({color:'#8fd6ee',emissive:'#2a5a70'})),0,.125,.1)); for (const z of [-.15,.02]) g.add(tube(.045,z+.013,z-.013,wrap('#f4ead2'),{y:.125}), at(bx(.036,.05,.026,'#f4ead2'),0,.066,z));
      g.add(at(rod(.012,.03,'#e8432e'),0,.172,-.06)); bolt.add((() => { const r = rod(.009,.07,'#c9ccd0'); r.rotation.z = Math.PI/2; return at(r,.085,.02,.03); })(), at(bead(.018,'#f2b01e'),.125,.02,.03)); g.add(bolt, plate('g_sniper_back',.086,.1225,-.018,.062));
      return {g, stock, sight:v3(0,.125,0), muzzle:v3(0,0,-.79), ads:-.42, loadAt:v3(0,0,-.755), loadK:.24, anim(k) { bolt.position.z = k*.08; }};
    },
    disc() {
      const o = {x0:840,y0:240}, g = group(block('g_disc_body',.13,o), block('g_disc_grip',.1,{...o,raw:true}), block('g_disc_guard',.03,o)), stack = group(), Z = -.19;
      const dish = (r,h,y,c) => at(new T.Mesh(new T.CylinderGeometry(r,r,h,34),[wrap(c),paint(c),paint(c)]),0,y,Z); g.add(dish(.19,.016,.026,'#f4ead2'), dish(.19,.012,.062,'#f2b01e'));
      for (const a of [.75,2.4,3.9,5.5]) g.add(at(bx(.022,.03,.022,'#2b2b38'),Math.cos(a)*.17,.045,Z+Math.sin(a)*.17));
      for (let i=0;i<5;i++) { const d = new T.Mesh(new T.CylinderGeometry(.165,.165,.007,36),[paint(['#dfe6ea','#ffe08a','#f0b7d2','#8fd0dc','#dfe6ea'][i]),this.disc,this.disc]); d.rotation.y = i*1.3; stack.add(at(d,(i%2-.5)*.008,.076+i*.0125,0)); } g.add(at(stack,0,0,Z), at(rod(.02,.09,'#8f979b'),0,.105,Z), at(bead(.024,'#e8432e'),0,.152,Z));
      g.add(at(bx(.09,.05,.03,'#8e5bb5'),0,.034,-.385)); const tip = bead(.007,'#ff5a2e'); g.add(at(bx(.012,.155,.014,'#2b2b38'),0,.12,-.385), at(tip,0,.2,-.38)); // front post
      const hoop = ring(.034,.0065,'#2b2b38'); g.add(at(hoop,0,.2,.05), at(bx(.012,.14,.02,'#2b2b38'),0,.098,.05), at(bx(.1,.016,.09,'#8e5bb5'),0,.022,.045), plate('g_disc_back',.074,.0945,-.032,.05));
      return {g, tip, sight:v3(0,.2,0), muzzle:v3(0,.045,-.41), ads:-.62, anim(k,dt) { stack.children[4].rotation.y += dt*(1+k*40); }};
    },
    band() {
      const o = {x0:900,y0:186}, g = group(block('g_band_body',.045,o), block('g_band_grip',.09,{...o,raw:true}), block('g_band_guard',.028,o)), W = '#d9b27a', loops = group();
      for (const s of [-1,1]) { const m = bx(.022,.085,.03,W); m.rotation.set(-.35,0,-s*.3); g.add(at(m,s*.024,.058,.045)); } const sp = ring(.017,.005,'#aeb6ba',18); sp.rotation.y = Math.PI/2; g.add(at(sp,0,.052,.05), tapeBand(.053,.066,.03,-.3,0), tapeBand(.053,.066,.03,-.08,0));
      const tip = bead(.0105,'#4fa3d8'); g.add(at(rod(.0045,.06,'#c9ccd0'),0,.055,-.415), at(tip,0,.094,-.415), at(bx(.02,.012,.03,W),0,.034,-.415));
      for (const [y,c] of [[.044,'#e33d4e'],[.055,'#4f9a4a'],[.066,'#ffd23f']]) { const r = new T.Mesh(new T.TorusGeometry(.222,.004,6,40),paint(c)); r.rotation.x = Math.PI/2; r.scale.set(.07,1,1); loops.add(at(r,0,y,-.195)); } g.add(loops);
      return {g, tip, sight:v3(0,.094,0), muzzle:v3(0,.066,-.43), ads:-.6, anim(k,dt,since) { loops.children[2].visible = since > .22; }};
    },
    water() {
      const o = {x0:950,y0:380}, g = group(block('g_water_body',.14,o), block('g_water_grip',.1,{...o,raw:true}), block('g_water_guard',.03,o)), Z = -.13, Y = .135;
      const glass = new T.Mesh(new T.CapsuleGeometry(.082,.15,8,24),new T.MeshPhongMaterial({color:'#8fe0f7',transparent:true,opacity:.16,shininess:90,depthWrite:false})), water = new T.Mesh(new T.CapsuleGeometry(.075,.14,8,24),new T.MeshLambertMaterial({color:'#3fa9dc',transparent:true,opacity:.26,depthWrite:false})); for (const m of [glass,water]) m.rotation.x = Math.PI/2;
      let turnG = 1; const gary = block('g_gary',.014,{x0:250,y0:170,s:.00027}); g.add(at(gary,0,Y,Z), at(water,0,Y-.004,Z), at(glass,0,Y,Z)); for (const z of [Z-.09,Z+.09]) g.add(tube(.088,z+.012,z-.012,wrap('#f2b01e'),{y:Y,t:.008})); g.add(at(rod(.026,.03,'#e8432e'),0,Y+.09,Z));
      g.add(tube(.036,-.3,-.45,wrap('#f2b01e')), tube(.05,-.44,-.5,wrap('#e8432e'),{rf:.034,t:.014}), tube(.03,-.16,-.42,tubeMat(),{y:-.082}), tube(.04,-.3,-.4,wrap('#e8432e'),{y:-.082}));
      const top = .272, tip = bead(.0055,'#ff5a2e'); for (const r of [.046,.024]) g.add(at(ring(r,.0036,'#2b2b38',30),0,top,-.2)); for (const a of [0,Math.PI/2]) for (const s of [-1,1]) { const m = bx(.022,.005,.005,'#2b2b38'); m.rotation.z = a; g.add(at(m,Math.cos(a)*s*.035,top+Math.sin(a)*s*.035,-.2)); } g.add(at(bx(.012,.014,.03,'#2b2b38'),0,.221,-.2), at(tip,0,top,-.199)); // spider web sight
      g.add(plate('g_water_back',.088,.0915,-.004,.06)); return {g, tip, sight:v3(0,top,0), muzzle:v3(0,0,-.51), ads:-.62, anim(k,dt,s,c,t) { const d = Math.cos(t*.8) > 0 ? 1 : -1; turnG += (d-turnG)*Math.min(1,dt*6); gary.position.set(Math.sin(t*.8)*.02,Y+Math.sin(t*2.3)*.01+k*.01,Z+.05); gary.rotation.set(0,-Math.PI/2*turnG+Math.sin(t*7)*.12,0); }};
    },
    sling() {
      const f = block('g_sling_fork',.06,{x0:450,y0:200,s:.00046}), k = group(f), g = group(k); k.rotation.y = Math.PI/2;
      const bands = [-1,1].map(s => { const r = new T.Mesh(new T.CylinderGeometry(1,1,1,10),paint('#e33d4e')); g.add(r, at(bx(.062,.034,.072,'#e8432e'),s*.132,.0,0), at(bx(.066,.012,.076,'#f4ead2'),s*.132,-.026,0)); return {r, a:v3(s*.125,.0,.04), w:.0085}; });
      const wire = rod(.0022,.25,'#fffaf0'); wire.rotation.z = Math.PI/2; const tip = bead(.0085,'#ff5a2e'); g.add(at(wire,0,.026,0), at(tip,0,.026,.002));
      const load = group(new T.Mesh(new T.SphereGeometry(.045,20,14),this.swirl), at(bx(.07,.04,.012,'#7a3b2e'),0,-.012,.045)); g.add(load);
      return {g, tip, sight:v3(0,.026,0), pinZ:0, bands, load, hand:1, rest:v3(0,-.06,.09), pull:v3(0,-.05,.2), ads:-.62, hip:v3(.16,-.13,-.72), yaw:0};
    },
    bow() {
      const f = block('g_bow_limb',.05,{x0:900,y0:160,s:.00054,raw:true}), k = group(f), g = group(k), X = .078; k.rotation.x = -Math.PI/2; k.position.x = X;
      const bands = [-1,1].map(s => { const r = new T.Mesh(new T.CylinderGeometry(1,1,1,8),paint('#fffaf0')); g.add(r, at(ring(.018,.006,'#f2b01e',16),X,s*.452,.152)); return {r, a:v3(X,s*.452,.155), w:.0032}; });
      // tape that really goes around the limbs, and a laced grip
      const band = (y,l,z,d,c,r = 0,w = .057) => { const b = at(new T.Mesh(new T.BoxGeometry(w,l,d),wrap(c)),X,y,z); b.rotation.x = r; g.add(b); return b; };
      band(0,.148,-.005,.066,'#8a3a4a',0,.062); for (const s of [-1,1]) { band(s*.087,.028,-.009,.07,'#f2b01e',s*.06); band(s*.123,.036,-.016,.066,'#1f8a86',s*.02); band(s*.2,.028,-.014,.052,'#e8432e',-s*.3); band(s*.066,.008,-.006,.069,'#2b2b38',0,.065); }
      for (let i=0;i<5;i++) for (const s of [-1,1]) { const c = at(bx(.034,.0045,.004,'#f4ead2'),X,-.05+i*.025,.0295); c.rotation.z = s*.6; g.add(c); }
      const y = .13, hoop = ring(.05,.006,'#2b2b38',30), tip = bead(.0042,'#ff3d3d'); g.add(at(hoop,0,y,-.05), at(bx(.04,.012,.014,'#2b2b38'),.072,y,-.05), at(tip,0,y,-.05), at(bx(.04,.0035,.0035,'#c9ccd0'),.026,y,-.05)); g.add(at(bx(.07,.012,.05,'#2b2b38'),.036,-.022,-.03));
      const a = this.arrow(); a.scale.setScalar(.34); a.rotation.y = Math.PI; const load = group(at(a,0,0,-.47)); g.add(load);
      return {g, tip, sight:v3(0,y,0), pinZ:-.05, pinX:.026, bands, load, bowTip:-.49, rest:v3(.012,.0,.155), pull:v3(0,0,.25), ads:-.62, hip:v3(.17,-.1,-.72), yaw:.1, roll:-.07};
    },
  };
  return {build(name, extra) { const b = BUILD[name].call(extra); b.name = name; return b; }, paint, bead, bx, at};
}
