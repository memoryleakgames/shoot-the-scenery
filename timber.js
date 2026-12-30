// Everything built from boards: fences, posts, porches, crates. Each board is one instance of a box, so hundreds cost a few draw calls.
// A board can be hit, snaps in two where it was hit, drops whatever it was holding up, and puts itself back later.
import * as T from './lib/three.module.js';
import {breathe} from './air.js';
const KINDS = {wood:[2.4,.62], planks:[2.2,2.2], siding:[3.4,3.4], shingle:[2.6,2.6], rope:[.5,.5], crate:[1,1], paint:[2.4,.62], brick:[4.2,4.2], plate:[6,6]}, MAX = 760;
const X = new T.Vector3(), Y = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), C = new T.Color(), v3 = (x,y,z) => new T.Vector3(x,y,z), rnd = (a,b) => a+Math.random()*(b-a), axis = 'xyz';
function material(map, size) {
  const m = new T.MeshLambertMaterial({map, side:T.DoubleSide});
  m.onBeforeCompile = s => { breathe(s);
    s.uniforms.uT = {value:new T.Vector2(1/size[0],1/size[1])};
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aO; attribute vec2 aL; varying vec3 vP; varying vec3 vA; varying vec3 vS; varying vec4 vO; varying vec2 vL;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vS = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vP = position*vS; vA = abs(normal); vO = aO; vL = aL;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec2 uT; varying vec3 vP; varying vec3 vA; varying vec3 vS; varying vec4 vO; varying vec2 vL;
      float wob(float x) { return .5+.28*sin(x)+.22*sin(x*2.7+1.3); }`)
      .replace('#include <map_fragment>', `
      vec3 q = vP+vO.xyz, h = vS*.5; int L = int(vL.x+.5); vec2 g, e, o; bool cut = false;
      if (L == 3) { if (vA.y > .5) { g = q.xz; e = h.xz; o = vP.xz; } else if (vA.x > .5) { g = q.zy; e = h.zy; o = vP.zy; } else { g = q.xy; e = h.xy; o = vP.xy; } }
      else if (L == 0) { if (vA.x > .5) { cut = true; g = q.zy; e = h.zy; o = vP.zy; } else if (vA.y > .5) { g = q.xz; e = h.xz; o = vP.xz; } else { g = q.xy; e = h.xy; o = vP.xy; } }
      else if (L == 1) { if (vA.y > .5) { cut = true; g = q.xz; e = h.xz; o = vP.xz; } else if (vA.x > .5) { g = q.yz; e = h.yz; o = vP.yz; } else { g = q.yx; e = h.yx; o = vP.yx; } }
      else { if (vA.z > .5) { cut = true; g = q.xy; e = h.xy; o = vP.xy; } else if (vA.x > .5) { g = q.zy; e = h.zy; o = vP.zy; } else { g = q.zx; e = h.zx; o = vP.zx; } }
      float torn = 9.;
      if (vL.y != 0. && L < 3) { float w = L == 0 ? vP.y+vP.z : L == 1 ? vP.x+vP.z : vP.x+vP.y; torn = h[L]-vP[L]*vL.y-(.02+.17*abs(fract(w*5.3+vO.w)-.5)+.09*abs(fract(w*13.)-.5)); if (torn < 0.) discard; }
      vec4 t = texture2D(map, uT.x > .99 && uT.y > .99 && uT.x < 1.01 ? o/(e*2.)+.5 : g*uT+vec2(vO.w,vO.w*3.7));
      if (cut || !gl_FrontFacing) { float k = abs(fract(g.y*9.+.22*sin(g.x*95.))-.5); t = vec4(mix(vec3(.23,.12,.06), vec3(.62,.41,.22), smoothstep(.06,.16,k)),1.); }
      vec2 d = e-abs(o); float lw = .013+.014*wob((abs(d.x) < abs(d.y) ? g.y : g.x)*5.+vO.w*40.), px = min(.05,fwidth(o.x)+fwidth(o.y));
      float ink = 1.-smoothstep(lw,lw+px*.8,min(d.x,d.y)); if (torn < .04) { ink = 0.; t.rgb = vec3(.62,.41,.22); }
      diffuseColor *= vec4(mix(t.rgb,vec3(.0085,.006,.0115),ink),1.);`);
  };
  m.customProgramCacheKey = () => 'timber'; return m;
}
export function timber(scene, tex, fx) {
  const geo = new T.BoxGeometry(1,1,1), sets = {}; let list = [], loose = [], groups = {}, dirty = true;
  for (const k in KINDS) {
    const g = geo.clone(), o = new T.InstancedBufferAttribute(new Float32Array(MAX*4),4), l = new T.InstancedBufferAttribute(new Float32Array(MAX*2),2); g.setAttribute('aO',o); g.setAttribute('aL',l);
    const i = new T.InstancedMesh(g,material(tex['_'+(k === 'paint' ? 'wood' : k)],KINDS[k]),MAX); i.setColorAt(0,C.set('#fff')); i.count = 0; i.frustumCulled = false; i.receiveShadow = true; i.castShadow = k !== 'rope'; i.renderOrder = 1; scene.add(i); sets[k] = {i,o,l};
  }
  const api = {heal:false, // broken boards stay broken until reset()
    get list(){return list;}, get loose(){return loose;},
    touch() { dirty = true; },
    reset() { list = []; loose = []; groups = {}; dirty = true; },
    // o: color, rot [x,y,z] or quat, grp, hp, on (boards it rests on), needs (how many it can lose), fall(shot), rise(), ghost (cannot be hit), panel (texture does not follow the long side), stub (keeps a stump in the ground)
    add(kind, w, h, d, x, y, z, o = {}) {
      const sz = v3(w,h,d), L = o.panel ? 3 : w >= h && w >= d ? 0 : h >= d ? 1 : 2;
      const b = {kind, sz, L, r:sz.length()/2, pos:v3(x,y,z), q:o.quat ? o.quat.clone() : new T.Quaternion().setFromEuler(new T.Euler(...(o.rot||[0,0,0]),'YXZ')), color:new T.Color(o.color||'#b98a5c'), seed:(list.length*.377)%1, hp:o.hp ?? 1.4, dmg:0, up:true, pop:1, grp:o.grp, sup:o.on||[], needs:o.needs||1, lost:0, o, shake:0};
      b.iq = b.q.clone().invert(); if (o.frame) { b.pos.applyMatrix4(o.frame); Q.setFromRotationMatrix(o.frame); b.q.premultiply(Q); b.iq = b.q.clone().invert(); }
      if (o.grp) (groups[o.grp] ||= {t:0, all:[]}).all.push(b); list.push(b); dirty = true; return b;
    },
    // nearest board along a-b, as {t,b,n}
    trace(a, b, best, skip) {
      const D = X.copy(b).sub(a), LL = D.lengthSq() || 1e-9, dx = D.x, dy = D.y, dz = D.z;
      for (const k of list) {
        if (!k.up || k.o.ghost || skip && skip.has(k)) continue; const px = k.pos.x-a.x, py = k.pos.y-a.y, pz = k.pos.z-a.z, u = Math.max(0,Math.min(1,(px*dx+py*dy+pz*dz)/LL)), ex = px-dx*u, ey = py-dy*u, ez = pz-dz*u; if (ex*ex+ey*ey+ez*ez > k.r*k.r) continue;
        const p = Y.copy(a).sub(k.pos).applyQuaternion(k.iq), v = S.set(dx,dy,dz).applyQuaternion(k.iq); let t0 = 0, t1 = 1, ax = -1;
        for (let i=0;i<3;i++) { const c = axis[i], e = k.sz[c]/2; if (Math.abs(v[c]) < 1e-9) { if (Math.abs(p[c]) > e) { t1 = -1; break; } continue; } let m = (-e-p[c])/v[c], n = (e-p[c])/v[c]; if (m > n) [m,n] = [n,m]; if (m > t0) { t0 = m; ax = i; } t1 = Math.min(t1,n); }
        if (t0 <= t1 && ax >= 0 && (!best || t0 < best.t)) best = {t:t0, b:k, wall:1, n:v3(ax === 0 ? -Math.sign(v.x) : 0, ax === 1 ? -Math.sign(v.y) : 0, ax === 2 ? -Math.sign(v.z) : 0).applyQuaternion(k.q)};
      }
      return best;
    },
    // returns true if the board gave way
    hurt(b, at, dir, k, shot) { if (!b.up) return false; b.o.struck?.(dir,k,shot); b.dmg += k; b.shake = 1; dirty = true; if (b.dmg < b.hp) return false; api.snap(b,at,dir,k,shot); return true; },
    piece(b, sz, off, broken, vel, still) { const p = {kind:b.kind, sz, L:b.L, off, broken, color:b.color, seed:b.seed, grp:b.grp, src:b, pos:off.clone().applyQuaternion(b.q).add(b.pos), q:b.q.clone(), vel:vel||v3(0,0,0), spin:v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(vel ? 2+vel.length()*.5 : 0), rest:still ? 2 : 0}; loose.push(p); return p; },
    snap(b, at, dir, k, shot) {
      const L = b.L > 2 ? (b.sz.x >= b.sz.y && b.sz.x >= b.sz.z ? 0 : b.sz.y >= b.sz.z ? 1 : 2) : b.L, c = axis[L], len = b.sz[c], cutAt = Math.max(-len*.36,Math.min(len*.36,X.copy(at).sub(b.pos).applyQuaternion(b.iq)[c])); b.up = false;
      if (b.o.crate) { for (let i=0;i<3;i++) for (const s of [-1,1]) { const sz = b.sz.clone(), off = v3(0,0,0); sz[axis[i]] = .09; off[axis[i]] = s*b.sz[axis[i]]/2; api.piece(b,sz,off,0,off.clone().applyQuaternion(b.q).multiplyScalar(5).add(dir.clone().multiplyScalar(k)).add(v3(rnd(-1,1),rnd(1,4),rnd(-1,1)))); } api.after(b,shot); fx.snap(at,b); return; }
      const push = dir.clone().multiplyScalar(1.2+k*1.1);
      for (const s of [-1,1]) { const l = s < 0 ? cutAt+len/2 : len/2-cutAt, sz = b.sz.clone(), off = v3(0,0,0); sz[c] = l; off[c] = s < 0 ? -len/2+l/2 : len/2-l/2; const down = b.o.stub && (Y.set(0,0,0), Y[c] = s, Y.applyQuaternion(b.q).y < 0); api.piece(b,sz,off,-s,down ? null : push.clone().add(v3(rnd(-1,1),rnd(1,2.6),rnd(-1,1))),down); }
      api.after(b,shot); fx.snap(at,b);
    },
    drop(b, shot) { if (!b.up) return; b.up = false; api.piece(b,b.sz.clone(),v3(0,0,0),0,v3(rnd(-.5,.5),rnd(0,.6),rnd(-.2,.8))); api.after(b,shot); },
    after(b, shot) { dirty = true; if (b.grp) groups[b.grp].t = b.o.back||15; b.o.fall?.(shot,b); for (const k of list) if (k.up && k.sup.includes(b) && ++k.lost >= k.needs) api.drop(k,shot); },
    blast(pos, r, k, shot) { for (const b of [...list]) { if (!b.up || b.o.ghost) continue; const p = Y.copy(pos).sub(b.pos).applyQuaternion(b.iq); for (const c of axis) p[c] = Math.max(-b.sz[c]/2,Math.min(b.sz[c]/2,p[c])); const at = p.clone().applyQuaternion(b.q).add(b.pos), l = at.distanceTo(pos); if (l < r) api.hurt(b,at,at.clone().sub(pos).setY(.3).normalize(),k*(1.2-l/r),shot); }
      for (const p of loose) if (p.rest < 2) { const l = p.pos.distanceTo(pos); if (l < r) { p.rest = 0; p.vel.add(X.copy(p.pos).sub(pos).setY(1).normalize().multiplyScalar(k*2.2*(1.2-l/r))); p.spin.set(rnd(-5,5),rnd(-5,5),rnd(-5,5)); } } },
    step(dt) {
      for (const n in groups) { const g = groups[n]; if (api.heal && g.t > 0 && (g.t -= dt) <= 0) { loose = loose.filter(p => p.grp !== n); for (const b of g.all) { if (!b.up) b.pop = 0; b.up = true; b.dmg = b.lost = 0; b.o.rise?.(b); } dirty = true; fx.rise(g.all[0].pos); } }
      for (const b of list) { if (b.pop < 1) { b.pop = Math.min(1,b.pop+dt*3); dirty = true; } if (b.shake > 0) { b.shake = Math.max(0,b.shake-dt*4); dirty = true; } }
      for (const p of loose) { if (p.rest) continue; dirty = true; p.vel.y -= 14*(api.grav||1)*dt; p.pos.addScaledVector(p.vel,dt); const w = p.spin.length(); if (w > .01) p.q.premultiply(Q.setFromAxisAngle(X.copy(p.spin).divideScalar(w),w*dt));
        let e = 0; for (const c of axis) { Y.set(0,0,0); Y[c] = 1; e += Math.abs(Y.applyQuaternion(p.q).y)*p.sz[c]/2; } // how far it reaches down
        if (p.pos.y < e+.02) { p.pos.y = e+.02; if (p.vel.y < -2.5) fx.thud(p.pos); p.vel.y *= -.25; p.vel.x *= .6; p.vel.z *= .6; p.low = (p.low||0)+1;
          // lie down on the widest side
          let c = 'x'; for (const k of axis) if (p.sz[k] < p.sz[c]) c = k; Y.set(0,0,0); Y[c] = 1; Y.applyQuaternion(p.q); if (Y.y < 0) Y.negate(); X.crossVectors(Y,S.set(0,1,0)); const a = Math.asin(Math.min(1,X.length())); p.spin.multiplyScalar(.6); if (a > .01) p.q.premultiply(Q.setFromAxisAngle(X.normalize(),a*Math.min(1,dt*9))); if (a < .05 && p.vel.length() < .7 && p.low > 6) p.rest = 1; } }
      if (dirty) api.draw();
    },
    draw() { dirty = false; const n = {}; for (const k in sets) n[k] = 0;
      const put = (k,pos,q,sz,ox,oy,oz,seed,L,br,col,s) => { const e = sets[k], i = n[k]; if (i >= MAX) return; n[k]++; e.i.setMatrixAt(i,M.compose(pos,q,S.copy(sz).multiplyScalar(s))); e.i.setColorAt(i,col); e.o.setXYZW(i,ox,oy,oz,seed); e.l.setXY(i,L,br); };
      for (const b of list) if (b.up) { const s = b.pop < 1 ? Math.max(.01,b.pop*(1.6-.6*b.pop)) : 1; X.copy(b.pos); if (b.shake > 0) X.x += Math.sin(b.shake*30)*.03*b.shake; put(b.kind,X,b.q,b.sz,0,0,0,b.seed,b.L,0,b.color,s); }
      for (const p of loose) put(p.kind,p.pos,p.q,p.sz,p.off.x,p.off.y,p.off.z,p.seed,p.L,p.broken,p.color,1);
      for (const k in sets) { const e = sets[k]; e.i.count = n[k]; e.i.instanceMatrix.needsUpdate = e.i.instanceColor.needsUpdate = e.o.needsUpdate = e.l.needsUpdate = true; } }
  };
  return api;
}
