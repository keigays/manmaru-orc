/**
 * 準備
 * よく使う計算の短縮名、数字の表示（万・億・兆）、乱数
 */

const $ = (i) => document.getElementById(i);
if (!window.THREE) {
  $('go').textContent = '読み込めませんでした';
  throw Error('three.js missing');
}
const T = THREE,
  PI = Math.PI,
  { sin, cos, hypot, min, max, floor, random, atan2, abs, round, pow } = Math;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => max(a, min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t;
let seed = 77;
const R = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}; // 地形用(毎回同じ世界)
const pick = (a) => a[floor(R() * a.length)];
const fmt = (n) => {
  n = floor(n);
  const u = [
    [1e16, '京'],
    [1e12, '兆'],
    [1e8, '億'],
    [1e4, '万'],
  ];
  for (const [d, s] of u)
    if (n >= d) {
      const v = n / d;
      return (v >= 1000 ? floor(v) : v >= 100 ? floor(v * 10) / 10 : floor(v * 100) / 100) + s;
    }
  return n.toLocaleString('ja-JP');
};
