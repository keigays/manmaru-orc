/**
 * ハイオークの音
 * 高笑い、侵略の行進、エンディング曲
 */

/* ---- ハイオークの音と曲 ---- */
/* 声: のこぎり波を2つの共鳴に通して「ハ」の響きにする */
const voice = (f, when, len, v, f1 = 760, f2 = 1180) => {
  const a = snd.ac;
  if (!a || a.state != 'running') return;
  const s = now() + when,
    o = a.createOscillator(),
    o2 = a.createOscillator(),
    m = a.createGain();
  o.type = 'sawtooth';
  o2.type = 'square';
  o.frequency.setValueAtTime(f * 1.12, s);
  o.frequency.exponentialRampToValueAtTime(f * 0.82, s + len);
  o2.frequency.setValueAtTime(f * 0.56, s);
  o2.frequency.exponentialRampToValueAtTime(f * 0.41, s + len);
  m.gain.setValueAtTime(0.0001, s);
  m.gain.exponentialRampToValueAtTime(v, s + 0.025);
  m.gain.setValueAtTime(v, s + len * 0.45);
  m.gain.exponentialRampToValueAtTime(0.0001, s + len);
  for (const [q, w, k] of [
    [f1, 5, 1],
    [f2, 6, 0.7],
    [260, 2, 0.6],
  ]) {
    const b = a.createBiquadFilter(),
      g1 = a.createGain();
    b.type = 'bandpass';
    b.frequency.value = q;
    b.Q.value = w;
    g1.gain.value = k * 2.2;
    o.connect(b);
    o2.connect(b);
    b.connect(g1).connect(m);
  }
  m.connect(snd.fx);
  o.start(s);
  o2.start(s);
  o.stop(s + len + 0.05);
  o2.stop(s + len + 0.05);
  noise(1500, len * 0.4, v * 0.3, 'bandpass', s);
};
Object.assign(SFX, {
  laugh(n) {
    let t = 0;
    voice(120, t, 0.42, 0.8, 640, 1050);
    t += 0.5;
    for (let i = 0; i < n; i++) {
      const l = i == n - 1 ? 0.75 : 0.2;
      voice((i % 2 ? 104 : 112) * (1 + min(i, 5) * 0.03), t, l, 0.75);
      t += l + 0.075;
    }
  },
  curl() {
    tone(420, 110, 0.22, 0.35, 'sawtooth');
    noise(500, 0.2, 0.4);
  },
  crash() {
    noise(520, 0.35, 0.55);
    noise(1900, 0.16, 0.3, 'bandpass');
    tone(110, 40, 0.3, 0.5);
  },
  squeak() {
    const f = 700 + random() * 400;
    tone(f, f * 1.7, 0.09, 0.16, 'square');
    tone(f * 1.6, f * 0.6, 0.13, 0.12, 'triangle', now() + 0.08);
  },
  seize() {
    [98, 117, 147, 196, 233, 294].forEach((f, i) => {
      tone(f, f, 1.1, 0.2, 'sawtooth', now() + i * 0.1);
      tone(f / 2, f / 2, 1.3, 0.25, 'triangle', now() + i * 0.1);
    });
    noise(200, 1.2, 0.6);
  },
  evo() {
    voice(82, 0, 1.9, 0.95, 560, 900);
    noise(300, 1.6, 0.7);
    [73, 110, 147, 220].forEach((f) => tone(f, f * 1.01, 2.2, 0.18, 'sawtooth'));
  },
});
Object.assign(TRK, {
  /* 侵略の行進。奪った国が増えるほど厚くなる */
  5: {
    d: 0.158,
    f(s, t, b) {
      const q = s % 16,
        B = floor(s / 16) % 8,
        n = nTook(),
        r = [38, 38, 34, 36, 38, 41, 34, 33][B];
      if ([0, 3, 6, 8, 11, 14].includes(q)) {
        nt(r, 0.2, 0.4, 'sawtooth', t, b);
        nt(r - 12, 0.26, 0.42, 'triangle', t, b);
      }
      if (q == 0 || q == 8) {
        tone(88, 34, 0.34, 1, 'sine', t, b);
        noise(180, 0.16, 0.4, 'lowpass', t, b);
      }
      if (q == 4 || q == 12) {
        noise(1300, 0.16, 0.4, 'bandpass', t, b);
        tone(170, 90, 0.12, 0.35, 'triangle', t, b);
      }
      if (q % 2 == 0) noise(6000, 0.03, 0.09, 'highpass', t, b);
      if (!q)
        [r + 12, r + 19, r + 24, r + 27].forEach((m) =>
          nt(m, 2.2, 0.055, n > 2 ? 'sawtooth' : 'triangle', t, b),
        );
      const M = [
        62,
        ,
        ,
        62,
        65,
        ,
        69,
        ,
        68,
        ,
        65,
        ,
        62,
        ,
        ,
        ,
        60,
        ,
        ,
        60,
        63,
        ,
        67,
        ,
        65,
        ,
        62,
        ,
        58,
        ,
        ,
        ,
        62,
        ,
        ,
        62,
        65,
        ,
        69,
        ,
        74,
        ,
        ,
        72,
        69,
        ,
        ,
        ,
        70,
        ,
        69,
        ,
        67,
        ,
        65,
        ,
        64,
        ,
        61,
        ,
        57,
        ,
        ,
      ][s % 64];
      if (M && floor(s / 64) % 4 != 3) {
        nt(M, 0.34, 0.17, 'sawtooth', t, b);
        nt(M - 12, 0.36, 0.15, 'triangle', t, b);
        if (n > 3) nt(M + 12, 0.28, 0.06, 'square', t, b);
      }
      if (n > 4 && (q == 14 || q == 15)) tone(150, 80, 0.09, 0.35, 'sine', t, b);
    },
  },
  /* エンディング: 暗い和音から、堂々とした勝利の合唱へ */
  6: {
    d: 0.24,
    f(s, t, b) {
      const q = s % 16,
        B = floor(s / 16),
        c = [
          [36, 48, 51, 55, 60],
          [32, 44, 51, 56, 60],
          [34, 46, 50, 53, 58],
          [31, 43, 50, 55, 59],
          [36, 48, 51, 55, 63],
          [41, 48, 53, 56, 60],
          [32, 44, 48, 51, 60],
          [36, 48, 52, 55, 60],
        ][B % 8];
      if (q % 8 == 0)
        c.forEach((m, i) => {
          nt(m, q ? 1.9 : 2.1, i ? 0.085 : 0.45, i ? 'sawtooth' : 'triangle', t, b);
          nt(m + 12, 2, 0.05, 'sine', t, b);
        });
      const M = [
        60,
        ,
        ,
        ,
        63,
        ,
        67,
        ,
        ,
        ,
        65,
        63,
        62,
        ,
        ,
        ,
        60,
        ,
        ,
        ,
        63,
        ,
        68,
        ,
        ,
        ,
        67,
        65,
        63,
        ,
        ,
        ,
        65,
        ,
        ,
        ,
        62,
        ,
        58,
        ,
        ,
        ,
        60,
        62,
        65,
        ,
        ,
        ,
        67,
        ,
        ,
        ,
        62,
        ,
        59,
        ,
        ,
        ,
        ,
        ,
        ,
        ,
        ,
        ,
        72,
        ,
        ,
        ,
        70,
        ,
        67,
        ,
        ,
        ,
        68,
        70,
        72,
        ,
        ,
        ,
        72,
        ,
        ,
        ,
        68,
        ,
        65,
        ,
        ,
        ,
        67,
        68,
        72,
        ,
        ,
        ,
        75,
        ,
        ,
        ,
        72,
        ,
        68,
        ,
        ,
        ,
        70,
        72,
        75,
        ,
        ,
        ,
        76,
        ,
        ,
        ,
        ,
        ,
        ,
        ,
        79,
        ,
        ,
        ,
        84,
        ,
        ,
      ][s % 128];
      if (M) {
        nt(M, 1, 0.2, 'sawtooth', t, b);
        nt(M - 12, 1.1, 0.18, 'triangle', t, b);
        nt(M + 12, 0.9, 0.05, 'sine', t, b);
      }
      if (q == 0 || q == 6 || q == 8) {
        tone(72, 30, 0.6, q ? 0.6 : 0.95, 'sine', t, b);
      }
      if (B > 3 && q % 4 == 2) noise(1500, 0.14, 0.18, 'bandpass', t, b);
      if (!q && B % 4 == 0) noise(3500, 1.4, 0.16, 'highpass', t, b);
    },
  },
});

LAIR.forEach((p, i) => {
  const d = {
    e: 1,
    n: LEG[i].t + 'のそば',
    x: p.x,
    z: p.z + 8,
    f: PI,
    c: LEG[i].c,
    mx: p.x,
    mz: p.z,
    ok: () => (got.pw >> i) & 1,
  };
  mkDest(d);
  dests.push(d);
});
{
  const d = { e: 1, n: '過去のオークの巣', x: 0, z: 3, f: 0, c: '#9dff8a', mx: 0, mz: 0, ok: () => 1 };
  mkDest(d);
  dests.push(d);
}
