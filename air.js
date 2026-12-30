// Air between things. Far stuff turns pale and loses its hard black ink before it loses its color, thicker near the ground,
// plus soft sheets of haze between the blocks, soft shadows where things touch the ground, and dust drifting close to you.
import * as T from './lib/three.module.js';
export const AIR = {uAir:{value:new T.Vector4(110,20,.7,.6)}, uTint:{value:new T.Vector3(1,1,1)}, uDeep:{value:new T.Vector4(1,1,1,60)}, uAirOn:{value:1}}; // how far it reaches, how high, the most it hides, how much it softens ink
export const breathe = s => { Object.assign(s.uniforms,AIR); };
T.Material.prototype.onBeforeCompile = breathe;
const C = T.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth; varying float vAirY;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvFogDepth = -mvPosition.z; vAirY = (vec4(mvPosition.xyz,0.)*viewMatrix).y+cameraPosition.y;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying float vFogDepth; varying float vAirY; uniform float fogNear; uniform float fogFar; uniform vec4 uAir; uniform vec3 uTint; uniform vec4 uDeep; uniform float uAirOn;\n#endif';
C.fog_fragment = `#ifdef USE_FOG
  if (uAirOn > .5) {
    float fd = max(0.,vFogDepth-fogNear), up = clamp(vAirY/uAir.y,0.,1.), lum = dot(gl_FragColor.rgb,vec3(.3,.59,.11));
    float a = (1.-exp(-fd/uAir.x))*mix(1.12,.72,up), ink = (1.-smoothstep(.06,.42,lum))*(1.-exp(-fd/(uAir.x*.42)))*uAir.w;
    a = min(a,uAir.z); a += (1.-a)*ink*.55;
    gl_FragColor.rgb = mix(mix(gl_FragColor.rgb,vec3(lum),a*.12),fogColor*mix(uTint,vec3(1.),up)*mix(vec3(1.),uDeep.rgb,1.-exp(-fd/uDeep.w)),a);
  } else gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear+30.,fogFar,vFogDepth));
#endif`;
const pic = (w,h,f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'),w,h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
let sheetTex, spotTex, moteTex;
const paints = () => { if (sheetTex) return;
  sheetTex = pic(64,128,(x,w,h) => { const d = x.createImageData(w,h); for (let i=0;i<h;i++) for (let j=0;j<w;j++) { const v = i/(h-1), u = Math.min(j,w-1-j)/(w*.22), k = Math.pow(v,1.7)*Math.min(1,u)*Math.min(1,(1-v)*14+.25), o = (i*w+j)*4; d.data[o] = d.data[o+1] = d.data[o+2] = 255; d.data[o+3] = 255*k; } x.putImageData(d,0,0); });
  spotTex = pic(64,64,(x) => { const g = x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.45,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,64,64); });
  moteTex = pic(32,32,x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(16,16,11,0,7); x.fill(); }); };
let sheets = [], spots, motes, bits = [], kit = null; const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Z = new T.Vector3(), H = new T.Color();
// o: near, reach, high, most, ink, tint, sheets [[z,width,height,strength]], motes {n,color,size,area:[x,y,z near,z far]}, shade (color of the soft shadows)
export function air(stage, o, houses, cuts) {
  paints(); kit = {stage,o,houses,cuts}; AIR.uAir.value.set(o.reach,o.high,o.most,o.ink); AIR.uTint.value.set(...o.tint); AIR.uDeep.value.set(...o.deep); for (const m of sheets) m.material.dispose(); spots?.dispose(); motes?.geometry.dispose(); motes?.material.dispose();
  sheets = o.sheets.map(([z,w,h,k,x = 0]) => { const m = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:sheetTex,transparent:true,opacity:k,depthWrite:false,fog:false})); m.position.set(x,h/2-.4,z); m.renderOrder = 5; m.userData.k = k; stage.add(m); return m; });
  spots = new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:spotTex,color:o.shade,transparent:true,opacity:.5,depthWrite:false}),64); spots.frustumCulled = false; spots.renderOrder = 3; stage.add(spots);
  bits = Array.from({length:o.motes.n},() => ({p:place(o.motes.area,{}),s:Math.random()*9,v:.12+Math.random()*.3})); const g = new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(o.motes.n*3),3));
  motes = new T.Points(g,new T.PointsMaterial({map:moteTex,color:o.motes.color,size:o.motes.size,transparent:true,opacity:.6,depthWrite:false,fog:false})); motes.frustumCulled = false; motes.renderOrder = 6; stage.add(motes); show(AIR.uAirOn.value);
}
const place = (a,p) => { p.x = (Math.random()*2-1)*a[0]; p.y = Math.random()*a[1]; p.z = a[2]+Math.random()*(a[3]-a[2]); return p; };
export function show(on) { AIR.uAirOn.value = on ? 1 : 0; for (const m of [...sheets,spots,motes]) if (m) m.visible = !!on; }
export function stir(dt, fog, calm, clear = 0) { // clear: 0 to 1, looking through a scope cuts most of the haze
  if (!kit || !AIR.uAirOn.value) return; const {o,houses,cuts} = kit; AIR.uAir.value.z = o.most*(1-clear*.6); AIR.uAir.value.w = o.ink*(1-clear*.6); for (const m of sheets) { m.material.opacity = m.userData.k*(1-clear*.6); const k = 1-Math.exp(m.position.z/o.deep[3]); fog.getRGB(H,T.SRGBColorSpace); m.material.color.setRGB(...['r','g','b'].map((q,i) => Math.min(1,H[q]*o.tint[i]*(1+(o.deep[i]-1)*k))),T.SRGBColorSpace); }
  let n = 0; const put = (x,y,z,w,d,ry) => { if (n < 64) spots.setMatrixAt(n++,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(-Math.PI/2,ry,0,'YXZ')),Z.set(w,d,1))); };
  for (const h of houses) { const f = h.f; if (f) put(f.pos.x,f.pos.y+.03,f.pos.z,f.g.w*1.3,4.6,f.rot.y); }
  for (const q of cuts()) if (q.on && !q.down && q.kind !== 'hang' && !q.house && q.pos.y < .6 && q.pos.y > -.2 && q.pos.z > -70 && Math.abs(q.rot.x) < .5) put(q.pos.x,q.pos.y+.035,q.pos.z+.1,q.g.w*1.05,Math.min(2.2,q.g.w*.62),q.rot.y);
  spots.count = n; spots.instanceMatrix.needsUpdate = true;
  const a = motes.geometry.attributes.position, A = o.motes.area; bits.forEach((b,i) => { if (!calm) { b.s += dt; b.p.x += (b.v+Math.sin(b.s)*.12)*dt; b.p.y += Math.cos(b.s*.7)*.1*dt; if (b.p.x > A[0]) b.p.x = -A[0]; } a.setXYZ(i,b.p.x,b.p.y,b.p.z); }); a.needsUpdate = true;
}
