// The realistic half of an explosion: fire, smoke, embers and light. The cardboard half lives in game.js.
// Rule for the whole game: things are cardboard, what they do is real.
import * as T from './lib/three.module.js';
const MAX = 150, SP = 460, v3 = (x,y,z) => new T.Vector3(x,y,z), rnd = (a,b) => a+Math.random()*(b-a);
// cloudy noise that tiles, painted once at load
function noise(n = 256) {
  const f = new Float32Array(n*n); let amp = 1, sum = 0;
  for (const g of [4,8,16,32,64]) { const q = Float32Array.from({length:g*g},Math.random); sum += amp;
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) { const u = x*g/n, v = y*g/n, i = u|0, j = v|0, s = (u-i)**2*(3-2*(u-i)), t = (v-j)**2*(3-2*(v-j)), a = q[j*g+i], b = q[j*g+(i+1)%g], c = q[(j+1)%g*g+i], d = q[(j+1)%g*g+(i+1)%g]; f[y*n+x] += amp*(a+(b-a)*s+(c-a)*t+(a-b-c+d)*s*t); } amp *= .55; }
  const px = new Uint8Array(n*n*4); for (let i=0;i<n*n;i++) { px[i*4] = px[i*4+1] = px[i*4+2] = Math.max(0,Math.min(255,((f[i]/sum-.5)*1.7+.5)*255)); px[i*4+3] = 255; }
  const t = new T.DataTexture(px,n,n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function fire(scene, cam) {
  const g = new T.InstancedBufferGeometry(), at = {}; g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]);
  for (const k of ['aP','aT','aC']) { at[k] = new T.InstancedBufferAttribute(new Float32Array(MAX*4),4); at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k,at[k]); }
  const uni = {uN:{value:noise()}, uL:{value:1}, uG:{value:0}};
  const m = new T.ShaderMaterial({uniforms:uni, transparent:true, depthWrite:false, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor, blendEquation:T.AddEquation,
    // aP: place, size. aT: worn away 0-1, seed, heat 0-1, turn. aC: color, thickness
    vertexShader:`attribute vec4 aP, aT, aC; varying vec2 vQ; varying vec4 vT, vC; varying float vY;
      void main() { vec3 r = vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u = vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 w = aP.xyz+(r*position.x+u*position.y)*aP.w; vQ = position.xy; vT = aT; vC = aC; vY = w.y; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader:`uniform sampler2D uN; uniform float uL, uG; varying vec2 vQ; varying vec4 vT, vC; varying float vY;
      float cloud(vec2 p) { return texture2D(uN,p*.17+vT.y).r*.62+texture2D(uN,p*.43-vT.y*1.7).r*.38; }
      void main() {
        float r2 = dot(vQ,vQ); if (r2 > 1.) discard; float c = cos(vT.w), s = sin(vT.w); mat2 R = mat2(c,s,-s,c); vec2 p = R*vQ;
        float n = cloud(p), d = (1.-r2)*.95+(n-.5)*2.1-.12-vT.x*1.25, a = smoothstep(0.,.42,d)*smoothstep(1.,.72,r2)*vC.a*smoothstep(-.02,.5,vY);
        if (a < .004) discard;
        vec2 L = vec2(-.45,.72); float lift = cloud(p+R*L*.13)-n, light = clamp(.46+dot(vQ,L)*.42-lift*2.6,0.,1.);
        vec3 col = vC.rgb*mix(.16,1.12,light)*uL;
        // hot gas shows through where the smoke is thick, and cools from white to dull red
        float h = vT.z*(.55+n*.95)-(1.-vT.z)*.35*(1.-n)+uG*.0; h = clamp(h*(.72+.5*(1.-r2)),0.,1.3);
        vec3 f = vec3(.95,.085,.006)*smoothstep(.1,.42,h)+vec3(.65,.42,.025)*smoothstep(.36,.74,h)+vec3(.5,.85,.6)*smoothstep(.74,1.12,h);
        float k = smoothstep(.1,.42,h); col = mix(col,f,k); col = col/(1.+max(0.,max(col.r,max(col.g,col.b))-1.)*.32);
        gl_FragColor = linearToOutputTexel(vec4(col,1.)); gl_FragColor = vec4(gl_FragColor.rgb*a,a*mix(1.,.9,k));
      }`});
  const mesh = new T.Mesh(g,m); mesh.frustumCulled = false; mesh.renderOrder = 9; mesh.visible = false; scene.add(mesh);
  // embers: thin glowing streaks, longer the faster they go
  const em = new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false}),SP); em.setColorAt(0,new T.Color(1,1,1)); em.count = 0; em.frustumCulled = false; em.renderOrder = 10; scene.add(em);
  const lamp = new T.PointLight('#ff8f35',0,46,1.7); lamp.position.set(0,-50,0); scene.add(lamp);
  const M = new T.Matrix4(), Q = new T.Quaternion(), Z = v3(0,0,1), D = v3(0,0,0), S = v3(1,1,1), C = new T.Color(), pos = v3(0,0,0);
  let puffs = [], sparks = [], burners = [], glow = 0, fl = 0;
  const api = {
    get busy(){return puffs.length+sparks.length;}, get glow(){return glow;}, get puffs(){return puffs;},
    reset() { puffs = []; sparks = []; burners = []; glow = 0; },
    // o: heat, cool (seconds until the fire is gone), grow, rise, drag, col, thick, wait
    puff(p, vel, size, life, o = {}) { if (puffs.length >= MAX) { if (size < .5) return; const k = puffs.findIndex(q => q.s < .5); puffs.splice(k < 0 ? 0 : k,1); } puffs.push({p:p.clone(), v:vel.clone(), s:size, life, t:-(o.wait||0), seed:Math.random(), r:rnd(0,6.28), w:rnd(-.35,.35), heat:0, cool:.5, grow:1, rise:0, drag:2.5, col:'#5a5048', thick:1, ...o}); },
    spark(p, vel, life, w = .035, col) { if (sparks.length >= SP) sparks.shift(); sparks.push({p:p.clone(), v:vel.clone(), life, t:0, w, col}); },
    flash(p, k) { lamp.position.copy(p); glow = Math.max(glow,k); },
    // water: true if it put something out
    douse(p, r) { let n = 0; for (const b of burners) if (b.t > .3 && b.p.distanceTo(p) < r+b.size*.5) { b.wet = (b.wet||0)+1; if (b.wet > 5) { b.t = .25; n++; for (let i=0;i<7;i++) api.puff(b.p.clone().add(v3(rnd(-.3,.3),.3,0)),v3(rnd(-.4,.4),rnd(1,2),rnd(-.2,.2)),.5*b.size,rnd(1,1.8),{grow:1,rise:.9,col:'#eeeae2',thick:.6}); } } return n; },
    burning(p, r) { return burners.some(b => b.t > .3 && b.p.distanceTo(p) < r); },
    burn(p, secs, size) { burners.push({p:p.clone(), t:secs, all:secs, size, n:0}); },
    // k: 1 for full, less for slower devices
    explode(c, k = 1, z = 1) {
      const N = n => Math.max(3,Math.round(n*k)), dir = (e0,e1) => { const a = rnd(0,6.28), e = rnd(e0,e1); return v3(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)); };
      for (let i=0,n=N(24);i<n;i++) { const d = dir(-.1,1.35), v = rnd(5,16); api.puff(c.clone().addScaledVector(d,rnd(0,.7)),d.multiplyScalar(v*z),z*rnd(1.4,2.2),rnd(1.9,3.2),{heat:rnd(.86,1.12),cool:rnd(.75,1.5),grow:z*rnd(1.6,2.6),rise:rnd(1,2),drag:3.1,col:i%3 ? '#8d7f72' : '#b3a493'}); }
      for (let i=0,n=N(16);i<n;i++) api.puff(c.clone().add(v3(rnd(-.7,.7),rnd(.3,1.6),rnd(-.7,.7))),v3(rnd(-1,1),rnd(3,13)*z,rnd(-1,1)),z*rnd(1.3,2.1),rnd(3.6,6),{heat:rnd(.72,.98),cool:rnd(1,2),grow:z*rnd(1.6,2.8),rise:rnd(.6,1.3),drag:1.9,col:i%2 ? '#75695f' : '#9a8c7e',wait:i*.03});
      for (let i=0,n=N(16);i<n && c.y < 3.5;i++) { const a = i/n*6.28+rnd(-.2,.2); api.puff(v3(c.x+Math.cos(a)*.6,.35,c.z+Math.sin(a)*.6),v3(Math.cos(a)*rnd(8,13)*z,rnd(.2,1),Math.sin(a)*rnd(8,13)*z),z*rnd(1,1.5),rnd(1.8,3.2),{grow:z*rnd(1.2,2),rise:.35,drag:2.7,col:'#d9a964',thick:.62}); }
      for (let i=0,n=N(110);i<n;i++) api.spark(c,dir(-.05,1.45).multiplyScalar(rnd(6,24)*(.4+.6*z)),rnd(.6,2.2),rnd(.025,.06));
      api.flash(c.clone().add(v3(0,1.6,1.2)),z);
    },
    step(dt, light = 1) {
      uni.uL.value = light; glow = Math.max(0,glow-dt*(glow > .45 ? 4.5 : .42)); fl += dt; 
      for (let i=burners.length-1;i>=0;i--) { const b = burners[i]; b.t -= dt; if (b.t <= 0) { burners.splice(i,1); continue; } b.n += dt*13; const q = Math.min(1,b.t/1.2)*b.size; while (b.n > 1) { b.n--; api.puff(b.p.clone().add(v3(rnd(-.25,.25)*b.size,0,rnd(-.2,.2)*b.size)),v3(rnd(-.2,.2),rnd(1.2,2),rnd(-.2,.2)),.38*q,rnd(.45,.75),{heat:1,cool:.62,grow:.25,rise:1.6,drag:.6,col:'#4a4038',thick:.9}); if (Math.random() < .22) api.puff(b.p.clone().add(v3(0,.7*b.size,0)),v3(rnd(-.2,.2),1.5,0),.4*b.size,rnd(1.6,2.4),{grow:1.1,rise:.6,drag:.5,col:'#6b625a',thick:.42}); } }
      lamp.intensity = (glow*glow*900+glow*60)*(.86+.14*Math.sin(fl*41)*Math.sin(fl*17));
      puffs = puffs.filter(o => { o.t += dt; if (o.t < 0) return true; const k = Math.exp(-o.drag*dt); o.v.multiplyScalar(k); o.v.y += o.rise*dt*(1-k)*0; o.p.addScaledVector(o.v,dt); o.p.y += o.rise*dt*Math.min(1,o.t*1.5); o.p.x += .35*dt*Math.min(2,o.t); if (o.p.y < .15) o.p.y = .15; o.r += o.w*dt; return o.t < o.life; });
      sparks = sparks.filter(o => { o.t += dt; o.v.y -= 9*dt; o.v.multiplyScalar(Math.exp(-.7*dt)); o.p.addScaledVector(o.v,dt); if (o.p.y < .04) { o.p.y = .04; o.v.y *= -.35; o.v.x *= .6; o.v.z *= .6; } return o.t < o.life; });
      const live = puffs.filter(o => o.t >= 0); cam.getWorldPosition(pos); for (const o of live) o.z = o.p.distanceToSquared(pos); live.sort((a,b) => b.z-a.z);
      live.forEach((o,i) => { const k = o.t/o.life, s = o.s*(.45+.55*Math.min(1,o.t*7))+o.grow*(1-Math.exp(-o.t*1.7)), h = o.heat*Math.max(0,1-o.t/o.cool)*(1.05-.3*Math.min(1,o.t*5)); C.set(o.col); at.aP.setXYZW(i,o.p.x,o.p.y,o.p.z,s); at.aT.setXYZW(i,k*k*.95,o.seed,h,o.r); at.aC.setXYZW(i,C.r,C.g,C.b,o.thick*Math.min(1,o.t*16)*Math.min(1,(1-k)*2.4)); });
      g.instanceCount = live.length; mesh.visible = live.length > 0; for (const k in at) at[k].needsUpdate = true;
      sparks.forEach((o,i) => { const l = o.v.length(), k = 1-o.t/o.life; D.copy(o.v).divideScalar(l||1); Q.setFromUnitVectors(Z,D); em.setMatrixAt(i,M.compose(o.p,Q,S.set(o.w,o.w,Math.max(o.w,l*.035)))); em.setColorAt(i,o.col ? C.copy(o.col).multiplyScalar(Math.min(1,k*2.2)) : C.setRGB(Math.min(1,k*3),.62*k*Math.min(1,k*2)+.06,.16*k*k*k)); });
      em.count = sparks.length; em.visible = sparks.length > 0; em.instanceMatrix.needsUpdate = em.instanceColor.needsUpdate = true;
    }
  };
  return api;
}
