/**
 * 毎コマの描画
 * カメラの動き、木や敵の描画、頭上の表示、ミニマップ、最後に起動
 */

/* ---------- 描画 ---------- */
let shZ = 1;
const v3 = new T.Vector3();
const scr = (x, y, z) => {
  v3.set(x, y, z).project(cam);
  return [((v3.x + 1) / 2) * VW, ((1 - v3.y) / 2) * VH];
};
const FONT = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif';
const text = (t, x, y, s, col, w = 4) => {
  g.font = `800 ${s}px ${FONT}`;
  g.lineWidth = w;
  g.strokeStyle = '#241811';
  g.strokeText(t, x, y);
  g.fillStyle = col;
  g.fillText(t, x, y);
};
const rr = (x, y, w, h, r) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};
const bar = (x, y, w, h, f, col, label, s) => {
  g.fillStyle = '#241811';
  rr(x - w / 2 - 2, y - 2, w + 4, h + 4, h / 2 + 2);
  g.fill();
  f = clamp(f, 0, 1);
  if (f > 0) {
    g.fillStyle = col;
    rr(x - w / 2, y, max(h, w * f), h, h / 2);
    g.fill();
  }
  text(label, x, y + h / 2 + s * 0.36, s, '#fff', 3);
};
function draw(dt) {
  const kf = 1 - Math.exp(-dt * 9);
  if (!tale || tale.ty == 'evo') {
    {
      const h = roll.on && era < 2 ? roll.v * 0.2 * roll.big : 0,
        k2 = roll.on ? 1 - Math.exp(-dt * 7) : kf;
      look.x = lerp(look.x, P.x + sin(roll.a) * h, k2);
      look.z = lerp(look.z, P.z + cos(roll.a) * h, k2);
    }
    if (hypot(look.x - P.x, look.z - P.z) > 25) look.set(P.x, 0, P.z);
  }
  const sx = calm ? 0 : (random() - 0.5) * camShake,
    fv = 34 + 11 * roll.big * clamp((roll.v - 15) / 30, 0, 1) * (roll.on ? 1 : roll.big),
    d = playing
      ? ((dist * zoom * Math.tan((17 * PI) / 180)) / Math.tan((fv * PI) / 360)) * (1 + (fv - 34) * 0.004)
      : dist * 0.55,
    e0 = playing ? lerp(1.05 + min(0.12, (zoom - 1) * 0.13), 0.5, gn * (roll.on ? 0 : 1)) : 0.6,
    gq = roll.on ? 0 : gn,
    lx = lerp(look.x, gcx, gq) + sx,
    lz = lerp(look.z, gcz, gq),
    ly = playing ? gq * 2.8 : 1.2,
    dd = d * lerp(1, 0.9, gq);
  if (abs(cam.fov - fv) > 0.05) {
    cam.fov = era == 2 ? 34 : fv;
    cam.updateProjectionMatrix();
  }
  cam.position.set(lx, ly + sin(e0) * dd, lz + cos(e0) * dd);
  cam.lookAt(lx, ly, lz);
  cam.updateMatrixWorld();
  if (era == 2) camLegend(dt);
  if (tale) camTale();
  sun.position.set(look.x - 14, 34, look.z + 10);
  sun.target.position.set(look.x, 0, look.z - 3);
  const vr = (dist * 0.62 + 8) * zoom,
    seen = [];
  if (shZ != zoom) {
    shZ = zoom;
    const c = sun.shadow.camera,
      q = 1 + (zoom - 1) * 0.9;
    c.left = -20 * q;
    c.right = 20 * q;
    c.top = 26 * q;
    c.bottom = -26 * q;
    c.updateProjectionMatrix();
  }
  for (const i of [iTrunk, iStump, ...iLeaf, ...iFade, iChip, iArrow, iBolt, iEdge]) i.count = 0;
  for (const e of trees) {
    const dx = e.x - look.x,
      dz = e.z - look.z;
    if (tale && tale.ty == 'evo' && e.z > 1 && hypot(e.x, e.z) < 36) continue;
    if (abs(dx) > 17 + dist * cam.aspect * 0.2 + (tale ? 14 : 0) + (zoom - 1) * 20 || dz < -vr - 6 || dz > vr)
      continue;
    if (e.dead) {
      if (iStump.count < NT) put(iStump, e.x, 0, e.z, e.ry, e.s);
      if (e.fall > 0.95) continue;
    } else seen.push(e);
    if (iTrunk.count >= NT) continue;
    const a = e.dead ? min(1.5, e.fall * e.fall * 3.2) : sin(time * 45) * e.sh * 0.09,
      s = e.s * (e.dead ? 1 - max(0, e.fall - 0.65) * 3 : max(0.05, e.grow)),
      w = e.dead ? e.away : atan2(e.x - P.x, e.z - P.z),
      ax = cos(w) * a,
      az = -sin(w) * a;
    put(iTrunk, e.x, 0, e.z, e.ry, s, s, null, ax, az);
    const px = e.x - P.x,
      pz = e.z - P.z,
      hide = !e.dead && playing && pz > 0.2 && pz < 1 + e.s * 2.3 && abs(px) < 1 + e.s * 1.2;
    const im = hide && iFade[e.k].count < 40 ? iFade[e.k] : iLeaf[e.k];
    put(im, e.x, 0, e.z, e.ry, s, s, e.c, ax, az);
  }
  for (const c of chips)
    put(iChip, c.x, c.y, c.z, c.r + c.t * 9, min(1, c.t * 3), min(1, c.t * 3), c.c, c.t * 7);
  for (const a of arrows)
    if (a.c) {
      if (iBolt.count < 110) {
        if (!a.e) {
          const k = EDGE[a.c] || [a.c, '#2a1810'];
          a.e = C(k[1]);
          a.q = C(k[0]);
        }
        const z = a.big ? 1.7 : 1;
        put(iBolt, a.x, 1.3, a.z, time * 8, z, z, a.q, time * 6);
        put(iEdge, a.x, 1.3, a.z, time * 8, z * 1.55, z * 1.55, a.e, time * 6);
      }
    } else if (iArrow.count < 40) put(iArrow, a.x, 1.3, a.z, atan2(a.vx, a.vz), 1);
  flush(iTrunk, iStump, ...iLeaf, ...iFade, iChip, iArrow, iBolt, iEdge);
  legendDraw();
  if (hypot(look.x - gx0, look.z - gz0) > 4) {
    gx0 = look.x;
    gz0 = look.z;
    iRock.count = iGrass.count = 0;
    iDeco.forEach((q) => (q.count = 0));
    if (era == 1) {
      for (const o of deco)
        if (iDeco[o.b].count < 60 && abs(o.x - gx0) < 24 && abs(o.z - gz0) < vr + 16)
          put(iDeco[o.b], o.x, 0, o.z, o.ry, o.s);
      flush(...iDeco);
    }
    const far = vr + 16;
    iRub.count = 0;
    if (!era)
      for (const o of rub)
        if (iRub.count < 150 && abs(o.x - gx0) < 30 * zoom && abs(o.z - gz0) < far)
          put(iRub, o.x, 0, o.z, o.ry, o.s, o.s, o.c);
    flush(iRub);
    for (const o of rocks)
      if (!o.off && iRock.count < 170 && abs(o.x - gx0) < far && abs(o.z - gz0) < far)
        put(iRock, o.x, 0, o.z, o.ry, o.s, o.s, o.c);
    if (era != 1)
      for (const o of grass)
        if (iGrass.count < 500 && abs(o.x - gx0) < 22 * zoom && abs(o.z - gz0) < far)
          put(iGrass, o.x, 0, o.z, o.ry, o.s, o.s, o.c);
    flush(iRock, iGrass);
  }
  ren.render(scene, cam);

  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.clearRect(0, 0, VW, VH);
  if (!playing || tale) return;
  speedDraw();
  g.textAlign = 'center';
  g.lineJoin = 'round';
  /* 頭上: 報酬 → HP */
  const tag = (e, al) => {
    const [x, y] = scr(e.x, e.h + 0.25, e.z);
    if (x < -50 || x > VW + 50 || y < -20 || y > VH + 40) return;
    g.globalAlpha = al;
    const boss = e.k == 3 && e.man,
      w = boss ? 84 : 62;
    bar(x, y - 13, w, 11, e.hp / e.H, e.man ? '#e8452c' : '#d99a3c', fmt(e.hp), 12);
    const { t, v, big } = e.rew;
    text(
      `${REW[t][0]} +${fmt(v)}${big ? ' ★' : ''}`,
      x,
      y - 20,
      big || boss ? 16 : 14,
      big ? '#ffd24a' : REW[t][1],
    );
    g.globalAlpha = 1;
  };
  if (!cut && !keyShow && gn < 0.5 && era < 2 && zoom < 1.15)
    for (const e of seen) {
      const q = hypot(e.x - P.x, (e.z - P.z) * 0.85);
      if (e.grow >= 1 && q < 11) tag(e, clamp((11 - q) / 2.5, 0, 1));
    }
  if (zoom < 1.3) for (const e of men) if (!e.dead && e.o.visible) tag(e, 1);
  if (!P.dead && !cut && !keyShow && !cine) {
    const [x, y] = scr(P.x, (got.evo ? 5.7 : 3.9) + roll.big * (era == 2 ? 2 : 6.5), P.z),
      f = P.cur / P.hp;
    bar(x, y - 14, 92, 15, f, f > 0.5 ? '#6fce4a' : f > 0.25 ? '#ffb02e' : '#e8452c', fmt(P.cur), 14);
  }
  legendTags();
  if (!cine)
    for (const f of floats) {
      const [x, y] = scr(f.x, f.y + f.a * 1.6, f.z);
      g.globalAlpha = clamp((f.life - f.a) * 4, 0, 1);
      text(f.t, x, y, f.size * (1 + max(0, 0.12 - f.a) * 3), f.col, 5);
    }
  g.globalAlpha = 1;
  /* ミニマップ */
  if (era < 2) {
    const S = 116,
      x0 = $('mapbtn').getBoundingClientRect().left,
      y0 = 10 + inset,
      cx = x0 + S / 2,
      cy = y0 + S / 2,
      rg = 46,
      k = S / 2 / rg,
      mk = 200 / ((W + 4) * 2);
    g.save();
    rr(x0, y0, S, S, 16);
    g.fillStyle = '#6d6a5f';
    g.fill();
    g.clip();
    g.drawImage(
      era ? mapP : mapC,
      cx - (P.x + W + 4) * k,
      cy - (P.z + W + 4) * k,
      (200 / mk) * k,
      (200 / mk) * k,
    );
    g.fillStyle = '#00000022';
    for (const e of trees)
      if (!e.dead && abs(e.x - P.x) < rg && abs(e.z - P.z) < rg)
        g.fillRect(cx + (e.x - P.x) * k - 1.5, cy + (e.z - P.z) * k - 1.5, 3, 3);
    g.strokeStyle = '#fff';
    g.lineWidth = 1.2;
    for (const e of men)
      if (!e.dead && inEra(e) && abs(e.x - P.x) < rg + 3 && abs(e.z - P.z) < rg + 3) {
        g.fillStyle = e.k == 3 ? '#ffb02e' : '#e2341d';
        g.beginPath();
        g.arc(cx + (e.x - P.x) * k, cy + (e.z - P.z) * k, e.k == 3 ? 4.5 : 3, 0, 7);
        g.fill();
        g.stroke();
      }
    if (!era && got.evo) {
      g.fillStyle = '#c98bff';
      for (const e of allies)
        if (!e.dead && taken(e.ally) && abs(e.x - P.x) < rg && abs(e.z - P.z) < rg) {
          g.beginPath();
          g.arc(cx + (e.x - P.x) * k, cy + (e.z - P.z) * k, 2.5, 0, 7);
          g.fill();
        }
    }
    if (era)
      LAIR.forEach((p, i) => {
        g.fillStyle = LEG[i].c;
        g.strokeStyle = '#241811';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(
          cx + clamp((p.x - P.x) * k, -S / 2 + 10, S / 2 - 10),
          cy + clamp((p.z - P.z) * k, -S / 2 + 10, S / 2 - 10),
          6,
          0,
          7,
        );
        g.fill();
        g.stroke();
      });
    for (const b of era ? mounds.map((m) => ({ x: m.x, z: m.z, got: m.dead })) : boxes)
      if (!b.got && abs(b.x - P.x) < rg - 3 && abs(b.z - P.z) < rg - 3) {
        const z = 5 + sin(time * 6) * 1.5,
          x = cx + (b.x - P.x) * k,
          y = cy + (b.z - P.z) * k;
        g.fillStyle = '#ffe14a';
        g.strokeStyle = '#241811';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x, y - z - 2);
        g.lineTo(x + z, y);
        g.lineTo(x, y + z + 2);
        g.lineTo(x - z, y);
        g.closePath();
        g.fill();
        g.stroke();
      }
    const hx = clamp(-P.x * k, -S / 2 + 9, S / 2 - 9),
      hz = clamp(-P.z * k, -S / 2 + 9, S / 2 - 9);
    g.fillStyle = '#9dff8a';
    g.strokeStyle = '#241811';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx + hx - 6, cy + hz + 5);
    g.lineTo(cx + hx, cy + hz - 6);
    g.lineTo(cx + hx + 6, cy + hz + 5);
    g.closePath();
    g.stroke();
    g.fill();
    g.translate(cx, cy);
    g.rotate(PI - P.face);
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(0, -7);
    g.lineTo(5, 5);
    g.lineTo(0, 2.5);
    g.lineTo(-5, 5);
    g.closePath();
    g.stroke();
    g.fill();
    g.restore();
    g.strokeStyle = '#2e2118';
    g.lineWidth = 4;
    rr(x0, y0, S, S, 16);
    g.stroke();
  }
  /* スティック */
  if (!cut && !cine && !talk) {
    const on = joy.id !== null,
      x = on ? joy.x : VW * 0.25,
      y = on ? joy.y : VH - 110;
    g.globalAlpha = on ? 0.55 : 0.3;
    g.fillStyle = '#2e2118';
    g.beginPath();
    g.arc(x, y, 56, 0, 7);
    g.fill();
    g.globalAlpha = on ? 0.95 : 0.55;
    g.fillStyle = '#fff3d9';
    g.beginPath();
    g.arc(x + joy.dx * 56, y + joy.dy * 56, 25, 0, 7);
    g.fill();
    g.globalAlpha = 1;
  }
}
document.fonts
  ?.load?.(`800 14px "M PLUS Rounded 1c"`, 'HP攻撃力回復速度万億兆京敵の〜0123456789+-.,★')
  .catch(() => {});
let last = 0;
const loop = (t) => {
  const dt = min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  if (!window.__hold) {
    step(dt * slow);
    draw(dt);
  }
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
window.__orc = {
  got,
  roll,
  pcs,
  allies,
  world,
  seize,
  evolve,
  enthrone,
  rewind,
  rub,
  tstop,
  get tale() {
    return tale;
  },
  get choice() {
    return choice;
  },
  resetCd() {
    revCd = invCd = inv = 0;
  },
  got,
  LEG,
  LAIR,
  TR,
  mounds,
  hz,
  hzIn,
  arrows,
  pool,
  setEra,
  enterBoss,
  busy,
  get era() {
    return era;
  },
  get boss() {
    return boss;
  },
  get cine() {
    return cine;
  },
  get talk() {
    return talk;
  },
  get inv() {
    return inv;
  },
  get cam() {
    return cam;
  },
  bigDmg,
  scene,
  TRK,
  SFX,
  setTrack,
  own,
  crew,
  power,
  steer,
  ents,
  boxes,
  pace,
  P,
  step,
  draw,
  men,
  trees,
  REG,
  joy,
  ren,
  dump,
  rate,
  start() {
    $('go').click();
  },
};
