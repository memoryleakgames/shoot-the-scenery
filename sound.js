// Plays the recordings in snd/toys.mp3. Every sound started life as a real one:
// paintball, airsoft, cap guns, corks, balloons, an ax, a slammed chair. All CC0, from BigSoundBank.com.
import {CLIPS} from './clips.js';
const GAP = {water:.19, fizz:.12, fuse:.3, tick:.07, punch:.05, tommy:.05}; // shortest time between two of the same
const FAR = {kaboom:.25, melt:.05, alarm:.2, moo:.3, boom:.3, gong:0, toot:0, neigh:.4, squawk:.4, find:0}; // how much distance matters, 1 if not listed

export function sounds({settings, slow, ear}) {
  let ac, master, buf, asked; const last = {}, took = {}, lead = {}, level = () => { if (master) master.gain.value = settings.get().sound ? settings.get().volume*1.25 : 0; };
  const file = fetch('snd/toys.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => null);
  function wake() {
    if (!ac) try {
      ac = new (window.AudioContext||window.webkitAudioContext)(); master = ac.createGain(); const c = ac.createDynamicsCompressor(); // keeps a busy street from clipping
      c.threshold.value = -10; c.ratio.value = 5; c.attack.value = .003; c.release.value = .15; master.connect(c).connect(ac.destination); level();
    } catch {}
    if (ac && ac.state !== 'running' && ac.state !== 'closed') ac.resume();
    if (ac && !asked) { asked = true; file.then(a => a && ac.decodeAudioData(a, b => { buf = b; }, () => {})); }
  }
  // mp3 players add a sliver of silence up front, and not all the same one: find it once, from the first clip
  const shift = () => { if (lead.v === undefined) { const d = buf.getChannelData(0), r = buf.sampleRate; let i = Math.floor(.03*r); while (i < r*.4 && Math.abs(d[i]) < .02) i++; lead.v = Math.max(-.02,Math.min(.08,i/r-CLIPS.pistol[0][0]-.004)); } return lead.v; };
  function play(n, at) {
    if (!buf || !settings.get().sound || !CLIPS[n]) return; const now = ac.currentTime; if (now-(last[n] ?? -9) < (GAP[n] || .045)) return; last[n] = now;
    const l = CLIPS[n]; let i = Math.floor(Math.random()*l.length); if (l.length > 1 && i === took[n]) i = (i+1)%l.length; took[n] = i;
    const s = ac.createBufferSource(), g = ac.createGain(), sl = slow() ? .5 : 1; let out = g, v = .88+Math.random()*.12, wait = 0; s.buffer = buf; s.playbackRate.value = sl*(l.length > 1 ? .96+Math.random()*.08 : 1);
    if (at) { const e = ear(at), far = e.d*(FAR[n] ?? 1); v /= 1+far/38; wait = Math.min(.35,far*.0027); // farther off is quieter, duller and a touch late
      if (far > 6) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = Math.max(900,15000/(1+far/16)); g.connect(q); out = q; }
      if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.7,Math.min(.7,e.x*.7)); out.connect(p); out = p; } }
    g.gain.value = v; s.connect(g); out.connect(master); s.start(now+wait,Math.max(0,l[i][0]-.003+shift()),l[i][1]+.03); play.n = (play.n||0)+1; (play.log ||= {})[n] = (play.log[n]||0)+1;
  }
  return {play, wake, level, ready:() => !!buf, state:() => [ac?.state,!!buf,lead.v]};
}
