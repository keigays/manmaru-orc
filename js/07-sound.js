/**
 * 音
 * 効果音と通常BGM。すべてその場で合成
 */

/* ---------- 音(すべてその場で合成) ---------- */
const snd = { ac: null, mus: true, sfx: true };
const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};
{
  const o = store.get('orc-sound');
  if (o) ((snd.mus = o.mus), (snd.sfx = o.sfx));
}
const audioOn = () => {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  if (!snd.ac) {
    const a = (snd.ac = new A());
    const comp = a.createDynamicsCompressor();
    comp.connect(a.destination);
    snd.fx = a.createGain();
    snd.bg = a.createGain();
    snd.fx.gain.value = snd.sfx ? 0.8 : 0;
    snd.bg.gain.value = snd.mus ? 0.3 : 0;
    snd.fx.connect(comp);
    snd.bg.connect(comp);
    const b = (snd.nz = a.createBuffer(1, a.sampleRate, a.sampleRate)),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    snd.next = a.currentTime + 0.2;
    snd.step = 0;
  }
  if (snd.ac.state != 'running') snd.ac.resume().catch(() => {});
};
const tone = (f, f2, t, v, type = 'sine', when = 0, out = snd.fx) => {
  const a = snd.ac;
  if (!a || a.state != 'running') return;
  const s = when || a.currentTime,
    o = a.createOscillator(),
    q = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, s);
  o.frequency.exponentialRampToValueAtTime(max(20, f2), s + t);
  q.gain.setValueAtTime(0.0001, s);
  q.gain.exponentialRampToValueAtTime(v, s + 0.006);
  q.gain.exponentialRampToValueAtTime(0.0001, s + t);
  o.connect(q).connect(out);
  o.start(s);
  o.stop(s + t + 0.02);
};
const noise = (f, t, v, type = 'lowpass', when = 0, out = snd.fx) => {
  const a = snd.ac;
  if (!a || a.state != 'running') return;
  const s = when || a.currentTime,
    o = a.createBufferSource(),
    b = a.createBiquadFilter(),
    q = a.createGain();
  o.buffer = snd.nz;
  b.type = type;
  b.frequency.value = f;
  q.gain.setValueAtTime(v, s);
  q.gain.exponentialRampToValueAtTime(0.0001, s + t);
  o.connect(b).connect(q).connect(out);
  o.start(s, random() * 0.5);
  o.stop(s + t + 0.02);
};
const now = () => (snd.ac ? snd.ac.currentTime : 0);
const SFX = {
  swing() {
    noise(900, 0.12, 0.16, 'bandpass');
  },
  wood() {
    const p = 0.9 + random() * 0.25;
    tone(210 * p, 85, 0.13, 0.5, 'triangle');
    noise(1500, 0.06, 0.35);
  },
  flesh() {
    tone(150 + random() * 30, 55, 0.14, 0.55);
    noise(700, 0.08, 0.4);
  },
  tree() {
    noise(1100, 0.16, 0.4);
    noise(420, 0.5, 0.5, 'lowpass', now() + 0.28);
    tone(75, 38, 0.35, 0.6, 'sine', now() + 0.3);
  },
  man() {
    tone(420, 130, 0.24, 0.22, 'square');
    noise(500, 0.15, 0.35);
  },
  hurt() {
    tone(125, 70, 0.16, 0.5, 'sawtooth');
    noise(380, 0.1, 0.4);
  },
  arrow() {
    noise(2600, 0.13, 0.15, 'bandpass');
  },
  gain(t, big) {
    const b = { hp: 523, atk: 440, reg: 659, spd: 784 }[t],
      n = now();
    (big ? [1, 1.25, 1.5, 2, 2.5] : [1, 1.5]).forEach((m, i) =>
      tone(b * m, b * m, 0.2, 0.2, 'triangle', n + i * 0.075),
    );
  },
  die() {
    [196, 155, 116, 78].forEach((f, i) => tone(f, f * 0.8, 0.35, 0.35, 'sawtooth', now() + i * 0.17));
  },
  back() {
    [262, 330, 392, 523].forEach((f, i) => tone(f, f, 0.28, 0.22, 'triangle', now() + i * 0.09));
  },
  heal() {
    const f = 880 + random() * 300;
    tone(f, f * 1.3, 0.16, 0.05);
  },
  key() {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => {
      tone(f, f, 0.5, 0.2, 'triangle', now() + i * 0.11);
      tone(f * 2, f * 2, 0.3, 0.06, 'sine', now() + i * 0.11 + 0.04);
    });
    tone(131, 131, 1.2, 0.3, 'triangle', now());
  },
  tele() {
    tone(180, 1500, 0.45, 0.3, 'triangle');
    tone(270, 2200, 0.45, 0.12, 'sine');
    noise(3000, 0.4, 0.15, 'bandpass');
  },
  clunk() {
    tone(320, 70, 0.16, 0.6, 'square');
    noise(2400, 0.08, 0.5, 'bandpass');
    tone(90, 45, 0.3, 0.6, 'sine', now() + 0.18);
  },
  rumble() {
    for (let i = 0; i < 9; i++) {
      noise(160, 0.6, 0.7, 'lowpass', now() + i * 0.38);
      tone(48 + random() * 14, 34, 0.5, 0.5, 'sine', now() + i * 0.38);
    }
  },
  open() {
    [110, 165, 220, 277, 330, 440].forEach((f, i) =>
      tone(f, f * 1.004, 2.6, 0.16, 'triangle', now() + i * 0.16),
    );
  },
  crit() {
    tone(1250, 2500, 0.13, 0.28, 'triangle');
    tone(190, 48, 0.24, 0.6, 'sawtooth');
    noise(3200, 0.12, 0.4, 'bandpass');
  },
  place() {
    [392, 523].forEach((f, i) => tone(f, f, 0.5, 0.14, 'triangle', now() + i * 0.14));
  },
};
const PENTA = [220, 261.6, 293.7, 329.6, 392, 440, 523.3],
  MEL = [
    0, -1, 3, -1, 2, -1, -1, 1, 4, -1, 3, -1, -1, 2, -1, -1, 0, -1, 3, -1, 5, -1, 4, -1, 3, -1, 1, -1, 2, -1,
    -1, -1, 5, -1, -1, 4, -1, 3, -1, -1, 6, -1, 5, -1, 3, -1, -1, -1, 2, -1, 3, -1, 4, -1, 2, -1, 0, -1, -1,
    -1, -1, -1, -1, -1,
  ];
setInterval(() => {
  const a = snd.ac;
  if (!a || a.state != 'running' || !snd.mus) return;
  if (snd.next < a.currentTime) snd.next = a.currentTime + 0.05;
  while (snd.next < a.currentTime + 0.35) {
    if (track) {
      const k = TRK[track];
      if (k) k.f(snd.step, snd.next, snd.bg);
      snd.step++;
      snd.next += k ? k.d : 0.2;
      continue;
    }
    const s = snd.step,
      t = snd.next,
      b = snd.bg,
      m = MEL[s % 64],
      bar = floor(s / 16) % 4,
      root = [55, 55, 65.4, 49][bar];
    if (m >= 0 && floor(s / 64) % 3 != 2) {
      tone(PENTA[m] * 2, PENTA[m] * 2, 0.32, 0.26, 'triangle', t, b);
      tone(PENTA[m] * 4, PENTA[m] * 4, 0.1, 0.07, 'sine', t, b);
    }
    if ([0, 6, 10].includes(s % 16)) tone(95, 45, 0.24, 0.7, 'sine', t, b);
    if ([4, 12, 15].includes(s % 16)) tone(190, 120, 0.12, 0.3, 'triangle', t, b);
    if (s % 2 == 0 || fight > 0) noise(6000, 0.04, fight > 0 ? 0.13 : 0.06, 'highpass', t, b);
    if (s % 8 == 0) tone(root * 2, root * 2, 0.75, 0.3, 'triangle', t, b);
    snd.step++;
    snd.next += 0.155;
  }
}, 90);
