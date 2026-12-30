// The backyard range: a clear lane, three paper targets, a fence that keeps score, and a few things somebody dragged outside to shoot at.
import * as T from './lib/three.module.js';
import {balls} from './balls.js';
export const NAMES = ['ytarget1','ytarget2','ytarget3','ytree','ytuft','b_soccer','b_basket','b_tennis','b_beach','b_foot','b_bowl','_lawn','_ysky','_yfeet'];
export const FINDS = [
  ['bulls','Good for the fridge','Hit the yellow middle of all three paper targets.'],
  ['bar','Over the bar','Send a swing all the way around. Everybody\'s cousin did it once.'],
  ['ball','Can we have our ball back?','Knock a ball over the fence.'],
  ['air','Keep it up','Hit a ball, then hit it again before it lands.'],
  ['bowl','Gutter ball','Get the bowling ball off the table.'],
];
const WOOD = '#c98f5a', PALE = '#dcae74', DARK = '#9a6a48', RED = '#d9493a', TEAL = '#2f9a94', NAVY = '#4a5672';
const FX = 19.5, FZ = -22, FH = 6.7, TOP = 4.7, L = 3.35, SX = -9.6, SZ = -13; // fence, its height, swing bar, rope length, where the swings hang
let c, S, swings;
const X1 = new T.Vector3(1,0,0);
export function build(ctx) {
  c = ctx; S = c.S; const {W, cut, stage, tex, v3, cutGeo, sound, sky} = c; swings = []; S.bulls = new Set();
  const board = (k,w,h,d,x,y,z,o) => W.add(k,w,h,d,x,y,z,o);
  tex._lawn.repeat.set(17,15); const gd = new T.Mesh(new T.PlaneGeometry(150,130),new T.MeshLambertMaterial({map:tex._lawn})); gd.rotation.x = -Math.PI/2; gd.position.set(0,0,-40); gd.receiveShadow = true; gd.renderOrder = 2; stage.add(gd);
  sky(tex._ysky,6,520,150,53);
  // only treetops back there
  for (const [x,z,h] of [[-19,-30,12.6],[-3.5,-34,12.2],[13,-31,13.4],[-31,-19,13],[31,-13,12.4]]) cut('ytree',h,x,0,z,{kind:'fixed',plain:1,mass:99,ry:Math.abs(x) > 24 ? -Math.sign(x)*.9 : 0});

  // the fence. It takes holes and nothing else, so it shows how each toy spreads
  const run = (n,at,ry) => { for (let i=0;i<n;i++) { const [x,z] = at(i+.5), h = FH+(i*37%5)*.05; board('wood',1.485,h,.12,x,h/2,z,{color:[WOOD,PALE,WOOD,DARK,PALE][(i*7)%5],rot:[0,ry,0],tough:1}); }
    const [x,z] = at(n/2); for (const y of [1.15,FH-1.15]) board('wood',n*1.5,.24,.12,x+Math.sin(ry)*.12,y,z+Math.cos(ry)*.12,{color:DARK,rot:[0,ry,0],tough:1}); };
  run(26,i => [-FX+i*1.5,FZ],0); for (const s of [-1,1]) run(18,i => [s*FX,FZ+i*1.5],-s*Math.PI/2);

  // paper targets, each on two stakes with its distance on tape. The yellow middle is [across, up, size] as a share of the height
  const target = (i,x,z,[u,v,r]) => { const h = 2.3, y0 = 1.02, w = cutGeo('ytarget'+i,h,'top').w; for (const s of [-1,1]) board('wood',.15,y0+h+.2,.13,x+s*w*.36,(y0+h+.2)/2,z-.14,{color:WOOD,tough:2}); for (const y of [y0+h+.02,y0+.05]) board('wood',w+.12,.17,.1,x,y,z-.05,{color:DARK,tough:2});
    const q = cut('ytarget'+i,h,x,y0+h,z+.06,{kind:'hang',mass:2.6,plain:1,limit:.12,hit:(p,lx,ly) => { const cx = u*h, cy = q.g.y0+v*h; if (p.toy.water || Math.hypot(lx-cx,ly-cy) > r*h) return; if (!S.bulls.has(i)) { S.bulls.add(i); sound('bell'); c.say(S.bulls.size < 3 ? `Bullseye. ${S.bulls.size} of 3.` : 'Bullseye. That is all three.',2); } if (S.bulls.size > 2) c.find('bulls'); }});
    const g = new T.PlaneGeometry(1.2,.6), m = new T.Mesh(g,new T.MeshLambertMaterial({map:tex._yfeet})); g.attributes.uv.array.forEach((v,k,a) => { if (k%2 === 0) a[k] = (v+i-1)/3; }); m.position.set(x,.62,z+.07); m.rotation.z = [.03,-.035,.02][i-1]; stage.add(m); };
  target(1,-1.75,-4.15,[.012,.588,.074]); target(2,1.7,-10.25,[-.025,.385,.058]); target(3,-1.1,-16.35,[-.01,.507,.08]);

  // the swing set, by a dad with a free Saturday
  const w = 3.4, o = {grp:'swing'}, bar = [];
  for (const s of [-1,1]) for (const k of [-1,1]) bar.push(board('paint',.24,5.15,.24,SX+s*(w+.25),2.42,SZ+k*1.08,{...o,color:k > 0 ? RED : '#a83a34',rot:[-k*.43,0,0],hp:3.4,stub:1}));
  for (const s of [-1,1]) board('paint',.16,.16,1.55,SX+s*(w+.25),1.75,SZ,{...o,color:TEAL,on:[bar[s < 0 ? 0 : 2],bar[s < 0 ? 1 : 3]]});
  const top = board('paint',w*2+1.1,.3,.3,SX,TOP+.05,SZ,{...o,color:TEAL,on:bar,needs:2,hp:5.5});
  for (const s of [-1,1]) board('rope',.42,.36,.42,SX+s*(w+.25),TOP+.02,SZ,{...o,color:'#efe2c6',panel:1,on:[top],ghost:1});
  for (const s of [-1,1]) { const q = {x:SX+s*1.72,a:.05*s,v:0,ph:s,turn:0}, so = {grp:'swing',on:[top]};
    q.seat = board('planks',1.75,.13,.62,q.x,TOP-L,SZ,{...so,color:PALE,hp:1e9,struck:(dir,k) => { q.v += (dir.z*Math.cos(q.a)+dir.y*Math.sin(q.a))*Math.min(3,.35+k*.62); sound('knock'); }}); q.seat.move = v3(0,0,0);
    q.ropes = [-1,1].map(e => board('rope',.075,L,.075,q.x+e*.78,TOP-L/2,SZ,{...so,color:'#f0d9a8',ghost:1})); swings.push(q); }

  // a table and two chairs from the garage
  const tx = 8, tz = -11, t = {grp:'table'}, ty = 1.42, legs = []; for (const s of [-1,1]) for (const k of [-1,1]) legs.push(board('paint',.17,1.62,.17,tx+s*1.15,.72,tz+k*.1,{...t,color:TEAL,rot:[k*.62,0,0],hp:1.7,stub:0}));
  for (let i=0;i<4;i++) board('wood',3.5,.13,.42,tx,ty,tz-.66+i*.44,{...t,color:i%2 ? PALE : WOOD,on:legs,needs:3,hp:2.1});
  const chair = (x,z,ry,col,g) => { const m = new T.Matrix4().makeRotationY(ry).setPosition(x,0,z), k = {grp:g,frame:m,color:col}, l = [-1,1].map(s => board('paint',.14,1.5,.16,s*.62,.72,.42,{...k,hp:1.2})), b = [-1,1].map(s => board('paint',.14,2.3,.16,s*.62,1.1,-.48,{...k,rot:[-.16,0,0],hp:1.4})), a = [...l,...b];
    board('planks',1.4,.12,1.1,0,.86,0,{...k,panel:1,on:a,needs:2,hp:1.6}); for (let i=0;i<3;i++) board('paint',1.3,.27,.09,0,1.32+i*.36,-.53-i*.055,{...k,rot:[-.16,0,(i-1)*.012],on:b,hp:.9}); for (const [i,s] of [[0,-1],[1,1]]) board('paint',.2,.09,1.15,s*.62,1.42,-.04,{...k,on:[a[i],a[i+2]],hp:.9}); return v3(0,.93,.1).applyMatrix4(m); };
  const seat = chair(4.6,-11.8,1.2,RED,'ch1'); chair(11.6,-12.2,-.5,NAVY,'ch2');

  // the balls. Nothing breaks them
  const B = S.balls = balls({W, stage, material:n => c.inked({map:tex[n]},'vec3(.009,.006,.011)'), sound, yard:{x:FX-.1,z:FZ+.18,near:2.6,h:FH}, out:(b,back) => { if (!back) { c.find('ball'); return; } sound('toss'); c.quip(['Someone over there said "heads up."','It came back. Nobody said anything.','That is the third one this week.']); }});
  S.bowl = B.add('Bowling ball','b_bowl',tx-.75,ty+.065,tz+.05,{r:.52,mass:7,bounce:.12,drag:.6,turn:[.5,.2,0]});
  B.add('Tennis ball','b_tennis',tx+.85,ty+.065,tz+.2,{r:.27,mass:.38,bounce:.68,drag:.6,turn:[.4,.3,.2]});
  B.add('Soccer ball','b_soccer',seat.x,seat.y,seat.z,{r:.5,mass:.8,bounce:.6,drag:.45,turn:[.3,.2,0]});
  const f = B.add('Football','b_foot',4.4,0,-7,{r:.37,mass:.75,bounce:.5,drag:1,long:1.62,turn:[0,.5,1.5708]}); f.pos.y = f.r; f.home.y = f.r;
  B.add('Beach ball','b_beach',-5.4,0,-7.6,{r:.86,mass:.5,bounce:.62,drag:.7,air:.55,turn:[.7,.3,.5]});
  const k = B.add('Basketball','b_basket',swings[1].x,TOP-L,SZ,{r:.55,mass:.95,bounce:.72,drag:.4,turn:[.35,.5,.2]}); k.ride = {board:swings[1].seat,x:0};

  // tufts of grass, one draw call for the lot
  let s = 11; const R = (a,b) => { s = (s*16807)%2147483647; return a+(b-a)*s/2147483647; }, g = cutGeo('ytuft',1,'base').face, gr = new T.InstancedMesh(g,new T.MeshLambertMaterial({map:tex.ytuft,side:T.DoubleSide}),84), M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler();
  for (let i=0;i<84;i++) { const edge = i < 58, x = edge ? R(-19,19) : R(4,16)*(i%2 ? 1 : -1), z = edge ? FZ+R(.35,.9) : R(-20,-3), k = edge ? R(.4,.85) : R(.22,.4); E.set(0,R(-.5,.5),R(-.08,.08)); gr.setMatrixAt(i,M.compose(v3(x,-.02,z),q.setFromEuler(E),v3(k*R(.9,1.3),k,k))); } gr.receiveShadow = true; gr.frustumCulled = false; stage.add(gr);
}
const q1 = new T.Quaternion();
// a shot landed on a ball
export function struck(b, p, at, dir, k) {
  const air = !b.low && b.pos.y > b.r+.5 && !b.asleep; if (!p.toy.water) { if (air && b.ups && S.t-b.last > .18) c.find('air'); if (S.t-b.last > .02) b.ups = 1; b.last = S.t; } S.balls.push(b,at,dir,k);
}
export function step(dt) {
  const {W} = c;
  // swings: a real pendulum on stiff ropes, so timing your shots matters
  for (const w of swings) { if (!w.seat.up) continue; const p0 = w.seat.pos.clone(); w.v += (-Math.sin(w.a)*9.2/L-w.v*(w.turn ? .5 : .07)+Math.sin(S.t*1.1+w.ph*2)*.035)*dt; w.a += w.v*dt;
    if (Math.abs(w.a) > Math.PI) { w.a -= Math.sign(w.a)*Math.PI*2; w.turn++; c.find('bar'); c.quip(['Your cousin was telling the truth.','Physics would like a word.']); } else if (w.turn && Math.abs(w.v) < .5 && Math.abs(w.a) < .3) w.turn = 0;
    q1.setFromAxisAngle(X1,-w.a); const place = (b,r,dx) => { b.q.copy(q1); b.iq.copy(q1).invert(); b.pos.set(w.x+dx,TOP-r*Math.cos(w.a),SZ+r*Math.sin(w.a)); }; place(w.seat,L,0); w.seat.tilt = w.a; if (dt > 0) w.seat.move.copy(w.seat.pos).sub(p0).divideScalar(dt); w.ropes.forEach((r,i) => place(r,L/2,i ? .78 : -.78)); W.touch(); }
  S.balls.step(dt);
  if (S.bowl.pos.y < 1.2 && S.bowl.pos.distanceTo(S.bowl.home) > .6) c.find('bowl');
}
