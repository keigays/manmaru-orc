/**
 * ボスの音とBGM
 * ボス用の効果音と、過去の世界・ボス3体の曲
 */

/* ---- 音と専用BGM ---- */
Object.assign(SFX, {
  boom() {
    noise(260, 0.5, 0.8);
    tone(95, 32, 0.55, 0.8);
    noise(1800, 0.12, 0.3, 'bandpass');
  },
  ice() {
    [1568, 2093, 2637, 3136].forEach((f, i) =>
      tone(f * (0.97 + random() * 0.06), f * 0.98, 0.35, 0.09, 'triangle', now() + i * 0.025),
    );
    noise(5000, 0.18, 0.25, 'highpass');
  },
  fire() {
    noise(700, 0.45, 0.5);
    tone(170, 50, 0.4, 0.35, 'sawtooth');
  },
  clang() {
    tone(720, 690, 0.18, 0.16, 'square');
    tone(1130, 1090, 0.25, 0.1, 'triangle');
  },
  rumble2() {
    for (let i = 0; i < 3; i++) noise(180, 0.4, 0.6, 'lowpass', now() + i * 0.15);
  },
  roar(i) {
    const f = [300, 95, 62][i];
    tone(f, f * 0.55, 1.5, 0.4, 'sawtooth');
    tone(f * 1.5, f * 0.7, 1.3, 0.22, i ? 'sawtooth' : 'triangle', now() + 0.05);
    noise([1800, 600, 300][i], 1.3, 0.5, 'lowpass');
  },
  shield() {
    [392, 523, 784, 1047].forEach((f, i) => tone(f, f, 0.7, 0.16, 'triangle', now() + i * 0.04));
  },
  rebirth() {
    [330, 415, 494, 659, 831, 988, 1319].forEach((f, i) => {
      tone(f, f, 0.8, 0.15, 'triangle', now() + i * 0.08);
      tone(f * 2, f * 2, 0.5, 0.05, 'sine', now() + i * 0.08);
    });
  },
  power() {
    [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => {
      tone(f, f, 1, 0.16, 'triangle', now() + i * 0.12);
      tone(f / 2, f / 2, 1.2, 0.12, 'sine', now() + i * 0.12);
    });
  },
  warn() {
    tone(880, 880, 0.09, 0.13, 'square');
    tone(880, 880, 0.09, 0.13, 'square', now() + 0.13);
  },
});
let track = 0;
const setTrack = (n) => {
  if (track == n) return;
  track = n;
  snd.step = 0;
  if (snd.ac) snd.next = snd.ac.currentTime + 0.35;
};
const mf = (m) => 440 * pow(2, (m - 69) / 12),
  nt = (m, l, v, ty, t, b) => tone(mf(m), mf(m), l, v, ty, t, b);
const TRK = {
  1: {
    d: 0.19,
    f(s, t, b) {
      const q = s % 16,
        B = floor(s / 16),
        c = [
          [50, 57, 62, 65],
          [48, 55, 60, 64],
          [53, 60, 65, 69],
          [55, 58, 62, 67],
        ][floor(B / 2) % 4];
      if (!(s % 32)) c.forEach((m, i) => nt(m, 5.8, i ? 0.13 : 0.24, i % 2 ? 'sine' : 'triangle', t, b));
      const M = [
        74,
        ,
        ,
        77,
        ,
        76,
        ,
        74,
        ,
        ,
        72,
        ,
        69,
        ,
        ,
        ,
        72,
        ,
        ,
        74,
        ,
        ,
        69,
        ,
        ,
        ,
        67,
        ,
        ,
        ,
        ,
        ,
        77,
        ,
        ,
        79,
        ,
        77,
        ,
        76,
        ,
        ,
        74,
        ,
        72,
        ,
        ,
        ,
        74,
        ,
        69,
        ,
        72,
        ,
        ,
        ,
        74,
        ,
        ,
        ,
        ,
        ,
        ,
      ][s % 64];
      if (M && B % 8 < 6) {
        nt(M, 0.7, 0.2, 'sine', t, b);
        nt(M, 0.6, 0.06, 'sine', t + 0.38, b);
        nt(M + 12, 0.3, 0.03, 'triangle', t, b);
      }
      if ([0, 7, 10].includes(q)) tone(82, 48, 0.35, 0.6, 'sine', t, b);
      if (q == 4 || q == 13) tone(240, 170, 0.1, 0.16, 'triangle', t, b);
      if (fight > 0 && q % 2 == 0) noise(4000, 0.05, 0.12, 'highpass', t, b);
    },
  },
  2: {
    d: 0.128,
    f(s, t, b) {
      const q = s % 12,
        B = floor(s / 12) % 16,
        hot = boss && boss.ultDone,
        c = [
          [57, 60, 64, 71],
          [53, 57, 60, 64],
          [48, 55, 64, 67],
          [52, 55, 59, 66],
          [50, 57, 60, 65],
          [57, 60, 64, 69],
          [53, 57, 65, 69],
          [52, 56, 59, 64],
        ][floor(B / 2)];
      const n = c[[0, 1, 2, 3, 2, 1][q % 6]] + (q > 5 ? 24 : 12);
      nt(n, 0.4, 0.17, 'triangle', t, b);
      nt(n + 12, 0.55, 0.045, 'sine', t, b);
      if (!q) {
        nt(c[0] - 12, 1.4, 0.42, 'triangle', t, b);
        nt(c[0] - 24, 1.3, 0.4, 'sine', t, b);
        c.forEach((m) => nt(m, 1.5, 0.06, 'sawtooth', t, b));
      }
      const M = {
        0: [88, 83],
        1: [84],
        2: [81, 84],
        3: [79],
        4: [83, 88],
        5: [86],
        6: [84, 83],
        7: [78],
        8: [81, 86],
        9: [84],
        10: [88, 84],
        11: [81],
        12: [89, 88],
        13: [86],
        14: [83, 80],
        15: [76],
      }[B];
      if (q == 0 && M[0]) {
        nt(M[0], 1.1, 0.2, 'triangle', t, b);
        nt(M[0] - 12, 1, 0.08, 'sawtooth', t, b);
      }
      if (q == 6 && M[1]) {
        nt(M[1], 0.9, 0.18, 'triangle', t, b);
        nt(M[1] - 12, 0.8, 0.07, 'sawtooth', t, b);
      }
      if (q == 0 || (hot && q == 6)) tone(120, 42, 0.26, 0.9, 'sine', t, b);
      if (q == 4 || q == 8 || q == 10)
        noise(
          q == 8 ? 1900 : 6500,
          q == 8 ? 0.14 : 0.05,
          q == 8 ? 0.34 : 0.14,
          q == 8 ? 'bandpass' : 'highpass',
          t,
          b,
        );
      if (hot && q % 2) noise(7000, 0.03, 0.12, 'highpass', t, b);
    },
  },
  3: {
    d: 0.112,
    f(s, t, b) {
      const q = s % 16,
        B = floor(s / 16) % 8,
        hot = boss && boss.ultDone,
        r = [28, 28, 29, 28, 32, 31, 29, 27][B];
      if ([0, 1, 3, 4, 6, 8, 9, 11, 12, 14].includes(q)) {
        const m = r + 12 + (q == 6 || q == 14 ? 1 : q == 11 ? 6 : 0);
        nt(m, 0.14, 0.34, 'sawtooth', t, b);
        nt(m - 12, 0.18, 0.4, 'triangle', t, b);
      }
      if (q == 0 || q == 10) [0, 6, 12, 15].forEach((k) => nt(r + 24 + k, 0.3, 0.09, 'sawtooth', t, b));
      const M = [76, , 77, , 82, , 81, , 77, , 76, , 72, , 71, , 76, , , , 83, , 82, , 81, , 77, , 76, , ,][
        s % 32
      ];
      if (M && B > 1) {
        nt(M, 0.24, 0.11, 'square', t, b);
        nt(M + (hot ? 12 : -12), 0.24, 0.1, 'sawtooth', t, b);
      }
      if ([0, 3, 6, 8, 11, 14].includes(q)) tone(130, 40, 0.16, 0.95, 'sine', t, b);
      if (q == 4 || q == 12) {
        noise(1700, 0.17, 0.45, 'bandpass', t, b);
        tone(210, 110, 0.12, 0.4, 'triangle', t, b);
      }
      if (hot || q % 2 == 0) noise(8000, 0.03, 0.13, 'highpass', t, b);
      if (q == 0 && B % 4 == 0) [88, 87].forEach((m, i) => nt(m, 2.2, 0.05, 'sine', t + i * 0.4, b));
    },
  },
  4: {
    d: 0.17,
    f(s, t, b) {
      const q = s % 12,
        B = floor(s / 12) % 8,
        hot = boss && boss.ultDone,
        c = [
          [38, 50, 53, 57],
          [34, 46, 50, 53],
          [36, 48, 52, 55],
          [33, 45, 49, 52],
          [38, 50, 53, 57],
          [41, 53, 57, 60],
          [43, 55, 58, 62],
          [45, 57, 61, 64],
        ][B];
      if (!q)
        c.forEach((m, i) => {
          nt(m, 2, i ? 0.1 : 0.42, i ? 'sawtooth' : 'triangle', t, b);
          nt(m + 12, 2, 0.07, 'sine', t, b);
        });
      if ([0, 3, 6, 9, 10].includes(q)) {
        tone(q ? 85 : 70, 30, 0.45, q ? 0.75 : 1, 'sine', t, b);
        noise(170, 0.2, 0.4, 'lowpass', t, b);
      }
      if (q == 6) {
        noise(900, 0.25, 0.4, 'bandpass', t, b);
      }
      const M = [
        74,
        ,
        ,
        72,
        74,
        ,
        77,
        ,
        ,
        76,
        ,
        72,
        70,
        ,
        ,
        72,
        74,
        ,
        70,
        ,
        ,
        69,
        ,
        ,
        72,
        ,
        ,
        74,
        76,
        ,
        79,
        ,
        ,
        77,
        76,
        ,
        73,
        ,
        ,
        ,
        ,
        ,
        76,
        ,
        ,
        ,
        ,
        ,
        77,
        ,
        ,
        76,
        77,
        ,
        81,
        ,
        ,
        79,
        ,
        77,
        77,
        ,
        ,
        79,
        81,
        ,
        84,
        ,
        ,
        81,
        ,
        ,
        82,
        ,
        ,
        81,
        79,
        ,
        77,
        ,
        ,
        74,
        ,
        ,
        76,
        ,
        ,
        ,
        73,
        ,
        69,
        ,
        ,
        ,
        ,
      ][s % 96];
      if (M) {
        nt(M, 0.5, 0.13, 'sawtooth', t, b);
        nt(M - 12, 0.55, 0.16, 'triangle', t, b);
        if (hot) nt(M + 12, 0.4, 0.05, 'square', t, b);
      }
      if (hot && q % 2) noise(5000, 0.05, 0.16, 'highpass', t, b);
    },
  },
};
