// The woodwork of the street. All of it is made of boards from timber.js, so all of it can be shot to bits.
import * as T from './lib/three.module.js';
const WOOD = '#b08558', DARK = '#8a6248', PALE = '#cfa873', GREY = '#9a8a7c';
const COL = {store:['#2a9a94','#e8432e'],saloon:['#c8452f','#f2b01e'],hotel:['#e6ab2c','#9c4456'],barber:['#c3cbd0','#4a86c4'],sheriff:['#86705c','#4a86c4'],bank:['#4a86c4','#7fb23a']};
export function dress(c) {
  const {W, S, cut, lamp, shove, stage, tex, v3, rnd, houses, cutGeo, drops, sound} = c; let gid = 0;
  const board = (k,w,h,d,x,y,z,o) => W.add(k,w,h,d,x,y,z,o);

  // the front fence: posts, a flat top board the cans stand on, two split rails and rope
  const px = [-10.9,-8.7,-6.6,-4.5,-2.55,-.55], posts = px.map((x,i) => board('wood',.27,1.95+(i*37%5)*.05,.25,x,.95,-7,{color:[DARK,WOOD,DARK][i%3],rot:[0,(i%3-1)*.1,[.03,-.045,.02,-.03,.05,-.035][i]],hp:2.6,stub:1,grp:'fence',back:13.5}));
  const tops = [];
  for (let i=0;i<px.length-1;i++) { const x = (px[i]+px[i+1])/2, l = px[i+1]-px[i], sup = [posts[i],posts[i+1]];
    tops.push(board('wood',l+.1,.13,.5,x,1.435,-6.64,{color:i%2 ? PALE : WOOD,rot:[0,(i%2-.5)*.02,0],grp:'fence',back:13.5,on:sup,hp:1.5}));
    board('wood',l+.34,.17,.15,x,.95,-6.8,{color:i%2 ? WOOD : DARK,rot:[0,0,[.03,-.035,.025,-.02,.035][i]],grp:'fence',back:13.5,on:sup}); board('wood',l+.3,.16,.15,x,.46,-6.8,{color:i%2 ? DARK : WOOD,rot:[0,0,[-.03,.02,-.04,.035,-.02][i]],grp:'fence',back:13.5,on:sup}); }
  posts.forEach((p,i) => { for (const y of i%2 ? [.95] : [.95,.46]) { for (const s of [-1,1]) board('rope',.5,.085,.09,px[i],y,-6.7+s*.012,{color:'#f0d9a8',rot:[0,0,s*.72],ghost:1,grp:'fence',on:[p]}); board('rope',.32,.1,.5,px[i],y+.13,-6.93,{color:'#f0d9a8',panel:1,ghost:1,grp:'fence',on:[p]}); } });
  S.fence.forEach(f => { const x = f.home.x; f.perch = () => tops[px.findIndex((a,i) => x >= a && x < px[i+1])]?.up !== false; });

  // plain fences running off to both sides, so the edges of town are not just sand
  for (const s of [-1,1]) { const at = i => [s*(18.8+i*2.9),-14.5-i*.35], ry = Math.atan2(.35,2.9)*s, o = {grp:'side'+s,back:15}, ps = []; for (let i=0;i<9;i++) { const [x,z] = at(i); ps.push(board('wood',.25,1.6+(i*31%4)*.07,.25,x,.78,z,{...o,color:i%2 ? DARK : WOOD,rot:[0,ry,(i%3-1)*.05],hp:2,stub:1})); }
    for (let i=0;i<8;i++) if (i !== 5) { const [a,b] = at(i), [e,f] = at(i+1); for (const y of [1.15,.55]) board('wood',3.15,.16,.14,(a+e)/2,y,(b+f)/2,{...o,color:(i+(y > 1))%2 ? DARK : WOOD,rot:[0,ry,((i*7+(y > 1 ? 3 : 0))%5-2)*.018],on:[ps[i],ps[i+1]]}); } }

  // telegraph poles with proper arms, and the wire the vultures sit on
  const line = (z,x,y,r,sag) => { const g = 'line'+(gid++), wires = [], cutWire = () => wires.forEach(w => w.visible = false), poles = [-x,x].map((q,i) => { const p = board('wood',r*2,y+.9,r*2,q,(y+.9)/2,z,{color:'#a87c50',hp:3.6,stub:1,grp:g,back:16,fall:() => { cutWire(); c.find('pole'); },rise:() => wires.forEach(w => w.visible = true)});
      const col = '#c79a62'; for (const [dy,n] of [[0,2.7],[-.85,2.2]]) { const arm = board('wood',n,.2,.18,q,y+dy,z+r,{color:col,grp:g,on:[p],back:16,...(dy ? {} : {fall:cutWire})}); for (const s of [-1,1]) { board('wood',.85,.09,.08,q+s*.36,y+dy-.32,z+r,{color:GREY,rot:[0,0,s*.72],grp:g,on:[p],ghost:1}); for (const k of [.42,.29]) board('paint',.14,.26,.14,q+s*k*n,y+dy+.22,z+r,{color:'#2f8f94',grp:g,on:[arm],hp:.5}); } }
      board('rope',r*2+.09,.34,r*2+.09,q,y-1.75,z,{color:'#f0d9a8',panel:1,ghost:1,grp:g,on:[p]}); return p; });
    for (const s of [0,.1,-.1]) { const pts = Array.from({length:11}, (_,i) => { const u = i/10; return v3(-x+2*x*u,y+(s ? (s > 0 ? .33 : -.52) : 0)-(sag+(s > 0 ? -.35 : s ? .3 : 0))*(1-(u*2-1)**2),z+s); }); const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.03,5),c.mat('#2b2230')); stage.add(m); wires.push(m); }
    return () => wires[0].visible; };
  const wire = line(-24.5,9.4,9,.17,1.1); line(-63,7.6,7.4,.14,.9);
  S.vultures.forEach(b => { b.perch = wire; b.fellOff = () => b.hit?.({toy:{}}); });

  // the frame the saloon sign hangs from. Lose the post and everything on it comes down
  { const fall = () => { const s = S.sign; S.ropes.forEach(r => { if (!r.gone) r.cut(); r.m.visible = false; r.gone = 1; }); if (s.kind === 'hang') { s.kind = 'free'; s.t = 0; s.rest = 0; s.pos.y -= .9; s.vel.set(rnd(-.5,.5),0,.8); s.spin.set(-.8,0,rnd(-.5,.5)); } },
      rise = () => { const s = S.sign; s.kind = 'hang'; s.pos.copy(s.home); s.rot.set(0,0,0); s.ang = s.av = 0; s.rest = 0; s.lean = 0; c.mend(s); S.swing = 0; S.ropes.forEach(r => (r.m.visible = true, r.gone = 0)); }, o = {grp:'frame',back:22};
    const p = board('wood',.38,7.2,.38,-8.3,3.6,-25.6,{...o,color:DARK,hp:3.4,stub:1,rise}), b = board('wood',6.8,.32,.32,-5.2,6.85,-25.6,{...o,color:WOOD,on:[p],hp:3,fall}); board('wood',1.9,.2,.2,-7.45,6.1,-25.6,{...o,color:DARK,rot:[0,0,.8],on:[p]});
    for (const x of [-6.6,-3.2]) board('rope',.26,.42,.42,x,6.85,-25.6,{...o,color:'#e6cd9c',panel:1,on:[b],ghost:1}); board('rope',.5,.36,.5,-8.3,6.8,-25.6,{...o,color:'#e6cd9c',panel:1,on:[p],ghost:1}); board('wood',.8,.34,.8,-8.3,.17,-25.6,{...o,color:GREY,panel:1,hp:9}); }

  // houses: sides, roof, porch
  houses.forEach((h,i) => { const f = h.f, w = f.g.w, H = f.g.h, frame = f.mesh.matrixWorld, d = Math.min(7,w*.7), [wall,trim] = COL[f.name], g = 'p'+i, near = i%5 < 3, full = i%5 < 2, o = {frame,grp:g,back:17}, D = full ? 2.1 : 1.7;
    board('siding',w*.94,H*.8,d,0,H*.4,-d/2-.12,{frame,color:new T.Color(wall).multiplyScalar(.3).lerp(new T.Color('#2b2b48'),.45),panel:1,ghost:1}); board('shingle',w*1.0,.16,d*1.05,0,H*.8+.05,-d/2-.12,{frame,color:'#8f5a5e',panel:1,ghost:1});
    for (const s of [-1,1]) for (const u of [.3,.72]) if (near) { board('wood',.08,H*.17,d*.17,s*w*.475,H*.55,-d*u,{frame,color:'#3a3a4c',panel:1,ghost:1}); }
    const deck = .3, top = H*.402, low = H*.342, ph = low-deck+.02, X = [-.47,-.17,.17,.47].map(q => q*w);
    board('planks',w*1.0,deck,D,0,deck/2,D/2+.06,{...o,color:PALE,panel:1,hp:9}); if (near) board('planks',2.1,.15,.55,0,.075,D+.33,{...o,color:WOOD,panel:1,hp:6});
    const P = (near ? X : [X[0],X[3]]).map(x => board('wood',.2,ph,.2,x,deck+ph/2,D-.12,{...o,color:trim,hp:1.6,stub:1}));
    const a = Math.atan((top-low)/D), len = Math.hypot(D+.35,(top-low)*1.15);
    const roofs = [-1,1].map(s => board('shingle',w*.515,.11,len,s*w*.257,(top+low)/2+.06,D/2+.12,{...o,color:trim,panel:1,rot:[a,0,0],hp:3.2,fall:() => c.find('roof'),on:near ? [P[s < 0 ? 0 : 2],P[s < 0 ? 1 : 3]] : [P[s < 0 ? 0 : 1]],needs:near ? 2 : 1}));
    if (!near) return;
    for (const [k,wx] of [167,457,747].entries()) for (const s of [-1,1]) if (full || k !== 1) board('paint',.052*w,H*.2,.07,((wx+94+s*128)/1100-.5)*w*1.03,H*(1-590/1235),.1,{...o,color:trim,panel:1,rot:[0,s*-.16,(k*7%3-1)*.02],hp:.5});
    P.forEach((p,k) => board('wood',.31,.62,.31,X[k],deck+.31,D-.12,{...o,color:trim,panel:1,on:[p],ghost:1}));
    [-1,1].forEach((s,k) => board('paint',w*.515,.24,.09,s*w*.257,low-.02,D+.26,{...o,color:'#efe2c6',on:[roofs[k]],hp:1.2}));
    P.forEach((p,k) => { for (const s of [-1,1]) if (k+s >= 0 && k+s < 4) board('wood',.62,.11,.1,X[k]+s*.2,low-.3,D-.12,{...o,color:trim,rot:[0,0,s*.8],on:[p],ghost:1}); });
    for (const [q,r] of [[0,1],[2,3]]) { const x = (X[q]+X[r])/2, l = X[r]-X[q]; const t = board('wood',l,.11,.14,x,deck+.98,D-.12,{...o,color:trim,on:[P[q],P[r]],hp:1}); if (full) for (let k=1;k<5;k++) board('wood',.09,.92,.09,X[q]+l*k/5,deck+.47,D-.12,{...o,color:'#efe2c6',on:[t],hp:.6}); else board('wood',l,.08,.1,x,deck+.5,D-.12,{...o,color:trim,on:[t],hp:.8}); }
    if (full) { const side = i%2 || i === 6 ? -1 : 1, p = v3(side*w*.3,low-.12,D-.1).applyMatrix4(frame), l = lamp('lantern',.95,p.x,p.y,p.z,{ry:f.rot.y}), r = roofs[side < 0 ? 0 : 1]; l.perch = () => r.up; }
  });
  board('siding',11,13,12,0,6.5,-161.2,{color:'#efe6d6',panel:1,ghost:1});

  // street lamps: a post, an arm over the road and an oil lamp nobody inspected
  for (const [x,z,h,k] of [[-5.6,-15.5,5.1,1.6],[5.2,-16,4.9,1.6],[-6,-31.5,5.1,1.6],[5.9,-32,5,1.6],[-5.7,-52,4.9,1.6],[5.9,-56,4.9,1.6]]) { const s = -Math.sign(x), o = {grp:'lamp'+x,color:'#7a5a6a'};
    const p = board('wood',.28,h,.28,x,h/2,z,{...o,hp:1.7,stub:1}), a = board('wood',1.25,.15,.15,x+s*.5,h-.18,z,{...o,on:[p],hp:1}); board('wood',.95,.1,.1,x+s*.32,h-.55,z,{...o,color:'#8a3a4a',rot:[0,0,-s*-.75],on:[p],ghost:1}); board('wood',.5,.5,.5,x,.25,z,{...o,color:GREY,panel:1,hp:6}); board('paint',.34,.16,.34,x,h+.05,z,{...o,color:'#e8432e',panel:1,on:[p],ghost:1});
    const l = lamp('lantern',k,x+s*.95,h-.24,z,{ry:0}); l.perch = () => a.up; }

  // things people left lying around
  const crate = (s,x,y,z,ry,on) => board('crate',s,s,s,x,y,z,{color:'#f0c878',panel:1,rot:[0,ry,0],hp:1.4,grp:'crates',back:16,crate:1,on:on||[],fall:() => c.turnip(v3(x,y,z),2)});
  const c1 = crate(1.25,9.9,.625,-16.4,.3), c2 = crate(1.15,11.3,.575,-15.2,-.2); crate(1,10.5,1.72,-15.9,.7,[c1]); const c3 = crate(1.2,-1.1,.6,-27.4,.5); const k1 = crate(1.2,-9.2,.6,-21.6,.25), k2 = crate(1,-9.15,1.7,-21.55,-.1,[k1]); crate(1,-10.7,.5,-20.6,-.3); S.keg.perch = () => k2.up;
  const trough = (x,z,ry,g) => { const o = {grp:g,back:16}, m = new T.Matrix4().makeRotationY(ry).setPosition(x,0,z), t = board('planks',2.7,.55,.95,0,.42,0,{...o,frame:m,color:WOOD,panel:1,hp:2.4,fall:() => { sound('splash'); for (let i=0;i<46;i++) drops.add({pos:v3(x+rnd(-1,1),.7,z+rnd(-.4,.4)),vel:v3(rnd(-3,3),rnd(2,6),rnd(-2,3)),t:0,life:2}); }}); board('paint',2.5,.03,.76,0,.7,0,{...o,frame:m,color:'#3fa9bd',panel:1,ghost:1,on:[t]}); for (const s of [-1,1]) board('wood',.2,.3,1.1,s*1,.15,0,{...o,frame:m,color:DARK,on:[t]}); };
  const hitch = (x,z,ry,g) => { const o = {grp:g,back:15,frame:new T.Matrix4().makeRotationY(ry).setPosition(x,0,z)}, a = [-1.5,1.5].map(q => board('wood',.2,1.25,.2,q,.62,0,{...o,color:DARK,stub:1,hp:1.8})); board('wood',3.7,.16,.18,0,1.12,0,{...o,color:WOOD,on:a}); for (const q of [-1.5,1.5]) board('rope',.3,.24,.32,q,1.12,0,{...o,color:'#e6cd9c',panel:1,ghost:1,on:a}); };
  trough(10.1,-24.6,-.72,'t1'); hitch(-9.6,-19.4,.72,'h1'); trough(-7.4,-32.2,.72,'t2'); hitch(8.6,-35.3,-.7,'h2');
  cut('wheel',1.6,2.9,0,-23.5,{mass:.9,ry:-.4,back:9}); cut('wheel',1.5,-2.6,0,-44,{mass:.9,ry:.4,back:9});
  for (const [x,z,h,r] of [[-2,-12.6,.75,.2],[3.6,-14.6,.6,-.3],[8.7,-28.6,1.1,-.2],[-10.8,-41,1.2,.3],[2.6,-47,.9,0],[21,-22,1.5,-.4],[31,-30,2.2,-.6],[-20.5,-16,1.6,.5]]) cut('rock',h,x,0,z,{mass:.8,ry:r,back:9,plain:1});
  // the railway
  for (const z of [-121.1,-122.7]) board('wood',140,.3,.24,0,.36,z,{color:'#5a4a48',ghost:1}); for (let i=0;i<44;i++) board('wood',.7,.2,3,-68+i*3.15,.12,-121.9,{color:DARK,ghost:1});
  // dry grass, one draw call for the lot
  let s = 7; const R = (a,b) => { s = (s*16807)%2147483647; return a+(b-a)*s/2147483647; }, g = cutGeo('grass',1,'base').face, gr = new T.InstancedMesh(g,new T.MeshLambertMaterial({map:tex.grass,side:T.DoubleSide}),150), M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler();
  for (let i=0;i<96;i++) { const z = R(-110,-4), side = R(0,1) < .5 ? -1 : 1, x = side*(i%4 ? R(3.6,8.8) : R(1.2,3.6)), k = R(.32,.72); E.set(0,R(-.5,.5),R(-.08,.08)); gr.setMatrixAt(i,M.compose(v3(x,-.02,z),q.setFromEuler(E),v3(k*R(.8,1.3),k,k))); } for (let i=96;i<150;i++) { const side = i%2 ? 1 : -1, k = R(.4,.95); E.set(0,-side*R(.2,.9),0); gr.setMatrixAt(i,M.compose(v3(side*R(16,46),-.02,R(-60,-3)),q.setFromEuler(E),v3(k*1.2,k,k))); } gr.receiveShadow = true; gr.frustumCulled = false; stage.add(gr);
}
