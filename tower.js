// The one building that falls. Shoot out two of its legs and the tank comes down in the street and lets go of all its water.
import * as T from './lib/three.module.js';
const v3 = (x,y,z) => new T.Vector3(x,y,z), Y = v3(0,1,0), WOOD = '#9a7a5c', DARK = '#7c6048';
const R = 2.75, H = 3.3, LOW = 6.75, TOP = 6.35, DIR = v3(-1,0,.32).normalize(), AXIS = v3(0,1,0).cross(DIR).normalize(); // it always goes over toward the street
export function tower(c, x, z) {
  const {W, S, stage, tex, rnd, inked, holeMat, holeGeo, drops, foam, damp, sound, find, quip, cuts, shove, douse, focus, burst} = c, o = {grp:'tower'};
  const legs = [], extra = [], t = {pos:v3(x,LOW+H/2,z), tilt:0, v:0, lost:0, going:false, down:false, holes:0};
  const beam = (a,b,w,opt) => { const d = b.clone().sub(a), m = a.clone().lerp(b,.5); return W.add('wood',w,d.length(),w,m.x,m.y,m.z,{...o,quat:new T.Quaternion().setFromUnitVectors(Y,d.normalize()),...opt}); };
  const foot = (i,k) => { const sx = i%2 ? 1 : -1, sz = i > 1 ? 1 : -1, r = 2.55-.62*k; return v3(x+sx*r,TOP*k,z+sz*r); };
  for (let i=0;i<4;i++) legs.push(beam(foot(i,0),foot(i,1),.42,{color:i%3 ? WOOD : DARK,hp:5.6,stub:1,fall:() => { if (++t.lost > 1) start(); else sound('knock'); }}));
  for (const [a,b] of [[2,3],[0,1],[0,2],[1,3]]) { const s = {on:[legs[a],legs[b]],hp:1.7,color:DARK}; extra.push(beam(foot(a,.5),foot(b,.5),.24,s),beam(foot(a,.12),foot(b,.47),.19,s),beam(foot(b,.12),foot(a,.47),.19,s),beam(foot(a,.54),foot(b,.95),.19,s),beam(foot(b,.54),foot(a,.95),.19,s)); }
  for (const s of [-1,1]) extra.push(W.add('wood',.34,.34,5.5,x+s*1.95,TOP+.02,z,{...o,color:DARK,hp:1e9})); for (let i=0;i<6;i++) extra.push(W.add('wood',5.9,.17,.95,x,TOP+.28,z-2.45+i*.98,{...o,color:i%2 ? WOOD : '#a98a68',hp:1e9}));
  const g = new T.Group(), drum = new T.Mesh(new T.CylinderGeometry(R*.97,R,H,40,1),[inked({map:tex._tank}),inked({color:'#4b4a5c'}),inked({color:'#4b4a5c'})]), roof = new T.Mesh(new T.CylinderGeometry(.05,R*1.2,1.95,32,1),[new T.MeshLambertMaterial({map:tex._tankroof}),inked({color:'#b93226'}),new T.MeshLambertMaterial({color:'#7a2320'})]);
  for (const m of [drum,roof]) { m.castShadow = m.receiveShadow = true; m.rotation.y = Math.PI-.12; } roof.position.y = H/2+.96; g.add(drum,roof); g.position.copy(t.pos); stage.add(g); g.updateMatrixWorld();
  const inv = new T.Matrix4().copy(g.matrixWorld).invert(), A = v3(0,0,0), D = v3(0,0,0), hinge = v3(x,0,z).addScaledVector(DIR,1.9), pool = new T.Group(); let flood = null, hat = null;
  // nearest hit on the drum or the roof along a-b
  t.trace = (a, b, best, skip) => {
    if (t.down || skip && skip.has(t)) return best; A.copy(a).applyMatrix4(inv); D.copy(b).applyMatrix4(inv).sub(A); const y0 = -H/2, y1 = H/2;
    const take = (k,n) => { if (k >= 0 && k <= 1 && (!best || k < best.t)) best = {t:k, tank:t, wall:1, n:n.transformDirection(g.matrixWorld), l:A.clone().addScaledVector(D,k)}; };
    const q = D.x*D.x+D.z*D.z, h = A.x*D.x+A.z*D.z; if (q > 1e-9) { const e = h*h-q*(A.x*A.x+A.z*A.z-R*R); if (e > 0) { const k = (-h-Math.sqrt(e))/q, y = A.y+D.y*k; if (y >= y0 && y <= y1) take(k,v3(A.x+D.x*k,0,A.z+D.z*k).normalize()); } }
    const s = R*1.2/1.95, top = y1+1.95, u = top-A.y, qa = q-s*s*D.y*D.y, qb = h+s*s*u*D.y, qc = A.x*A.x+A.z*A.z-s*s*u*u, e = qb*qb-qa*qc; // the cone
    if (e > 0 && Math.abs(qa) > 1e-9) { const k = (-qb-Math.sign(qa)*Math.sqrt(e))/qa, y = A.y+D.y*k; if (y > y1 && y < top) take(k,v3(A.x+D.x*k,(top-y)*s*s,A.z+D.z*k).normalize()); }
    if (D.y > 0 && A.y < y0) { const k = (y0-A.y)/D.y; if (Math.hypot(A.x+D.x*k,A.z+D.z*k) < R) take(k,v3(0,-1,0)); }
    return best;
  };
  // a hole in it. Below the waterline it leaks
  t.hole = (q, r) => { if (t.holes++ > 40) return false; const n = q.n.clone().transformDirection(inv); for (const [m,k,d] of [[holeMat[0],1.45,.02],[holeMat[1],1,.034]]) { const h = new T.Mesh(holeGeo,m); h.position.copy(q.l).addScaledVector(n,d); h.lookAt(h.position.clone().add(n)); h.quaternion.premultiply(new T.Quaternion()); h.scale.setScalar(r*k); g.add(h); h.rotation.z = t.holes; } return q.l.y < H*.36 && q.l.y > -H/2 && Math.abs(n.y) < .5; };
  t.out = l => A.copy(l).applyMatrix4(g.matrixWorld).clone();
  function start() { if (t.going) return; t.going = true; t.v = .12; sound('snap'); sound('knock'); c.after(.1,() => sound('crack')); focus(() => t.down ? t.at : g.position,4.6,v3(-7,1.6,19),1); quip(['It was only holding up the sky.','That was load-bearing.']); }
  t.start = start;
  function burstOpen() {
    t.down = true; const p = t.at = g.position.clone().setY(.4), q = g.quaternion.clone(); drum.visible = false; g.children.forEach(m => { if (m !== roof) m.visible = false; }); S.shake = 1; sound('boom',p); sound('splash'); c.after(.12,() => sound('gush')); c.after(.3,() => sound('splash'));
    for (let i=0;i<18;i++) { const a = i/18*Math.PI*2, off = v3(Math.sin(a)*R,0,Math.cos(a)*R).applyQuaternion(q), qq = q.clone().multiply(new T.Quaternion().setFromAxisAngle(Y,a)), out = off.clone().normalize(); const b = {kind:'paint',L:1,color:new T.Color(['#3f86cc','#4a92d6','#397dc2'][i%3]),seed:i*.37%1,grp:'tower',q:qq,pos:p.clone().add(off).setY(Math.max(.3,p.y+off.y+R*.6))}; W.piece(b,v3(.94,H,.11),v3(0,0,0),0,out.multiplyScalar(rnd(3,7)).add(v3(DIR.x*rnd(1,4),rnd(3,7.5),DIR.z*rnd(1,4)))); }
    stage.attach(roof); hat = {v:DIR.clone().multiplyScalar(4.5).setY(8.5), s:v3(rnd(2,3),0,rnd(-4,-3)), n:0};
    for (let i=0;i<190;i++) { const a = rnd(0,6.28), v = rnd(3,11); drops.add({pos:p.clone().add(v3(rnd(-1.6,1.6),rnd(0,1.4),rnd(-1.6,1.6))),vel:v3(Math.cos(a)*v,rnd(4,13),Math.sin(a)*v),t:0,life:4,k:.4,s:rnd(1,2.6)}); }
    for (let i=0;i<70;i++) { const a = rnd(0,6.28), v = rnd(3,9); foam.add({pos:p.clone(),vel:v3(Math.cos(a)*v,rnd(2,8),Math.sin(a)*v),t:0,life:rnd(.9,1.7),s:rnd(.8,2.2)}); }
    for (const [col,k,y,op] of [['#1b1620',1.03,.05,.9],['#3f9fd0',1,.058,.94],['#7fd4ee',.9,.066,.7]]) { const m = new T.Mesh(holeGeo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false})); m.rotation.x = -Math.PI/2; m.position.set(p.x,y,p.z); m.renderOrder = 2; m.userData = {k,op}; pool.add(m); } stage.add(pool);
    flood = {t:0, p, done:new Set(), d:0}; find('tower'); quip(['The street has never been this clean.','Now it tastes like pennies everywhere.']);
  }
  t.step = dt => {
    if (t.going && !t.down) { // it leans, the last legs give up, and then it is just falling
      t.v += (.35+2.5*t.tilt)*dt; t.tilt += t.v*dt; if (t.tilt > .16 && !t.loose) { t.loose = 1; sound('crack'); for (const b of legs) if (b.up) W.snap(b,b.pos.clone(),DIR,1.5); for (const b of extra) W.drop(b); }
      const k = new T.Quaternion().setFromAxisAngle(AXIS,t.tilt); g.position.copy(t.pos).sub(hinge).applyQuaternion(k).add(hinge); g.position.y -= Math.min(1.6,t.tilt*2); g.quaternion.copy(k); g.updateMatrixWorld(); inv.copy(g.matrixWorld).invert(); if (g.position.y < R*.9+.4) burstOpen();
    }
    if (hat && !hat.rest) { hat.v.y -= 14*dt; roof.position.addScaledVector(hat.v,dt); roof.rotation.x += hat.s.x*dt; roof.rotation.z += hat.s.z*dt; if (roof.position.y < 1) { roof.position.y = 1; sound('knock'); hat.v.y *= -.35; hat.v.x *= .55; hat.v.z *= .55; hat.s.multiplyScalar(.2); if (++hat.n > 3) hat.rest = 1; } if (hat.n) { const e = Math.exp(-dt*9); for (const a of 'xz') roof.rotation[a] = Math.atan2(Math.sin(roof.rotation[a]),Math.cos(roof.rotation[a]))*e; } }
    if (!flood) return; const f = flood; f.t += dt; const r = 10.5*(1-Math.exp(-f.t*1.5)), fade = Math.max(0,Math.min(1,(16-f.t)/9)); pool.visible = fade > 0; pool.children.forEach((m,i) => { const s = Math.max(.01,r*m.userData.k*(1+.02*Math.sin(f.t*5+i*2))*(.6+.4*fade)); m.scale.set(s,s*.8,1); m.material.opacity = m.userData.op*fade; });
    if (f.t < 3) { for (const q of cuts()) { if (!q.on || f.done.has(q) || q.kind === 'fixed' || q.kind === 'hang' || q.pos.y > 2.5) continue; const dx = q.pos.x-f.p.x, dz = (q.pos.z-f.p.z)/.8; if (Math.hypot(dx,dz) > r) continue; f.done.add(q); if (q === S.cactus) { if (!q.down) S.bloom += 60; continue; } q.wet = Math.min(.9,q.wet+.6); q.front.userData.u.uWet.value = q.wet; shove(q,v3(dx,0,dz).normalize(),3.2*(1.15-f.t/3)); }
      if ((f.d -= dt) <= 0) { f.d = .12; for (let i=0;i<14;i++) { const a = i/14*6.28; douse(v3(f.p.x+Math.cos(a)*r*(i%2 ? .95 : .5),.4,f.p.z+Math.sin(a)*r*.8*(i%2 ? .95 : .5))); } } }
  };
  return t;
}
