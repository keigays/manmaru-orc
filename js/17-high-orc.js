/**
 * ハイオークと転がり
 * 赤い姿、巨大な転がり、炎の道、壊れる建物
 */

/* ==================== 赤いハイオークと世界の支配 ==================== */
/* ---- 姿 ---- */
const ES = 1.24,
  E3 = (q) => {
    const o = merge(q);
    o.scale(ES, ES, ES);
    return o;
  };
const hi = (() => {
  const G = '#c0302a',
    G2 = '#d8483a',
    D = '#86191d',
    S = '#33222c',
    B = new T.Group(),
    sp = [];
  for (const [x, y, z, s] of [
    [0, 2.5, -0.85, 1],
    [0, 1.85, -1.15, 1.15],
    [0, 1.15, -1.15, 1],
    [-0.55, 2.15, -0.95, 0.85],
    [0.55, 2.15, -0.95, 0.85],
    [-0.65, 1.45, -1, 0.9],
    [0.65, 1.45, -1, 0.9],
  ])
    sp.push(
      [cone(0.3 * s, 0.95 * s, 5), S, x, y, z, -1.9 - (y - 1.5) * -0.25, 0, 0],
      [cone(0.12 * s, 0.35 * s, 5), '#ff7a3c', x, y + 0.14, z - 0.42 * s, -1.7],
    );
  const mane = [];
  for (let k = 0; k < 13; k++) {
    const a = -0.35 + k * 0.32;
    mane.push([
      cone(0.2, 0.95, 4),
      k % 2 ? '#fff' : '#e6dcd0',
      cos(a) * 0.72,
      2.55 + sin(a) * 0.62,
      -0.3,
      -0.75,
      0,
      a - PI / 2,
    ]);
  }
  B.add(
    mesh(
      E3([
        [ico(1.05, 2), G, 0, 1.25, 0, 0, 0, 0, 1.12, 1.02, 1.03],
        [ico(0.8, 2), '#f0a06a', 0, 1.12, 0.44, 0, 0, 0, 1.02, 0.95, 0.88],
        [ico(0.66, 1), G2, 0, 2.33, 0.2, 0, 0.3, 0, 1.07, 0.9, 1],
        [cone(0.2, 0.85, 5), G2, -0.92, 2.48, 0.1, 0, 0, 1.2],
        [cone(0.2, 0.85, 5), G2, 0.92, 2.48, 0.1, 0, 0, -1.2],
        [box(0.8, 0.22, 0.32), D, 0, 2.62, 0.64, 0.25],
        [box(0.2, 0.13, 0.08), '#ffe14a', -0.24, 2.44, 0.84, 0, 0, -0.25],
        [box(0.2, 0.13, 0.08), '#ffe14a', 0.24, 2.44, 0.84, 0, 0, 0.25],
        [box(0.07, 0.12, 0.06), '#3a0a08', -0.21, 2.44, 0.89],
        [box(0.07, 0.12, 0.06), '#3a0a08', 0.21, 2.44, 0.89],
        [ico(0.18), D, 0, 2.27, 0.88],
        [box(0.74, 0.14, 0.2), '#4a1210', 0, 2.03, 0.74],
        [cone(0.12, 0.72, 5), '#fff3d9', -0.34, 2.3, 0.86, 0.12, 0, 0.12],
        [cone(0.12, 0.72, 5), '#fff3d9', 0.34, 2.3, 0.86, 0.12, 0, -0.12],
        [cone(0.17, 0.62, 5), S, -0.32, 3.02, 0.1, 0, 0, 0.35],
        [cone(0.17, 0.62, 5), S, 0.32, 3.02, 0.1, 0, 0, -0.35],
        ...mane,
        ...sp,
        [cyl(1.18, 1.1, 0.28, 10), '#2b2230', 0, 0.72],
        [box(0.46, 0.46, 0.14), '#ffc93c', 0, 0.72, 1.12],
        [ico(0.13), '#ff4a2a', 0, 0.72, 1.22],
        [box(1.05, 0.66, 0.1), '#5a1a28', 0, 0.4, 0.95],
        [box(1.05, 0.66, 0.1), '#5a1a28', 0, 0.4, -0.95],
        ...[-1, 1].flatMap((q) => [
          [ico(0.52, 1), '#4a4654', q * 1.08, 2.05, 0, 0, 0, 0, 1, 0.7, 1],
          [cone(0.14, 0.6, 5), '#fff3d9', q * 1.3, 2.45, 0, 0, 0, -q * 0.55],
        ]),
      ]),
    ),
  );
  const leg = E3([
      [cyl(0.34, 0.4, 0.55, 7), G, 0, -0.2],
      [box(0.62, 0.22, 0.8), D, 0, -0.46, 0.14],
      [cone(0.08, 0.24, 4), '#fff3d9', -0.18, -0.46, 0.62, 1.57],
      [cone(0.08, 0.24, 4), '#fff3d9', 0.18, -0.46, 0.62, 1.57],
    ]),
    L = [-0.54, 0.54].map((x) => {
      const l = mesh(leg);
      l.position.set(x * ES, 0.56 * ES, 0);
      return l;
    });
  const arm = [
      [ico(0.4, 1), G2, 0, 0],
      [cyl(0.27, 0.35, 0.85, 7), G, 0, -0.45],
      [cyl(0.37, 0.37, 0.3, 8), '#4a4654', 0, -0.62],
      [ico(0.35, 1), G2, 0, -0.98],
    ],
    A = [-1.18, 1.18].map((x, i) => {
      const p = new T.Group();
      p.position.set(x * ES, 1.78 * ES, 0.05);
      p.add(
        mesh(
          E3(
            i
              ? [
                  ...arm,
                  [cyl(0.4, 0.14, 2.1, 8), '#3a3642', 0, -0.98, 1.05, PI / 2],
                  [ico(0.5), '#4a4654', 0, -0.98, 2.1],
                  [cyl(0.43, 0.43, 0.16, 8), '#ff6a2a', 0, -0.98, 1.5, PI / 2],
                  [cyl(0.36, 0.36, 0.14, 8), '#ff6a2a', 0, -0.98, 0.95, PI / 2],
                  ...[0, 1, 2, 3, 4, 5].map((k) => [
                    cone(0.13, 0.46, 4),
                    '#ff8a3c',
                    cos(k * 1.047) * 0.5,
                    -0.98 + sin(k * 1.047) * 0.5,
                    1.95,
                    0,
                    0,
                    k * 1.047 - PI / 2,
                  ]),
                ]
              : arm,
          ),
        ),
      );
      B.add(p);
      return p;
    });
  B.visible = false;
  orc.add(B);
  L.forEach((l) => {
    l.visible = false;
    orc.add(l);
  });
  return { B, L, A };
})();
const lo = { B: orcB, L: oL, A: oA };
const setForm = (n) => {
  const f = n ? hi : lo,
    o = n ? lo : hi;
  o.B.visible = false;
  o.L.forEach((l) => (l.visible = false));
  f.B.visible = true;
  f.L.forEach((l) => (l.visible = true));
  orcB = f.B;
  oL = f.L;
  oA = f.A;
  legY = n ? 0.56 * ES : 0.56;
};
/* 丸まった姿 */
const ball = new T.Group(),
  ballIn = new T.Group();
{
  const Q = [[ico(1.45, 1), '#b52c28', 0, 0]];
  for (let k = 0; k < 26; k++) {
    const y = 1 - ((k + 0.5) / 26) * 2,
      r = Math.sqrt(1 - y * y),
      a = k * 2.4,
      x = cos(a) * r,
      z = sin(a) * r,
      q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z)),
      e = new T.Euler().setFromQuaternion(q);
    Q.push(
      [cone(0.34, 0.95, 5), k % 3 ? '#33222c' : '#4a3038', x * 1.6, y * 1.6, z * 1.6, e.x, e.y, e.z],
      [cone(0.13, 0.34, 4), '#ff7a3c', x * 2, y * 2, z * 2, e.x, e.y, e.z],
    );
  }
  for (let k = 0; k < 12; k++) {
    const a = k * 0.5236;
    Q.push([box(0.42, 0.3, 0.8), k % 2 ? '#fff' : '#e6dcd0', 0, cos(a) * 1.42, sin(a) * 1.42, a, 0, 0]);
  }
  ballIn.add(mesh(merge(Q)));
  ball.add(ballIn);
  ball.visible = false;
  scene.add(ball);
}

/* ---- 転がる ---- */
const RB = { v0: 20, v1: 52, acc: 30, turn: 4.4, arena: 28 }; // 転がりの初速、最高速、加速、曲がりやすさ
/* 転がっている間は巨大化する。big 0→1、BR()=今の半径 */
const BIG = { r0: 1.9, r: 6, arena: 3.4, aura: 13 };
let bigArena = 0;
const BR = () => lerp(BIG.r0, lerp(BIG.r, BIG.arena, bigArena), roll.big);
const roll = { big: 0, on: 0, v: 0, a: 0, t: 0, bc: 0, diz: 0, s: 0 };
const rollEnd = () => {
  if (!roll.on) return;
  roll.on = 0;
  ball.visible = false;
  P.face = roll.a;
  ring3(P.x, 0.4, P.z, '#ff8a4a', 10, 5);
  SFX.boom();
};
$('p-rol').onclick = () => {
  if (!got.evo || P.dead || busy()) return;
  if (roll.on) {
    rollEnd();
    return;
  }
  if (roll.diz > 0) return;
  Object.assign(roll, { on: 1, v: RB.v0, a: P.face, t: 0, bc: 0, tr: 0 });
  P.tgt = null;
  P.sw = 0;
  SFX.curl();
  ring3(P.x, 0.4, P.z, '#ff8a4a', 14, 6);
};
const bounce = (nx, nz) => {
  const s = sin(roll.a),
    c = cos(roll.a),
    d = s * nx + c * nz;
  if (d >= 0) return;
  roll.a = atan2(s - 2 * d * nx, c - 2 * d * nz);
  roll.v = max(RB.v0 * 0.8, roll.v * 0.6);
  if (roll.bc <= 0) {
    roll.bc = 0.3;
    SFX.boom();
    SFX.clang();
    camShake = 0.6;
    shakeT = 0.25;
    burst(P.x - nx, 1, P.z - nz, '#8f897b', 12, 6);
  }
};
let rSfx = 0;
const rollStep = (dt, ix, iz, il) => {
  roll.t += dt;
  roll.bc -= dt;
  {
    const mx = era == 2 ? RB.arena : RB.v1;
    roll.v = min(mx, roll.v + RB.acc * dt * (1.15 - (roll.v / RB.v1) * 0.6));
  }
  if (il > 0.12) {
    const w = atan2(ix, iz),
      d = atan2(sin(w - roll.a), cos(w - roll.a)),
      m = RB.turn * dt * (1.25 - (roll.v / RB.v1) * 0.45);
    roll.a += clamp(d, -m, m);
    if (abs(d) > 0.9) roll.v = max(RB.v0 * 1.1, roll.v - (abs(d) > 1.8 ? 95 : 52) * dt);
  }
  const n = Math.ceil((roll.v * dt) / 0.5);
  for (let i = 0; i < n; i++) {
    P.x += (sin(roll.a) * roll.v * dt) / n;
    P.z += (cos(roll.a) * roll.v * dt) / n;
    if (era == 2) {
      const B = boss,
        d = hypot(P.x - B.cx, P.z);
      const q = AR - BR() * 0.7;
      if (d > q) {
        P.x = B.cx + ((P.x - B.cx) / d) * q;
        P.z = (P.z / d) * q;
        bounce(-(P.x - B.cx) / d, -P.z / d);
      }
    } else {
      const w = W + 1 - BR() * 0.6;
      if (abs(P.x) > w) {
        bounce(-Math.sign(P.x), 0);
        P.x = clamp(P.x, -w, w);
      }
      if (abs(P.z) > w) {
        bounce(0, -Math.sign(P.z));
        P.z = clamp(P.z, -w, w);
      }
      for (const s of solids) {
        if (!s.hard || s.off || (s.v && era) || (s.p && !era)) continue;
        const dx = P.x - s.x,
          dz = P.z - s.z,
          d = hypot(dx, dz),
          m = s.r + BR() * 0.8;
        if (d < m && d > 0.001) {
          P.x = s.x + (dx / d) * m;
          P.z = s.z + (dz / d) * m;
          bounce(dx / d, dz / d);
        }
      }
    }
  }
  rSfx -= dt;
  if (rSfx <= 0) {
    rSfx = 0.11;
    noise(140 + roll.v * 6, 0.15, 0.16 + roll.v * 0.004 + roll.big * 0.12);
    if (roll.v > 38) noise(1400 + random() * 500, 0.16, 0.1, 'bandpass');
    if (roll.big > 0.6) tone(52 + random() * 8, 34, 0.16, 0.34);
  }
  const R0 = BR();
  for (let i = 0; i < 3; i++)
    glow(
      P.x - sin(roll.a) * R0 * 0.8 + (random() - 0.5) * R0 * 1.3,
      0.3,
      P.z - cos(roll.a) * R0 * 0.8 + (random() - 0.5) * R0 * 1.3,
      random() < 0.5 ? '#ff7a3c' : '#ffc42e',
      { vy: 2 + random() * 4, T: 0.6, s: 0.8 + roll.v * 0.03 + roll.big },
    );
  /* 通ったあとが燃える */
  roll.tr += roll.v * dt;
  if (roll.tr > 2.5) {
    roll.tr = 0;
    const c = cos(roll.a),
      n = -sin(roll.a),
      w = R0 * 0.72;
    for (const k of roll.big > 0.4 ? [-1, -0.35, 0.35, 1] : [-0.5, 0.5])
      ignite(
        P.x + c * k * w - sin(roll.a) * R0 * 0.5 + (random() - 0.5),
        P.z + n * k * w - cos(roll.a) * R0 * 0.5 + (random() - 0.5),
        0.8 + random() * 0.5 + roll.big * 0.65,
      );
  }
  smash();
};
/* 転がりでぶつかったものを壊す */
/* 炎の道 */
const FIRE = 5.5,
  trail = [];
const ignite = (x, z, s) => {
  if (era < 2 && ponds.some((p) => hypot(p.x - x, p.z - z) < p.r)) return;
  if (era == 2 && hypot(x - boss.cx, z) > AR) return;
  if (trail.length > 330) trail.shift();
  trail.push({ x, z, s, t: 0, k: random() * 9, ry: random() * 6 });
};
const iFire = (() => {
  const o = new T.InstancedMesh(
    merge([
      [cone(0.62, 2.1, 6), '#ff5a14', 0, 1.05],
      [cone(0.36, 1.5, 5), '#ff8a1e', 0.42, 0.75, 0.1, 0, 0, -0.3],
      [cone(0.34, 1.3, 5), '#ff6a18', -0.42, 0.65, -0.1, 0, 0, 0.3],
      [cone(0.34, 1.35, 5), '#ffd84a', 0, 0.75, 0.28],
      [cone(0.2, 0.8, 4), '#fff0a0', 0, 0.5, 0.5],
    ]),
    new T.MeshBasicMaterial({ vertexColors: true }),
    340,
  );
  o.frustumCulled = false;
  o.count = 0;
  scene.add(o);
  return o;
})();
const iBurn = (() => {
  const q = new T.CircleGeometry(1.7, 9);
  q.rotateX(-PI / 2);
  const o = new T.InstancedMesh(
    q,
    new T.MeshBasicMaterial({ color: '#1c0f0a', transparent: true, opacity: 0.42, depthWrite: false }),
    340,
  );
  o.frustumCulled = false;
  o.count = 0;
  scene.add(o);
  return o;
})();
let fireT = 0;
const fireStep = (dt) => {
  for (let i = trail.length; i--;) if ((trail[i].t += dt) > FIRE) trail.splice(i, 1);
  if (!trail.length) return;
  for (let i = 0; i < 3; i++) {
    const f = trail[floor(random() * trail.length)];
    if (random() < dt * 30)
      glow(
        f.x + (random() - 0.5) * 1.5,
        1,
        f.z + (random() - 0.5) * 1.5,
        random() < 0.6 ? '#ff8a2a' : '#ffd24a',
        { vy: 3 + random() * 4, T: 0.9, s: 1 + random() },
      );
  }
  fireT -= dt;
  if (fireT > 0) return;
  fireT = 0.35;
  for (const e of men) {
    if (e.dead || !inEra(e) || e.grow < 1 || hypot(e.x - P.x, e.z - P.z) > 70) continue;
    if (trail.some((f) => abs(f.x - e.x) < 2.2 && abs(f.z - e.z) < 2.2)) {
      e.hp = 0;
      kill(e);
    }
  }
};
/* スピード線: 進む向きに流れる白い筋 */
const spdL = [];
const speedDraw = () => {
  const q = roll.on ? clamp((roll.v - 24) / 24, 0, 1) * (era == 2 ? 0.4 : 1) : 0;
  if (q <= 0) {
    spdL.length = 0;
    return;
  }
  const dx = -sin(roll.a),
    dy = -cos(roll.a) * 0.9,
    D = hypot(VW, VH);
  while (spdL.length < 22) {
    spdL.push({
      a: (random() - 0.5) * VW * 1.9,
      t: random(),
      l: 0.14 + random() * 0.22,
      w: 1 + random() * 2.6,
      s: 2 + random() * 1.8,
    });
  }
  g.lineCap = 'round';
  for (const o of spdL) {
    o.t += o.s * 0.0166;
    if (o.t > 1) {
      o.t -= 1;
      o.a = (random() - 0.5) * VW * 1.9;
    }
    const k = (o.t - 0.5) * D * 1.3,
      x = VW / 2 - dy * o.a + dx * k,
      y = VH / 2 + dx * o.a + dy * k,
      c = min(1, hypot(x - VW / 2, y - VH / 2) / (VW * 0.55));
    g.strokeStyle = '#fff';
    g.globalAlpha = q * 0.5 * c * c;
    g.lineWidth = o.w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + dx * o.l * D, y + dy * o.l * D);
    g.stroke();
  }
  g.globalAlpha = 1;
};
const fireDraw = () => {
  iFire.count = iBurn.count = 0;
  for (const f of trail) {
    const a = min(1, f.t * 7),
      b = min(1, (FIRE - f.t) / 1.3),
      q = a * b,
      w = 1 + sin(time * 13 + f.k) * 0.16 + sin(time * 21 + f.k * 3) * 0.1;
    put(iBurn, f.x, 0.035 + f.k * 0.0015, f.z, f.ry, f.s * min(1, b * 1.6 + 0.05));
    put(iFire, f.x, 0, f.z, f.ry + time * 0.6, f.s * (0.6 + q * 0.4), max(0.01, f.s * q * w));
  }
  iFire.instanceMatrix.needsUpdate = iBurn.instanceMatrix.needsUpdate = true;
};
const smash = () => {
  const x = P.x,
    z = P.z,
    R0 = BR();
  for (const e of [...ents]) {
    if (e.dead || e.grow < 0.5 || !inEra(e)) continue;
    const d = hypot(e.x - x, e.z - z);
    if (d > e.r + R0) continue;
    if (e.boss) {
      if (roll.bc <= 0) {
        onePunch();
        const nx = (x - e.x) / (d || 1),
          nz = (z - e.z) / (d || 1);
        P.x = e.x + nx * (e.r + R0);
        P.z = e.z + nz * (e.r + R0);
        const s = sin(roll.a) * nx + cos(roll.a) * nz;
        if (s < 0) bounce(nx, nz);
        roll.bc = 0.35;
      }
      continue;
    }
    if (e.rk) {
      if (roll.bc <= 0) {
        roll.bc = 0.2;
        e.hit(e.H);
      }
      continue;
    }
    if (e.hit) {
      e.hit(1e30);
      continue;
    }
    e.hp -= 1e30;
    if (e.man) {
      fight = 2;
      if (floats.length < 30) say('ペシャ!', e.x, e.h * 0.8, e.z, '#fff', 15, 0.5);
    }
    if (e.hp <= 0) {
      e.hp = 0;
      kill(e);
    } else SFX.flesh();
  }
  if (era < 2)
    for (const o of rocks) {
      if (o.off || !o.r || abs(o.x - x) > 10 || abs(o.z - z) > 10 || hypot(o.x - x, o.z - z) > o.r + R0 * 0.9)
        continue;
      o.off = 60;
      gx0 = 1e9;
      SFX.boom();
      burst(o.x, 0.8, o.z, '#9a958a', 14, 7);
    }
  if (era == 0)
    for (const c of pcs) {
      if (c.off || abs(c.x - x) > 13 || abs(c.z - z) > 13) continue;
      if (c.at.some((q) => hypot(q[0] - x, q[1] - z) < q[2] + R0 * 0.9)) ruin(c, 1);
    }
  for (const e of allies) if (!e.dead && era == 0 && hypot(e.x - x, e.z - z) < e.r + R0 * 0.95) squash(e);
  if (era < 2)
    for (const p of ponds)
      if (hypot(p.x - x, p.z - z) < p.r && random() < 0.5)
        ring3(x, 0.2, z, p.m.color.getHexString() == '4fb3d9' ? '#bfeaff' : '#ff8a4a', 3, 5, { g: 9, vy: 5 });
};

/* ---- 壊れる建物 ---- */
const pcs = [];
REG.forEach((v, b) => {
  if (!b) return;
  v.pc.forEach((q, k) => {
    const o = q.o;
    o.geometry.computeBoundingSphere();
    const c = o.geometry.boundingSphere.center,
      s = q.s || solids.filter((s) => s.v && !s.pc && hypot(s.x - c.x, s.z - c.z) < 1.3);
    const p = {
      b,
      k,
      o,
      s,
      x: c.x,
      z: c.z,
      off: 0,
      wall: !!q.s,
      at: s.length ? s.map((q) => [q.x, q.z, q.r]) : [[c.x, c.z, 1.2]],
      col: q.s ? (b == 7 ? '#554766' : b > 4 ? '#aaa79c' : '#9a6a3a') : v.roof,
    };
    s.forEach((q) => (q.pc = p));
    if (k == v.fi) {
      p.flag = 1;
    }
    pcs.push(p);
  });
});
traces.forEach((o, k) => {
  const s = solids.filter((s) => s.v && hypot(s.x - o.position.x, s.z - o.position.z) < 0.5);
  pcs.push({
    b: 0,
    k,
    o,
    s,
    x: o.position.x,
    z: o.position.z,
    off: 0,
    at: [[o.position.x, o.position.z, s[0].r]],
    col: ['#bfeeff', '#4a3f57', '#7d8a4a'][k],
  });
});
for (const s of solids)
  if ((s.p && s.r > 4) || (!s.v && !s.p && abs(s.z - GZ) < 0.1 && abs(s.x - GX) < 6)) s.hard = 1;
const iRub = inst(
    merge([
      [box(0.8, 0.4, 0.6), '#fff', 0, 0.2, 0, 0.2, 0.4],
      [box(0.5, 0.3, 0.7), '#d9d4cc', 0.7, 0.15, 0.4, 0, 1, 0.3],
      [box(0.6, 0.5, 0.4), '#bdb6ac', -0.6, 0.2, -0.3, 0.3, 0.2, 0.2],
      [cone(0.3, 0.8, 4), '#8a7f73', 0.1, 0.4, -0.6, 0.3],
    ]),
    150,
  ),
  rub = [];
const ruin = (c, live) => {
  if (c.off) return;
  c.off = 1;
  c.o.visible = false;
  c.s.forEach((s) => (s.off = 1));
  for (const q of c.at)
    if (!c.wall || random() < 0.7)
      rub.push({
        x: q[0],
        z: q[1],
        ry: random() * 6,
        s: c.wall ? 0.7 : 1.5,
        c: C(c.col).lerp(C('#5a4f48'), 0.45),
        b: c.b,
        fire: !c.wall,
      });
  gx0 = 1e9;
  if (!live) return;
  SFX.crash();
  camShake = max(camShake, 0.45);
  shakeT = 0.2;
  for (const q of c.at) {
    burst(q[0], 1.5, q[1], c.col, c.wall ? 4 : 16, 8);
    if (!c.wall) ring3(q[0], 1, q[1], '#ff9a4a', 8, 6);
  }
  dirty = true;
};
const packB = () => {
  const o = {};
  for (const c of pcs) if (c.off) (o[c.b] = o[c.b] || []).push(c.k);
  return Object.entries(o)
    .map(([b, l]) => b + ':' + l.join('.'))
    .join('|');
};
const unpackB = (t) => {
  for (const q of String(t || '')
    .slice(0, 9000)
    .split('|')) {
    const [b, l] = q.split(':');
    if (!l) continue;
    const S = new Set(l.split('.').map(Number));
    for (const c of pcs) if (c.b == +b && S.has(c.k)) ruin(c, 0);
  }
};
