// The City: one long avenue at sundown. Its own kind of trouble is water: hydrants, roof tanks and, if both hydrants open, the whole street.
import * as T from './lib/three.module.js';
export const NAMES = ['t_donut','t_laundry','t_phones','t_bodega','t_gym','t_office','donut','taxi','hydrant','signal','lamphead','pigeon','rat','cart','meter','news','lizard','ape','blimp','skyA','t_video','t_bijou','manhole','piano','mime','bigad','pot','eltrain','duck','wash1','wash2','wash3','deco','plane','l_h','l_o','l_t','l_e','l_l','tanker','rockets','propane','cone','zapper','washer','flame','_brick','_asphalt','_walk','_csky'];
export const FINDS = [
  ['donut','Free delivery','Knock the donut off the roof.'],
  ['hydrant','Splash zone','Open a hydrant the hard way.'],
  ['lights','Lights out','Shoot out both street lights.'],
  ['lizard','Morning breath','Bother the lizard before the coffee kicks in.'],
  ['ape','No parking','Get the ape\'s attention.'],
  ['gas','Under pressure','Find out what the steam pipe is for.'],
  ['chain','Rush hour','Set off the gas main without shooting it.'],
  ['planes','Cleared for landing','Bring down all three planes.'],
  ['hotel','Spell check','Make the hotel sign say HOT.'],
  ['truck','Gary\'s fault','Blow up the gas truck.'],
  ['works','Everything must go','Light the fireworks.'],
  ['taxis','Off duty','Knock over both taxis.'],
  ['cart','Lunch rush','Knock over the hot dog cart.'],
  ['birds','Meeting adjourned','Send all five pigeons home.'],
  ['tank','Indoor pool','Break open a rooftop water tank.'],
  ['escape','Fire drill','Take down a fire escape.'],
  ['blimp','Ad space','Let the air out of the blimp.'],
  ['wash','Laundry day','Bring down the washing.'],
  ['ad','Ad blocker','Take down the billboard.'],
  ['mime','Strong, silent type','Knock over the mime.'],
  ['train','Signal problems','Stop the elevated train.'],
  ['flood','Street cleaning','Run both hydrants at once.'],
  ['duck','Duck crossing','Hit something that floats by in a flood.'],
  ['piano','Moving day','Let go of the piano.'],
];
const IRON = '#7478a8', TRIM = '#e9d3a6', WALLS = {t_video:'#3f8f6a',t_bijou:'#a8505c',t_donut:'#c8452f',t_laundry:'#1f8a86',t_phones:'#e6ab2c',t_bodega:'#8e5bb5',t_gym:'#e9dfcc',t_office:'#4a86c4'}, AWN = {t_video:'#e8432e',t_bijou:'#f2b01e',t_donut:'#e98ab0',t_laundry:'#3f7fc4',t_phones:'#8a3a4a',t_bodega:'#7fb23a',t_gym:'#e8432e',t_office:'#3f7fc4'};
const BLOCKS = [ // name, x, z, height, turn
  ['t_donut',-15,-19,11.6,.8],['t_office',-15.2,-47,24,.86],['t_bodega',-13.6,-64,17,.84],['t_phones',-12.4,-80,21,.8],
  ['t_bijou',-21.5,-1.5,12.6,1.2],['t_video',22,-1,17.5,-1.2],['t_laundry',15.8,-16,19.5,-.86],['t_gym',15.4,-48,16.5,-.86],['t_phones',14.4,-66,14.6,-.84],['t_donut',12.6,-83,17,-.8]];
// flowerpots: [row, window] on the near fronts, left (-) and right (+)
const POTS = {'t_donut-':[[2,0],[2,1]],'t_laundry+':[[2,1],[3,0]],'t_office-':[[3,1]],'t_bijou-':[[1,1]],'t_video+':[[2,1]]};
let c, S, wave;
export function build(ctx) {
  c = ctx; S = c.S; const {W, cut, stage, tex, v3, houses, sky, rnd} = c, board = (k,w,h,d,x,y,z,o) => W.add(k,w,h,d,x,y,z,o), flat = (w,d,x,y,z,m) => { const q = new T.Mesh(new T.PlaneGeometry(w,d),m); q.rotation.x = -Math.PI/2; q.position.set(x,y,z); q.receiveShadow = true; stage.add(q); return q; };
  // blacktop, paint and sidewalks
  tex._asphalt.repeat.set(26,24); flat(320,300,0,0,-90,new T.MeshLambertMaterial({map:tex._asphalt})).renderOrder = 2;
  const line = new T.MeshLambertMaterial({color:'#ffc845'}), white = new T.MeshLambertMaterial({color:'#f4ead2'});
  for (let i=0;i<20;i++) if (i !== 5 && i !== 6) flat(.28,2.9,0,.02,-1-i*5.4,line); for (const z of [-27.2,-43]) for (let i=0;i<9;i++) flat(.78,3.2,-6+i*1.5,.02,z,white);
  tex._walk.repeat.set(1,1); const slab = (w,d,x,z) => { const g = new T.BoxGeometry(w,.3,d), u = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position; for (let i=0;i<u.count;i++) u.setXY(i,(p.getX(i)+x)/5,(n.getY(i) ? p.getZ(i)+z : p.getY(i)+p.getZ(i))/5); const m = new T.Mesh(g,new T.MeshLambertMaterial({map:tex._walk})); m.position.set(x,.15,z); m.receiveShadow = true; stage.add(m); };
  for (const s of [-1,1]) { slab(34,32,s*24.2,-9.2); slab(34,64,s*24.2,-77); for (const [z,l] of [[-9.2,32],[-77,64]]) board('paint',.3,.36,l,s*7.1,.18,z,{color:'#b9a9b0',panel:1,hp:1e9,tough:2}); }
  sky(tex._csky,5,1100,340,92);

  // the skyline, a few blocks of somebody else's problems
  for (const [x,z,h,ry] of [[-48,-150,58,0],[46,-152,56,0],[-2,-172,46,0],[-92,-120,60,.7],[92,-122,60,-.7],[-78,-60,52,1.1],[78,-60,52,-1.1],[-88,2,56,1.5],[88,2,56,-1.5]]) cut('skyA',h,x,-1,z,{kind:'fixed',plain:1,mass:99,ry});

  S.iron = {}; S.tanks = []; S.potted = 0; S.pots = []; S.fronts = [];
  for (const [n,x,z,h,ry] of BLOCKS) {
    const f = cut(n,h,x,.3,z,{kind:'fixed',ry,plain:1,mass:99}), w = f.g.w, d = 9, near = z > -50; f.house = 1; c.pose(f); S.fronts.push(f); houses.push({inv:f.inv,min:v3(-w*.47,0,-d-.12),max:v3(w*.47,h*.93,-.12),f});
    const frame = f.mesh.matrixWorld, o = {frame,grp:'b'+x,back:17}, F = {t_video:4,t_bijou:3,t_donut:3,t_bodega:3,t_laundry:4,t_gym:4,t_phones:5,t_office:5}[n], U = h/(800+F*248), Y = q => h-q*U, X = q => (q-550)*U;
    board('brick',w*.9,h*.92,d,0,h*.46,-d/2-.14,{frame,color:new T.Color(WALLS[n]).multiplyScalar(.55).lerp(new T.Color('#3a3560'),.3),panel:1,ghost:1});
    // awning in stripes over the shop window
    const ay = Y(800+F*248-354); for (let i=0;i<10;i++) board('paint',57*U,.09,1.75,X(118+i*57),ay,.78,{...o,color:i%2 ? AWN[n] : '#f4ead2',panel:1,rot:[.42,0,0],hp:.9});
    if (!near) continue;
    for (const [row,col] of POTS[n+(x < 0 ? '-' : '+')]||[]) { const p = v3(X([221,431,641,851][col]),Y(250+row*248+158),.3).applyMatrix4(frame); S.pots.push(cut('pot',1.25,p.x,p.y,p.z,{mass:.5,pops:1,plain:1,ry,back:12})); }
    // iron fire escape down one side of the front
    const L = 2.7*(h/18), ex = X(770), lv = [], gone = () => { S.iron[x] = (S.iron[x]||0)+1; if (S.iron[x] > 9) c.find('escape'); }; for (let i=1;i<F;i++) { const y = Y(250+i*248+186); const p = board('paint',L*1.35,.12,1.25,ex,y,.72,{...o,color:IRON,panel:1,hp:2.4,fall:gone}); lv.push(y); for (const s of [-1,0,1]) board('paint',.08,1,.08,ex+s*L*.66,y+.52,1.28,{...o,color:IRON,on:[p],hp:.6,fall:gone}); for (const k of [.55,1]) board('paint',L*1.38,.08,.08,ex,y+k,1.3,{...o,color:IRON,on:[p],hp:.8,fall:gone}); }
    for (let i=0;i<lv.length-1;i++) { const H = lv[i]-lv[i+1], a = Math.atan2(L*.9,H), l = Math.hypot(L*.9,H); for (const s of [0,.34]) board('paint',.09,l,.09,ex,(lv[i]+lv[i+1])/2,.55+s*1.3,{...o,color:IRON,rot:[0,0,a*(i%2 ? -1 : 1)],hp:1}); }
    // roof: a wooden water tank, because every roof has one
    if (n !== 't_donut' && n !== 't_bijou') { const tx = -w*.2, tz = -3.4, ty = h*.93, r = 1.35, legs = [[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b]) => board('wood',.2,2.1,.2,tx+a,ty+1,tz+b,{...o,color:'#8a6248',hp:1.8,stub:1})), tk = {n:0,p:v3(tx,ty+3.2,tz+1.2).applyMatrix4(frame),dir:v3(0,0,1).transformDirection(frame)}, spill = () => { if (++tk.n === 3) { tk.t = 3.4; S.tanks.push(tk); c.sound('gush',tk.p); c.find('tank'); c.quip(['That was also the drinking water.','The penthouse has a pool now.']); } }, dk = board('planks',3,.2,3,tx,ty+2.1,tz,{...o,color:'#b08558',panel:1,on:legs,needs:2,hp:3});
      for (let i=0;i<10;i++) { const a = i/10*6.283; board('wood',.88,2.5,.14,tx+Math.sin(a)*r,ty+3.4,tz+Math.cos(a)*r,{...o,color:i%2 ? '#c98f5a' : '#a87450',rot:[0,a,0],on:[dk],hp:1.6,fall:spill}); }
      for (let i=0;i<10;i++) { const a = i/10*6.283+.3; board('shingle',1.05,.1,1.75,tx+Math.sin(a)*.76,ty+5.05,tz+Math.cos(a)*.76,{...o,color:'#c2483a',panel:1,rot:[.6,a,0],on:[dk],hp:1.4}); } }
  }

  // the donut: on a frame over the shop until somebody disagrees
  { const f = c.cuts().find(q => q.name === 't_donut'), p = v3(0,11.6*.985,1.1).applyMatrix4(f.mesh.matrixWorld), h = 5.6, o = {frame:f.mesh.matrixWorld,grp:'sign',back:17};
    for (const s of [-1,1]) board('paint',.24,3.4,.24,s*1.9,11.6*.985+1.2,.75,{...o,color:IRON,hp:9}); board('paint',5,.24,.24,0,11.6*.985+.6,.75,{...o,color:IRON,hp:9});
    S.donut = cut('donut',h,p.x,p.y+3.1,p.z,{kind:'fixed',anchor:'mid',mass:4,plain:1,ry:.5,hit:q => { if (q.toy.water || S.roll) return; S.roll = {x:0,y:0,s:'fall'}; c.sound('snap',S.donut.pos); c.find('donut'); c.quip(['Delivery is free. Stopping it is extra.','Somebody call a very large cup of coffee.']); }}); }

  const zap = (q,y) => { const p = q.pos.clone(); p.y += y; c.sound('glass',p); c.burst(p,new T.Color('#ffd257'),8); if (c.real()) { c.F.flash(p,.35); for (let i=0;i<16;i++) c.F.spark(p,v3(rnd(-3,3),rnd(-1,4),rnd(-1,3)),rnd(.4,1.1),rnd(.03,.06)); } }; S.sigs = new Set();
  // traffic lights on arms over the avenue, and two street lights
  const pole = (x,z,s,h,l,g) => { const o = {color:IRON,grp:g,back:18}, p = board('paint',.32,h,.32,x,h/2,z,{...o,hp:3.4,stub:1}); board('paint',.7,.7,.7,x,.6,z,{...o,color:'#55557a',panel:1,hp:9}); return board('paint',l,.2,.2,x+s*l/2,h-.25,z,{...o,on:[p],hp:2.4}); };
  for (const [x,z,s,l,h] of [[-8.3,-25,1,6.2,8.6],[8.3,-45,-1,6.4,9]]) { const a = pole(x,z,s,h,l,'sig'+x); for (const k of [.55,.96]) { const q = cut('signal',2.7,x+s*l*k,h-.3,z+.05,{kind:'hang',mass:1.6,plain:1,limit:.6,back:18,hit:p => { if (p.toy.water || S.sigs.has(q)) return; zap(q,-1.3); S.sigs.add(q); if (S.sigs.size > 3) { c.quip(['It was only ever a suggestion.']); } }}); q.perch = () => a.up; } }
  S.outs = new Set(); for (const [x,z] of [[7.9,-13.5],[-7.9,-36.5]]) { const s = -Math.sign(x), a = pole(x,z,s,7.4,2.2,'lamp'+x), q = cut('lamphead',1.15,x+s*2.5,7.4,z,{kind:'hang',mass:1,plain:1,pops:1,ry:0,back:20,hit:p => { if (p.toy.water || S.outs.has(x)) return; S.outs.add(x); zap(q,-.6); if (S.outs.size > 1) c.find('lights'); }}); q.perch = () => a.up; }

  // the regulars
  const honk = p => { if (!p.toy.water && S.t > (S.honkT||0)) { S.honkT = S.t+.6; c.sound('honk',S.taxi.pos); } }, cab = () => { c.quip(['Still off duty.','The meter is running. Emotionally.']); if (S.taxi.down && S.taxi2.down) c.find('taxis'); };
  S.taxi = cut('taxi',3.1,-4.2,0,-21.6,{mass:1.5,back:12,ry:.12,hit:honk,fell:cab}); S.taxi2 = cut('taxi',3,-3.6,0,-53,{mass:1.4,back:12,ry:-.2,hit:honk,fell:cab}); S.cart = cut('cart',4.3,10.4,.3,-21.5,{mass:1.3,ry:-.32,back:12,fell:() => { c.find('cart'); c.quip(['We said ask us nothing.']); for (let i=0;i<9;i++) weiner(S.cart.pos.clone().add(v3(rnd(-1,1),2.2,.2)),v3(rnd(-6,4),rnd(6,12),rnd(0,8))); }});
  cut('news',1.9,-8.4,.3,-11.4,{mass:1.2,ry:.3,back:12}); cut('meter',2,-7.8,.3,-17.6,{mass:.9,ry:.2,back:10}); cut('meter',2,8,.3,-8.4,{mass:.9,ry:-.2,back:10}); cut('rat',1.5,-10.6,.3,-8.4,{mass:.8,ry:-.1,back:8,fell:() => c.quip(['I live here. You are visiting.','The pizza is fine. Thank you for asking.'])});
  S.birds = new Set(); for (const [x,z,k] of [[-4.9,-9.4,1.25],[-6.2,-10.6,1.05],[-.6,-30,1.3],[-1.6,-34,1.2],[5.4,-37,1.3]]) cut('pigeon',k,x,0,z,{mass:.5,back:7,ry:rnd(-.3,.3),pops:1}).leave = () => { S.birds.add(x); c.sound('flap',v3(x,1,z)); if (S.birds.size > 4) { c.find('birds'); c.quip(['This could have been an email.']); } };
  const open = S.open = q => { q.jet = 14; c.sound('gush',q.pos); c.find('hydrant'); }, hyd = (x,z) => { const q = cut('hydrant',1.9,x,.3,z,{kind:'fixed',mass:9,plain:1,hit:p => { if (p.toy.water) return; open(q); }}); return q; }; S.hyd = [hyd(6.3+1.6,-24.2),hyd(-8,-46.5)];

  // the famous ones, a safe distance away
  S.lizard = cut('lizard',34,-5,-2,-105,{kind:'fixed',mass:99,plain:1,ry:.06,hit:p => { if (p.toy.water) return; S.lizard.jolt = 1; c.find('lizard'); if (!S.breath) { S.breath = .001; c.sound('gush',S.lizard.pos); c.focus(() => new T.Vector3(16,38,-106),4.4,new T.Vector3(-8,-6,62),true); c.quip(['Sorry. Dark roast.','I have a nine o\'clock.','That was the decaf.']); } }});
  cut('deco',40,19.5,-1,-107.4,{kind:'fixed',mass:99,plain:1});
  S.ape = cut('ape',20.5,19.8,29.5,-106.4,{kind:'fixed',mass:99,plain:1,ry:-.1,hit:p => { if (p.toy.water) return; S.ape.jolt = 1; c.find('ape'); c.quip(['I came up here for the quiet.','The elevator is out. Ask me how I know.','I am validated for two hours.']); }});
  S.blimp = cut('blimp',12,-12,64,-150,{kind:'hang',mass:5,plain:1,limit:.2,hit:p => { if (p.toy.water || S.blimp.air) return; S.blimp.air = .001; c.sound('whoosh',S.blimp.pos); c.find('blimp'); c.quip(['Your ad was here.']); }});
  extras(board,flat); trouble(board);
  for (const q of c.cuts()) if (q.kind === 'fixed' && (q.name === 'skyA' || q.home.z < -84 && q.name !== 'zapper')) { q.mesh.children[1].visible = false; if (q.name === 'skyA') q.mesh.children[2].visible = false; } // nobody walks around behind these
}
// a hot dog, thrown
function weiner(p, v) { const g = new T.Group(), a = new T.Mesh(new T.CapsuleGeometry(.13,.62,6,12),c.solid('#c8432f')), b = new T.Mesh(new T.CapsuleGeometry(.17,.42,6,12),c.solid('#e0a45c')); b.position.set(0,0,-.09); b.scale.z = .8; g.add(a,b); g.position.copy(p); c.turnip({m:g,v,s:c.rnd(-9,9)}); }
function extras(board, flat) {
  const {cut, v3} = c, bl = n => BLOCKS.findIndex(b => b[0] === n), front = n => S.fronts[bl(n)].mesh.matrixWorld;
  // the gas main: a cover in the road and a striped pipe letting off steam
  const G = S.gas = {x:3.9,z:-21,t:-1}; S.hole = flat(1,1,G.x,.03,G.z,new T.MeshBasicMaterial({color:'#07050b'})); S.hole.geometry.dispose(); S.hole.geometry = new T.CircleGeometry(1.2,24); S.hole.renderOrder = 4; S.hole.visible = false;
  S.lid = cut('manhole',2.7,G.x,.06,G.z,{kind:'fixed',anchor:'mid',mass:3,plain:1,hit:p => { if (!p.toy.water) poke(); }}); S.lid.rot.x = -Math.PI/2;
  let under = null; G.pipe = [0,1,2,3,4].map(i => under = board('paint',.86,.56,.86,G.x,.34+i*.56,G.z,{color:i%2 ? '#f4ead2' : '#f07a2e',panel:1,grp:'pipe',hp:.8,on:under ? [under] : [],fall:() => poke()}));
  // washing across the avenue
  S.line = board('rope',22,.13,.13,0,18.6,-42,{color:'#f4ead2',grp:'line',hp:.4}); S.wash = [['wash1',-5.6],['wash2',-1.9],['wash3',1.6],['wash1',5.2]].map(([n,x]) => { const q = cut(n,2.9,x,18.7,-42,{kind:'hang',pops:1,mass:.45,plain:1}); q.perch = () => S.line.up; return q; });
  // the piano, on a rope that has seen better days
  { const f = front('t_office'), o = {frame:f,grp:'piano',back:20}, x = 1.8, y = 21.6, B = board('wood',.36,.36,5.4,x,y,2.5,{...o,color:'#8a6248',hp:5}), R = board('rope',.17,3.4,.17,x,y-1.8,4.7,{...o,color:'#f4ead2',on:[B],hp:.35}), p = v3(x,y-3.4,4.7).applyMatrix4(f);
    S.piano = cut('piano',4.1,p.x,p.y,p.z,{kind:'hang',mass:3,plain:1,limit:.35,ry:.5,hit:q => { if (!q.toy.water) c.sound('plink',S.piano.pos); }}); S.piano.rope = R; }
  // a billboard over the picture house
  { const i = bl('t_bijou'), f = front('t_bijou'), h = BLOCKS[i][3]*.93, o = {frame:f,grp:'ad',back:20,color:IRON}, legs = [-3,0,3].map(x => board('paint',.26,2,.26,x,h+.9,-1,{...o,hp:1.8,stub:1})), p = v3(0,h+1.7,-.8).applyMatrix4(f); board('paint',8,.2,.2,0,h+1.3,-1,{...o,on:legs,needs:2,hp:3});
    S.ad = cut('bigad',5,p.x,p.y,p.z,{kind:'fixed',mass:5,plain:1,ry:BLOCKS[i][4],hit:q => { if (q.toy.water || S.ad.kind === 'free') return; S.adN = (S.adN||0)+Math.max(.6,q.toy.push||0); if (S.adN > 7) dropAd(); }}); S.ad.legs = legs; }
  // the elevated line
  for (const x of [-27,-9.4,9.4,27]) for (const z of [-97.5,-92.5]) board('paint',.7,5,.7,x,2.5,z,{color:'#5d6394',panel:1,hp:1e9,tough:2});
  for (let i=-4;i<5;i++) { for (const z of [-98,-92]) board('paint',20,1.1,.4,i*20,5.2,z,{color:'#6a70a6',panel:1,hp:1e9,tough:2}); board('planks',20,.3,6,i*20,5.7,-95,{color:'#8a7a94',panel:1,hp:1e9,tough:2}); }
  S.train = cut('eltrain',5.8,-90,5.8,-94,{kind:'fixed',mass:99,plain:1,hit:p => { if (p.toy.water) return; if (!(S.held > 0)) { c.sound('honk',S.train.pos); c.quip(['We are being held by the toy ahead of us.','The next train is also this train.']); } S.held = 4; c.find('train'); }}); S.trainW = 0;
  S.mime = cut('mime',3.7,10.9,.3,-11.2,{mass:.58,plain:1,ry:-.25,back:12,fell:() => { c.find('mime'); c.quip(['...']); }});
  // the street, in case of water
  wave ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 256; const x = k.getContext('2d'); x.fillStyle = '#2f86b8'; x.fillRect(0,0,256,256); x.fillStyle = '#56b4d8'; for (let j=0;j<16;j++) for (let i=0;i<16;i++) { x.beginPath(); x.arc(i*16+(j%2)*8,j*16+8,1.5+2.6*(.5+.5*Math.sin(j*.785)),0,7); x.fill(); }
    x.lineCap = 'round'; for (const [col,w] of [['#0d2233',9],['#e8f8ff',5]]) { x.strokeStyle = col; x.lineWidth = w; for (let i=0;i<7;i++) { const y = 20+i*34, a = 12+i*53%160; x.beginPath(); for (let u=0;u<74;u+=5) x.lineTo(a+u,y+Math.sin(u*.18)*5); x.stroke(); } }
    const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2,16); t.anisotropy = 4; return t; })();
  S.sea = flat(14,118,0,-.2,-54,new T.MeshLambertMaterial({map:wave,transparent:true,opacity:.86})); S.sea.renderOrder = 4; S.sea.visible = false; S.flood = 0;
  S.ducks = [-3.6,2.4,-.6,4.2,-5].map((x,i) => { const q = cut('duck',2.1+(i%3)*.5,x,0,-58-i*9,{kind:'fixed',mass:1,plain:1,ry:-.2,hit:p => { c.sound('quack',q.pos); if (p.toy.water) return; q.dizzy = q.dizzy||.001; c.find('duck'); c.quip(['Unbothered.','Quack, but dry.']); }}); q.on = false; return q; });
}
function poke(chain) { const G = S.gas; if (G.t >= 0) return; G.t = 0; G.chain = chain||G.near; c.sound('rattle',S.lid.pos); c.sound('fizz',S.lid.pos); c.focus(() => new T.Vector3(G.x,1.6,G.z),4.6,new T.Vector3(-3.4,1.8,12),true); }
function blow() {
  const G = S.gas, l = S.lid; c.bang(new T.Vector3(G.x,.7,G.z),{r:7,reach:9.5}); c.find('gas'); if (G.chain) c.find('chain'); S.hole.visible = true;
  l.kind = 'free'; l.vel.set(-1.6,25,4.2); l.spin.set(9,2,4); l.rest = 0; l.up1 = 1; for (const b of G.pipe) if (b.up) c.W.drop(b,{toy:{}});
  c.after(.5,() => { if (!(S.hyd[0].jet > 0)) S.open(S.hyd[0]); }); c.after(3.6,() => c.quip(['We have been smelling that since March.','Please hold for the gas company.']));
}
function dropAd() { const q = S.ad; if (q.kind === 'free') return; q.kind = 'free'; q.vel.set(Math.sin(q.rot.y),0,Math.cos(q.rot.y)).multiplyScalar(4.4); q.vel.y = 2; q.spin.set(1.1,0,.25); q.rest = 0; c.sound('crack',q.pos); c.sound('clang',q.pos); c.find('ad'); c.quip(['You have used all of your free ads.']); }
function more(dt) {
  const {v3, rnd} = c, G = S.gas, l = S.lid, P = S.piano;
  if (G.t < 0) { if ((G.s = (G.s||0)+dt) > .16) { G.s = 0; c.F.puff(v3(G.x,G.pipe[4].up ? 3 : .4,G.z),v3(rnd(-.2,.5),rnd(1,1.8),rnd(-.2,.2)),.34,rnd(1.3,2.2),{grow:1,rise:.7,col:'#efe6f2',thick:.42}); } }
  else if (G.t < 1.25) { G.t += dt; l.pos.y = .06+Math.abs(Math.sin(G.t*46))*.16*G.t; l.rot.z += rnd(-.05,.05); if (Math.random() < dt*40) c.F.puff(v3(G.x+rnd(-1.2,1.2),.3,G.z+rnd(-1,1)),v3(rnd(-2,2),rnd(2,5),rnd(-1,2)),.3,rnd(.5,1),{heat:.5*G.t,grow:.9,rise:1,col:'#e8dfe8',thick:.6}); if (G.t >= 1.25) blow(); }
  if (l.up1 && l.rest) { l.up1 = 0; c.sound('clang',l.pos); S.shake = Math.max(S.shake,.35); }
  if (P.on && !P.rope.up && !P.drop) { P.drop = 1; P.vy = 0; c.sound('snap',P.pos); c.focus(() => P.pos.clone().add(v3(0,-1,0)),3.6,v3(3,-1,13),true); }
  if (P.on && P.drop) { P.vy -= 15*dt; P.pos.y += P.vy*dt; P.rot.z += dt*.12; if (P.pos.y < 4.3) {
    const at = P.pos.clone(); at.y = .8; c.sound('piano',at); S.shake = .9; P.pos.y = .2; c.tear(P,'piano',4.1,.8); for (const k of ['#f4ead2','#2b2b38','#f4ead2']) c.burst(at,new T.Color(k),12,null,1);
    for (const q of c.cuts()) if (q.on && q !== P && q.kind !== 'fixed' && q.kind !== 'hang' && q.pos.distanceTo(at) < 7) c.shove(q,q.pos.clone().sub(at).setY(0).normalize(),4); c.W.blast(at,3.4,2.4,{toy:{}}); c.find('piano'); c.after(1.1,() => c.quip(['It was in tune this morning.','Second floor, you said.'])); } }
  if (S.ad.kind === 'fixed' && S.ad.legs.filter(b => b.up).length < 2) dropAd();
  for (const q of S.pots) if (q.on && q.kind === 'free') { if (!q.cnt) { q.cnt = 1; if (++S.potted === 4) { c.quip(['They were doing so well.']); } } if (q.pos.y < .75) { q.on = false; c.sound('glass',q.pos); c.burst(q.pos,new T.Color('#d98050'),9,null,1); c.burst(q.pos,new T.Color('#4a3328'),6,null,1); } }
  if (S.wash.every(q => q.kind === 'free')) c.find('wash');
  // roof tanks empty themselves over the front of the building
  for (const k of S.tanks) if (k.t > 0) { k.t -= dt; k.w = (k.w||0)+dt*130; while (k.w > 1) { k.w--; const v = k.dir.clone().multiplyScalar(rnd(3,7)); v.x += rnd(-1.4,1.4); v.y = rnd(-.5,2.4); c.drops.add({pos:k.p.clone().add(v3(rnd(-1.2,1.2),rnd(-.6,.6),0)),vel:v,t:0,life:4}); } if (Math.random() < dt*5) c.damp.add({pos:k.p.clone().addScaledVector(k.dir,rnd(5,9)).setY(.34),t:0,life:12,s:rnd(.8,1.8),r:rnd(0,6)}); }
  // blimp: out of air and out of ideas
  const b = S.blimp; if (b.air && b.on) { b.air += dt; const t = b.air, k = Math.min(1,t*2); b.pos.x += Math.cos(t*2.6)*34*k*dt; b.pos.y += (Math.sin(t*3.7)*26-t*3.2)*k*dt; b.rot.z = Math.sin(t*2.6)*1.1; b.mesh.scale.setScalar(Math.max(.14,1-t*.15)); if (Math.random() < dt*26) c.F.puff(b.pos,v3(rnd(-3,3),rnd(-3,3),2),1.6,.9,{grow:2,col:'#f6eadf',thick:.5}); if (t > 6.2 || b.pos.y < 14) { b.on = false; c.sound('pop',b.pos); } }
  // the train is on its way, eventually
  const tr = S.train; if (S.held > 0) S.held -= dt; else if (S.trainW > 0) S.trainW -= dt; else { if (!tr.sang && tr.pos.x > -50) { tr.sang = 1; c.sound('rattle',tr.pos); } tr.pos.x += dt*17; tr.pos.y = 5.8+Math.abs(Math.sin(S.t*9))*.07; if (tr.pos.x > 90) { tr.pos.x = -90; S.trainW = 5; tr.sang = 0; } }
  // two open hydrants are one too many
  if (S.hyd.every(q => q.jet > 0) && !S.flood) { S.flood = .001; c.find('flood'); c.sound('gush',v3(0,0,-30)); c.quip(['Alternate side parking is suspended.']); }
  if (!S.flood) return;
  S.flood += dt; const f = S.flood, up = Math.min(1,f/3.5)*Math.min(1,Math.max(0,(34-f)/4)), y = -.05+.33*up; S.sea.visible = up > 0; S.sea.position.y = y; wave.offset.y += dt*.09; wave.offset.x = Math.sin(f*.5)*.02;
  for (const q of [S.taxi,S.taxi2]) if (!q.down) { q.pos.y = Math.max(0,y*.9+Math.sin(f*1.7+q.home.x)*.09*up); q.rot.z = Math.sin(f*1.3+q.home.x)*.035*up; }
  for (const [i,q] of S.ducks.entries()) { if (f < 2 || q.pos.z > 3 || up <= 0) { q.on = false; continue; } q.on = true; q.pos.z += 5.2*up*dt; q.pos.x = q.home.x+Math.sin(f*.6+i)*.9; q.pos.y = y-.5+Math.sin(f*2.1+i*2)*.13; q.rot.z = Math.sin(f*1.8+i)*.1; if (q.dizzy) { q.dizzy += dt; q.rot.y = -.2+Math.min(12.566,q.dizzy*9); if (q.dizzy > 1.5) { q.dizzy = 0; q.rot.y = -.2; } } }
  if (f > 34) { S.flood = 0; S.sea.visible = false; for (const q of S.ducks) { q.on = false; q.pos.copy(q.home); } for (const q of [S.taxi,S.taxi2]) if (!q.down) { q.pos.y = 0; q.rot.z = 0; } }
}

export function step(dt) {
  more(dt); mayhem(dt); for (const q of c.cuts()) if (q.leave && q.kind === 'free') { q.leave(); q.leave = 0; } // pigeons count however they were sent home
  const D = S.donut, r = S.roll;
  if (r) { // it has the near lane to itself: off the roof, through the cones, off the far curb, and back to lean on the cab
    if (r.s === 'fall') { r.y -= 15*dt; D.pos.y += r.y*dt; D.pos.x += 3.1*dt; D.pos.z += (-15-D.pos.z)*Math.min(1,dt*2.2); D.rot.y += (0-D.rot.y)*Math.min(1,dt*3); D.rot.z -= dt*.9; const g = D.pos.x < -7 ? 3.1 : 2.8; if (D.pos.y < g) { D.pos.y = g; if (r.y < -4) { r.y *= -.36; c.sound('boom',D.pos); S.shake = .5; c.burst(D.pos.clone().setY(.5),new T.Color('#ff9ac0'),10); } else r.s = 'roll'; } }
    else if (r.s === 'roll') { const back = r.b, v = back ? -Math.max(.9,Math.min(4.6,(D.pos.x+4.4)*.95)) : 6.6; D.pos.x += v*dt; D.pos.z += (-16-D.pos.z)*Math.min(1,dt*3); D.rot.z -= v*dt/2.7; const g = D.pos.x < -7 ? 3.1 : 2.8; D.pos.y += (g+Math.abs(Math.sin(D.pos.x*.8))*.1-D.pos.y)*Math.min(1,dt*9); if (!back && D.pos.x > 4.4) { r.b = 1; c.sound('boom',D.pos); S.shake = .3; c.burst(new T.Vector3(7,.6,-16),new T.Color('#ff9ac0'),10); } if (back && D.pos.x < -3.6) r.s = 'tip'; }
    else if (r.s === 'tip' || r.s === 'done') { const lim = S.taxi.down ? 1.44 : 1.2; if ((r.a||0) < lim) { r.s = 'tip'; r.a = (r.a||0)+dt*(.35+(r.a||0)*3); if (r.a >= lim) { r.a = lim; r.s = 'done'; c.sound('flop',D.pos); S.shake = .3; c.burst(D.pos,new T.Color('#ff9ac0'),12); if (!S.taxi.down) c.sound('honk',S.taxi.pos); } } D.rot.x = -r.a; D.pos.y = .3+2.5*Math.cos(r.a); D.pos.z = -16-2.6*Math.sin(r.a); }
    if (r.s !== 'done' && r.s !== 'tip') for (const q of c.cuts()) if (q !== D && q.on && q.kind === 'stand' && !q.down && Math.abs(q.pos.z-D.pos.z) < 1.2 && Math.abs(q.pos.x-D.pos.x) < 2.2 && D.pos.y < 5) { c.shove(q,new T.Vector3(.8,.1,-.6),9); c.sound('knock',q.pos); } }
  for (const q of S.hyd) if (q.jet > 0) { q.jet -= dt; const k = Math.min(1,q.jet); q.n = (q.n||0)+dt*150*k; while (q.n > 1) { q.n--; const a = Math.random()*6.283, w = Math.random()*1.5; c.drops.add({pos:q.pos.clone().add(new T.Vector3(0,1.7,0)),vel:new T.Vector3(Math.cos(a)*w,(10+Math.random()*3.4)*k,Math.sin(a)*w),t:0,life:3}); } if ((q.f = (q.f||0)+dt) > .16) { q.f = 0; c.sound('fizz',q.pos); if (Math.random() < .6) c.damp.add({pos:new T.Vector3(q.pos.x+(Math.random()-.5)*4,.33,q.pos.z+(Math.random()-.5)*3),t:0,life:9,s:.5+Math.random()*.8,r:Math.random()*6}); } }
  for (const [q,w,sp] of [[S.lizard,.012,.5],[S.ape,.03,.9]]) { q.jolt = Math.max(0,(q.jolt||0)-dt*.8); q.rot.z = Math.sin(S.t*sp)*w+Math.sin(S.t*26)*.035*q.jolt; }
  const b = S.blimp; if (!b.air) { b.pos.x -= dt*1.1; if (b.pos.x < -95) b.pos.x = 95; }
}

// ---------------------------------------------------------------- things that go up, and small far things for the sniper
const CONF = ['#ff5a7a','#ffd257','#5ad1ff','#9be15a','#d98bff','#ffffff'].map(q => new T.Color(q)), POP = ['#e8432e','#f2b01e','#3f7fc4'];
// an explosion with no street under it. z: size
function airburst(p, z = 1, quiet) { c.sound(quiet ? 'boom' : 'kaboom',p); if (c.real()) c.F.explode(p,.5,z); else for (const k of POP) { c.burst(p,new T.Color(k),8,null,1); for (let i=0;i<3;i++) c.F.puff(p,new T.Vector3(c.rnd(-5,5)*z,c.rnd(-2,6)*z,c.rnd(-2,2)),z*1.6,1.3,{grow:z*1.4,col:'#f6eadf',thick:.8}); } }
// one bomb can set off the next
function boom(b, o) { b.gone = 1; const p = b.q.pos.clone(); p.y = .8; c.bang(p,o); for (const n of S.bombs) if (!n.gone && n.q.pos.distanceTo(b.q.pos) < o.r+3) c.after(.45,() => n.go()); }
function trouble(board) {
  const {cut, v3, rnd} = c, front = n => S.fronts[BLOCKS.findIndex(b => b[0] === n)]; S.bombs = []; S.rockets = []; S.planes = []; S.downed = 0; S.show = 0; S.breath = 0;
  const bomb = (q,go) => { const b = {q}; b.go = () => { if (b.lit || b.gone || !q.on) return; b.lit = 1; go(b); }; S.bombs.push(b); return b; }, touchy = f => ({hit:p => { if (p.toy.water) return; p.thru = 0; f(); },fell:() => f()});
  // the hot dog cart runs on gas
  const pr = cut('propane',1.8,8,.3,-20.6,{mass:1.5,plain:1,ry:-.2,back:12,...touchy(() => PR.go())}), PR = bomb(pr,b => { c.sound('fizz',pr.pos); b.shaky = 1; c.focus(() => pr.pos.clone().add(v3(0,1,0)),4,v3(-4,1.6,11),true); c.after(.55,() => { if (!pr.on) return; const main = S.gas.t < 0; if (main) { S.gas.near = 1; c.after(.5,() => poke(1)); } c.tear(pr,'propane',1.8,1.4); const s = S.hole.visible; boom(b,{r:4.4,reach:6}); if (!S.cart.down) c.shove(S.cart,v3(.5,0,-.8),12); if (!s) c.quip(['Medium rare. Then well done.']); }); });
  // a gas truck, parked the way Gary parks
  const tk = S.truck = cut('tanker',5.4,-1.6,0,-73,{mass:9,plain:1,ry:.16,back:14,...touchy(() => TK.go())}), TK = bomb(tk,b => { b.shaky = 1; c.sound('gush',tk.pos); c.focus(() => tk.pos.clone().add(v3(0,3,0)),5,v3(6,3,30),true); c.after(.8,() => { if (!tk.on) return; c.tear(tk,'tanker',5.4,2); boom(b,{r:9,reach:17}); c.find('truck'); for (const [x,y,t] of [[-4,4,.22],[4,6,.45],[0,11,.7]]) c.after(t,() => airburst(v3(-1.6+x,y,-72),1.7,1)); c.after(1.8,() => c.quip(['Gary would like a word.','The sign did say gas.'])); }); });
  // fireworks, final sale
  const fw = S.fw = cut('rockets',3.2,1.7,0,-34,{mass:2.4,plain:1,ry:.16,back:14,...touchy(() => FW.go())}), FW = bomb(fw,b => { b.shaky = 1; c.sound('fuse',fw.pos); c.after(.9,() => { c.find('works'); S.show = 5.2; S.next = 0; S.nth = 0; c.quip(['No refunds.']); }); c.after(6.4,() => { if (!fw.on) return; c.tear(fw,'rockets',3.3,1.3); boom(b,{r:4.5,reach:7}); }); });
  // traffic cones: the donut's favorite thing
  for (const [x,z] of [[-1.2,-16.2],[.4,-15.8],[2,-16.3],[-5.4,-64],[6.6,-65],[7,-67]]) cut('cone',1.15,x,0,z,{mass:.35,plain:1,ry:rnd(-.3,.3),back:12});
  cut('meter',2,-7.9,.3,-52,{mass:.9,ry:.2,back:10}); cut('meter',2,7.9,.3,-54,{mass:.9,ry:-.2,back:10}); cut('news',1.9,8.6,.3,-62,{mass:1.2,ry:-.3,back:12});
  // power poles, with a gray box each that would rather be left alone
  for (const [x,z] of [[-8.6,-55],[-8.6,-71],[-8.4,-87],[8.6,-88]]) { const g = 'zap'+x+z, m = board('wood',.36,10,.36,x,5,z,{color:'#7a5a4a',grp:g,hp:4,stub:1}), s = -Math.sign(x); board('wood',3.4,.22,.22,x,9.4,z,{color:'#7a5a4a',grp:g,on:[m],hp:2});
    const q = cut('zapper',1.9,x+s*1.05,7.2,z+.2,{kind:'fixed',mass:1.4,plain:1,hit:p => { if (p.toy.water && Math.random() < .9) return; if (!q.on || q.dead) return; q.dead = 1; const at = q.pos.clone(); at.y += 1; airburst(at,.62,1); zapped(at); c.tear(q,'zapper',1.9,.8); c.W.blast(at,1.9,2.6,{toy:{}}); c.quip(['The block has lost its cable.','Nobody was using that. Probably.']); }}); q.perch = () => m.up; }
  // a hotel sign with one letter too many. Two, really.
  { const X = 9.4, z = -58.6; board('paint',.3,14.6,.3,X+1.5,11.9,z-.3,{color:IRON,grp:'hotel',hp:9,tough:2}); for (const y of [6.2,11.9,17.6]) board('paint',4,.2,.2,X+1.2,y,z-.45,{color:IRON,grp:'hotel',hp:9});
    S.letters = ['h','o','t','e','l'].map((n,i) => { const q = cut('l_'+n,2.7,X,16.6-i*2.76,z,{kind:'fixed',mass:.8,plain:1,hit:p => { if (p.toy.water || q.kind === 'free') return; q.kind = 'free'; q.vel.set(rnd(-2,2),rnd(3,5),rnd(3,5)); q.spin.set(rnd(-3,3),rnd(-1,1),rnd(-3,3)); q.rest = 0; zapped(q.pos.clone().add(v3(0,1.4,.3)));
      const left = S.letters.map((l,j) => l.kind === 'free' ? '' : 'HOTEL'[j]).join(''); if (left === 'HOT') { c.find('hotel'); c.quip(['Now it is just honest.']); } else if (left === 'HOTE') c.quip(['Now it is French.']); else if (left === 'HOE' || left === 'HO') c.quip(['Now it is a garden center.']); else if (left === 'HOTL') c.quip(['Now it is a startup.']); else if (!left) c.quip(['Vacancy.']); }}); return q; }); }
  // two window washers with one job
  { const G = front('t_gym'), f = G.mesh.matrixWorld, o = {frame:f,grp:'wash2',back:20}, X = -G.g.w*.2, at = (x,y,z) => v3(x,y,z).applyMatrix4(f), hw = 1.36, top = 15.9, ropes = [-hw,hw].map(x => { const arm = board('paint',.16,.16,2.6,X+x,top,.6,{...o,color:IRON,hp:9}); return board('rope',.17,3.9,.17,X+x,top-1.95,1.7,{...o,color:'#f4ead2',on:[arm],hp:.3}); }), p = at(X,top-3.7,1.7);
    const q = S.washer = cut('washer',2.8,p.x,p.y,p.z,{kind:'hang',mass:1.6,plain:1,limit:.5,ry:-.86,back:20,hit:p => { if (!p.toy.water && S.t > (S.wq||0)) { S.wq = S.t+4; c.quip(['We are on break.','You missed a spot.']); } }}); q.ropes = ropes; q.perch = () => ropes.some(b => b.up); }
  // three toy airplanes and one ape who has had enough of them
  for (let i=0;i<3;i++) { const q = cut('plane',4.6,0,60,-128,{kind:'fixed',anchor:'mid',mass:1,plain:1,hit:p => { if (p.toy.water || q.hurt) return; q.hurt = .001; c.sound('whoosh',q.pos); airburst(q.pos,.6,1); q.vx = q.dx||0; q.vy = 1; c.focus(() => q.pos,3.4,v3(-6,2,20),true); }}); q.ph = i*2.094; S.planes.push(q); }
  // the breath: a white core in a blue sleeve
  const tube = (r,col,op) => { const g = new T.CylinderGeometry(r,r*.45,1,14,1,true); g.translate(0,.5,0); const m = new T.Mesh(g,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,fog:false})); m.visible = false; m.renderOrder = 6; c.stage.add(m); return m; }; S.beam = [tube(2.3,'#2f7fff',.55),tube(1.35,'#7fe0ff',.8),tube(.65,'#ffffff',1)];
}
function zapped(p) { c.sound('glass',p); c.burst(p,CONF[2],6); if (c.real()) { c.F.flash(p,.4); for (let i=0;i<26;i++) c.F.spark(p,new T.Vector3(c.rnd(-6,6),c.rnd(-1,8),c.rnd(-2,5)),c.rnd(.4,1.3),c.rnd(.05,.1),CONF[i%3 ? 2 : 5]); } }
function bloom(p, col) { c.sound('pop',p); c.sound('crack',p); c.F.flash(p,.5); for (let i=0;i<95;i++) { const a = Math.random()*6.283, u = Math.random()*2-1, r = Math.sqrt(1-u*u), v = c.rnd(12,17); c.F.spark(p,new T.Vector3(Math.cos(a)*r*v,u*v+3,Math.sin(a)*r*v),c.rnd(1.2,2.2),p.y > 12 ? .24 : .07,i%5 ? col : CONF[5]); } }
function mayhem(dt) {
  const {v3, rnd} = c, U = new T.Vector3(0,1,0);
  for (const b of S.bombs) if (b.shaky && b.q.on && !b.gone) { b.q.sx = Math.sin(S.t*60)*.05; if (Math.random() < dt*22) c.F.puff(b.q.pos.clone().add(v3(rnd(-.4,.4),b.q.g.h*.8,.3)),v3(rnd(-1,1),rnd(1,3),0),.35,.9,{heat:.7,cool:.4,grow:.7,rise:1,col:'#d8d0cc',thick:.6}); }
  // the show: rockets go up, mostly
  if (S.show > 0 && S.fw.on) { S.show -= dt; S.next -= dt; if (S.next <= 0) { S.next = rnd(.18,.34); const n = S.nth++, p = S.fw.pos.clone().add(v3(rnd(-1,1),2.6,0)), col = CONF[n%5]; let v = v3(rnd(-7,7),rnd(24,31),rnd(-9,-2)), aim = null;
    if (n%5 === 3) { const l = c.cuts().filter(q => q.on && !q.down && (q.kind === 'stand' || q.name === 'signal') && q !== S.fw && !S.bombs.some(b => b.q === q) && q.pos.distanceTo(p) < 34); aim = l[Math.random()*l.length|0]; if (aim) v = aim.pos.clone().add(v3(0,aim.kind === 'hang' ? -1.2 : aim.g.h*.5,0)).sub(p).normalize().multiplyScalar(24).add(v3(0,1.5,0)); }
    S.rockets.push({p,v,col,aim,t:0,life:aim ? 1.6 : rnd(.85,1.2)}); c.sound('whoosh',p); } }
  S.rockets = S.rockets.filter(r => { r.t += dt; r.p.addScaledVector(r.v,dt); if (!r.aim) r.v.y -= 9*dt; for (let i=0;i<2;i++) c.F.spark(r.p,v3(rnd(-1,1),rnd(-3,0),rnd(-1,1)),rnd(.25,.6),.07,r.col); if (r.aim && r.p.distanceTo(r.aim.pos) < 2.6) { bloom(r.p,r.col); if (r.aim.on) { r.aim.hit?.({toy:{push:1.5},vel:r.v},0,0,r.v); c.shove(r.aim,r.v.clone().setY(0).normalize(),7); } return false; } if (r.t > r.life || r.p.y < .2) { bloom(r.p,r.col); return false; } return true; });
  // planes: round and round until somebody helps
  for (const q of S.planes) { if (!q.on) continue; if (!q.hurt) { const a = S.t*.33+q.ph, x = 17+Math.sin(a)*19, y = 50+Math.sin(a*2+q.ph)*5+Math.cos(a)*2; q.dx = Math.cos(a)*6.3; q.pos.set(x,y,-101+Math.cos(a)*4); q.rot.z = -Math.cos(a)*.42; q.rot.y = Math.cos(a)*.35; }
    else { q.hurt += dt; q.vy -= 9*dt; q.pos.x += (q.vx+Math.sin(q.hurt*7)*7)*dt; q.pos.y += q.vy*dt; q.pos.z += 5*dt; q.rot.z += dt*5.5; for (let i=0;i<2;i++) if (Math.random() < dt*32) c.F.puff(q.pos,v3(rnd(-1,1),rnd(0,2),0),1.1,rnd(1.4,2.4),{heat:.8,cool:.35,grow:1.8,rise:1,col:'#5a5048',thick:.9}); if (q.pos.y < 24 || q.hurt > 3.4) { airburst(q.pos,1.5); c.tear(q,'plane',4.6,1.3); if (++S.downed === 3) { c.find('planes'); c.after(1,() => c.quip(['Finally. Some peace.'])); } else c.quip(['The ape says thank you.','Everyone parachuted. Everyone is fine.']); S.ape.jolt = 1; } } }
  // the washers, on however many ropes are left
  const w = S.washer; if (w.kind === 'hang' && !w.perch()) { w.kind = 'free'; w.vel.set(.8,1,1.5); w.spin.set(.7,0,1.6); w.rest = 0; } if (w.kind === 'hang') { const [a,b] = w.ropes.map(r => r.up), to = a === b ? 0 : a ? -.42 : .42; w.lean = (w.lean||0)+(to-(w.lean||0))*Math.min(1,dt*3); if (to && !w.said) { w.said = 1; c.sound('snap',w.pos); c.quip(['We are fine. This is fine.']); } } else if (w.said !== 2) { w.said = 2; c.quip(['We landed in the awning. We are fine.']); }
  // the breath
  if (S.breath) { const t = S.breath += dt, L = S.lizard, on = t > .8 && t < 2.7, g = L.g; const glow = t < .8 ? t/.8*(.55+.45*Math.sin(t*40)) : on ? .8 : Math.max(0,1-(t-2.7)*2)*.6; L.front.emissive.setRGB(.02*glow,.13*glow,.34*glow);
    if (on && !S.fired) { S.fired = 1; S.hitN = 0; c.sound('whoosh',L.pos); S.shake = .6; }
    const k = Math.min(1,Math.max(0,(t-.8)/1.9)), from = v3(.375*g.w,.785*g.h,.6).applyMatrix4(L.mesh.matrixWorld), to = v3(62-k*32,50+k*22,-138), d = to.clone().sub(from), l = d.length(); d.normalize();
    S.beam.forEach((m,i) => { m.visible = on; if (!on) return; m.position.copy(from); m.quaternion.setFromUnitVectors(U,d); const f = (1+.16*Math.sin(S.t*70+i*2))*Math.min(1,(t-.8)*8,(2.7-t)*8); m.scale.set(f,l*Math.min(1,(t-.8)*7),f); });
    if (on) for (const q of S.planes) if (q.on && !q.hurt) { const e = q.pos.clone().sub(from), u = e.dot(d); if (u > 0 && u < l && e.addScaledVector(d,-u).setZ(0).length() < 3) { q.hurt = .001; q.vx = q.dx; q.vy = 1; airburst(q.pos,.6,1); } }
    if (on && k > .5 && !S.rude) { S.rude = 1; S.ape.jolt = 1; c.quip(['Do you MIND?','Every single morning, Gary.']); }
    if (on && k > S.hitN*.24+.1) { S.hitN++; airburst(to.clone().add(v3(0,0,2)),2.3,S.hitN%2); }
    if (t > 5) { S.breath = 0; S.fired = 0; S.rude = 0; L.front.emissive.setRGB(0,0,0); } }
}
