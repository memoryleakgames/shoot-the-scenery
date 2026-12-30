// Solid balls that get shoved around and never break. Each one rolls, spins, bounces off boards, other balls and the fence, and goes to sleep when it is done.
import * as T from './lib/three.module.js';
const v3 = (x,y,z) => new T.Vector3(x,y,z), G = 13, A = v3(0,0,0), B = v3(0,0,0), N = v3(0,0,0), R = v3(0,0,0), V = v3(0,0,0), Q = new T.Quaternion(), S = v3(1,1,1), axis = 'xyz';
// yard: {x, z, near, h}: fence on three sides, an unseen line in front of the player, and how tall the fence is
export function balls({W, stage, material, sound, yard, out}) {
  const list = [], bow = (b,n) => b.long ? A.copy(n).applyQuaternion(Q.copy(b.q).invert()).multiply(b.shape).length() : b.r; // how far the surface is from the middle, that way
  const wake = b => { b.idle = 0; b.asleep = false; b.seat = null; };
  // o: r, mass, bounce, drag (how soon it stops rolling), long (a football is stretched along its own up)
  function add(name, map, x, y, z, o) {
    const long = o.long||0, m = new T.Mesh(new T.SphereGeometry(o.r,28,18),material(map)), g = new T.Group(); if (long) m.scale.y = long; m.castShadow = m.receiveShadow = true; g.add(m); stage.add(g);
    const b = {name, mesh:g, r:o.r, long, shape:v3(o.r,o.r*(long||1),o.r), mass:o.mass, bounce:o.bounce, drag:o.drag||.5, air:o.air||0, pos:v3(x,y+o.r,z), vel:v3(0,0,0), spin:v3(0,0,0), q:new T.Quaternion(), idle:0, asleep:true, on:true, ups:0, last:-9, away:0};
    if (o.turn) b.q.setFromEuler(new T.Euler(...o.turn)); b.home = b.pos.clone(); list.push(b); show(b); return b;
  }
  const show = b => { b.mesh.visible = b.on; b.mesh.position.copy(b.pos); b.mesh.quaternion.copy(b.q); b.mesh.updateMatrixWorld(); };
  // nearest ball along a-b. A stretched ball is tested in its own round space
  function trace(a, b, best, skip) {
    for (const k of list) {
      if (!k.on || skip && skip.has(k)) continue; A.copy(a).sub(k.pos); V.copy(b).sub(a); if (k.long) { Q.copy(k.q).invert(); A.applyQuaternion(Q).divide(k.shape); V.applyQuaternion(Q).divide(k.shape); } else { A.divideScalar(k.r); V.divideScalar(k.r); }
      const aa = V.lengthSq(), bb = A.dot(V), cc = A.lengthSq()-1, d = bb*bb-aa*cc; if (d < 0 || aa < 1e-12 || cc < 0) continue; const t = (-bb-Math.sqrt(d))/aa; if (t < 0 || t > 1 || best && t >= best.t) continue;
      const n = A.addScaledVector(V,t).clone(); if (k.long) n.divide(k.shape).applyQuaternion(k.q); best = {t, ball:k, wall:1, n:n.normalize()};
    } return best;
  }
  // at: where it was struck, dir: which way, k: how hard. Hitting low lofts it, hitting the edge spins it
  function push(b, at, dir, k) {
    wake(b); R.copy(b.pos).sub(at); const r = R.length()||1; N.copy(dir).multiplyScalar(.7).addScaledVector(R,.8/r); N.y += .28+Math.max(0,R.y)/r*.9; N.normalize();
    b.vel.addScaledVector(N,Math.min(24,k*3.4/b.mass)); if (b.vel.length() > 26) b.vel.setLength(26); R.negate(); V.crossVectors(R,dir).multiplyScalar(Math.min(14,k*3/b.mass)/r); b.spin.add(V); if (b.spin.length() > 40) b.spin.setLength(40);
  }
  function blast(pos, r, k) { for (const b of list) if (b.on) { const l = b.pos.distanceTo(pos)-b.r; if (l < r) push(b,pos.clone().setY(pos.y-.4),b.pos.clone().sub(pos).setY(.35).normalize(),k*(1.1-Math.max(0,l)/r)); } }
  // n: away from the surface, d: how deep it is in, w: how fast that surface is moving
  function touch(b, n, d, w, grip = .5) {
    b.pos.addScaledVector(n,d); const r = bow(b,n); if (w) b.vel.sub(w); const vn = b.vel.dot(n);
    if (vn < 0) { const e = vn < -1.1 ? b.bounce : 0; b.vel.addScaledVector(n,-(1+e)*vn); if (vn < -2) { const s = b.t||0; if (s <= 0) { sound(b.mass > 3 ? 'knock' : 'tick'); b.t = .09; } }
      R.copy(n).multiplyScalar(-r); V.crossVectors(b.spin,R).add(b.vel); V.addScaledVector(n,-V.dot(n)); const l = V.length(); if (l > 1e-5) { const m = Math.min(l/3.2,grip*-(1+e)*vn); V.multiplyScalar(-m/l); b.vel.add(V); b.spin.add(R.cross(V).multiplyScalar(2.2/(r*r))); } }
    if (w) b.vel.add(w); b.ground = b.ground || n.y > .6;
  }
  function boards(b) {
    for (const k of W.list) {
      if (!k.up || k.o.ghost || k.o.tough) continue; if (b.pos.distanceToSquared(k.pos) > (k.r+b.r*(b.long||1))**2) continue;
      A.copy(b.pos).sub(k.pos).applyQuaternion(k.iq); B.copy(A); for (const c of axis) B[c] = Math.max(-k.sz[c]/2,Math.min(k.sz[c]/2,B[c])); N.copy(A).sub(B); let l = N.length();
      if (l < 1e-6) { let c = 'x', m = 9; for (const q of axis) { const e = k.sz[q]/2-Math.abs(A[q]); if (e < m) { m = e; c = q; } } N.set(0,0,0)[c] = Math.sign(A[c])||1; l = -m; } else N.divideScalar(l);
      const n = N.applyQuaternion(k.q).clone(), d = bow(b,n)-l; if (d <= 0) continue; const v = -b.vel.dot(n); touch(b,n,d,k.move); if (n.y > .6) b.seat = k;
      if (v > 4.5) { const at = b.pos.clone().addScaledVector(n,-b.r); W.hurt(k,at,n.clone().negate(),v*.12*Math.min(3,b.mass),{toy:{}}); }
    }
  }
  function tick(b, h) {
    b.t = (b.t||0)-h; b.vel.y -= G*h; if (b.air) b.vel.multiplyScalar(Math.exp(-h*b.air)); b.pos.addScaledVector(b.vel,h); const w = b.spin.length(); if (w > .01) b.q.premultiply(Q.setFromAxisAngle(A.copy(b.spin).divideScalar(w),w*h)).normalize(); b.ground = false; b.seat = null;
    const g = bow(b,N.set(0,1,0)); if (b.pos.y < g) { b.ups = 0; touch(b,v3(0,1,0),g-b.pos.y); b.low = 1; } else b.low = 0;
    if (b.pos.y < yard.h) { const m = b.r; if (b.pos.z < yard.z+m && b.pos.z > yard.z-.6) touch(b,v3(0,0,1),yard.z+m-b.pos.z); for (const s of [-1,1]) { const d = b.pos.x*s-(yard.x-m); if (d > 0 && d < m+.6) touch(b,v3(-s,0,0),d); } }
    if (b.pos.z > yard.near-b.r) touch(b,v3(0,0,-1),b.pos.z-yard.near+b.r); boards(b);
    if (b.ground) { const f = Math.exp(-h*b.drag); b.vel.x *= f; b.vel.z *= f; b.spin.multiplyScalar(f); if (b.long) { A.set(0,1,0).applyQuaternion(b.q); b.spin.add(B.set(0,1,0).cross(A).multiplyScalar(A.y*h*22)); b.spin.multiplyScalar(Math.exp(-h*1.6)); } // a football would rather lie down
      if (b.vel.length() < .16 && b.spin.length() < .5+(b.long ? .5 : 0)) { if ((b.idle += h) > .35) { b.asleep = true; b.vel.set(0,0,0); b.spin.set(0,0,0); } } else b.idle = 0; }
  }
  function step(dt) {
    const n = Math.max(1,Math.ceil(dt*120-.01)), h = dt/n;
    for (const b of list) if (b.ride) { const k = b.ride; if (!k.board.up || Math.abs(k.board.tilt||0) > .42 || !b.asleep) { b.ride = null; wake(b); if (k.board.move) b.vel.add(k.board.move); } else { b.pos.set(k.x,b.r+k.board.sz.y/2,0).applyQuaternion(k.board.q).add(k.board.pos); } } else if (b.asleep && b.on && b.seat && !b.seat.up) wake(b);
    for (let i=0;i<n;i++) {
      for (const b of list) if (b.on && !b.asleep) tick(b,h);
      for (let i=0;i<list.length;i++) for (let j=0;j<i;j++) { const a = list[i], b = list[j]; if (!a.on || !b.on || a.asleep && b.asleep) continue; N.copy(a.pos).sub(b.pos); const l = N.length(), d = a.r+b.r-l; if (d <= 0 || l < 1e-6) continue; N.divideScalar(l); const n = N.clone(), m = a.mass+b.mass, v = V.copy(a.vel).sub(b.vel).dot(n); if (v < -.3) { wake(a); wake(b); if (v < -1.5) sound('knock'); } a.pos.addScaledVector(n,d*b.mass/m); b.pos.addScaledVector(n,-d*a.mass/m); if (v < 0) { const J = -(1+Math.min(a.bounce,b.bounce))*v*a.mass*b.mass/m; a.vel.addScaledVector(n,J/a.mass); b.vel.addScaledVector(n,-J/b.mass); } }
    }
    for (const b of list) { // over the fence, and thrown back a moment later by someone you never see
      if (b.away > 0) { if ((b.away -= dt) <= 0) { b.on = true; wake(b); b.back(b); } }
      else if (b.on && b.pos.y < yard.h-1.5 && (b.pos.z < yard.z-.7 || Math.abs(b.pos.x) > yard.x+.7)) { b.on = false; b.away = 2.4; const s = Math.abs(b.pos.x) > yard.x ? Math.sign(b.pos.x) : 0, x = Math.max(-yard.x+2,Math.min(yard.x-2,b.pos.x)), z = Math.max(yard.z+2,Math.min(-4,b.pos.z)); b.back = b => { b.spin.set(4,1,2); if (s) { b.pos.set(s*(yard.x+.2),yard.h+.9,z); b.vel.set(-s*7,4,0); } else { b.pos.set(x,yard.h+.9,yard.z-.2); b.vel.set(0,4,8); } out(b,1); }; out(b,0); }
      show(b);
    }
  }
  return {list, add, trace, push, blast, step, wake};
}
