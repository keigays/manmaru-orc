/**
 * 地図とテレポート
 * 全体マップ、時代の切りかえ、集落へ飛ぶ
 */

/* ---------- 地図 ---------- */
const mapC = document.createElement('canvas');
mapC.width = mapC.height = 200;
{
  const q = mapC.getContext('2d'),
    k = ((W + 4) * 2) / 200;
  for (let i = 0; i < 200; i++)
    for (let j = 0; j < 200; j++) {
      const x = (i - 100) * k,
        z = (j - 100) * k;
      q.fillStyle = ponds.some((p) => hypot(x - p.x, z - p.z) < p.r)
        ? '#4fb3d9'
        : REG.some(
              (v, q) =>
                q &&
                abs(hypot(x - v.x, z - v.z) - v.w) < 0.9 &&
                v.gates.every((e) => hypot(x - e.x, z - e.z) > 3),
            )
          ? '#4a3a30'
          : '#' + gcol(x, z, 0.5).getHexString();
      q.fillRect(i, j, 1, 1);
    }
}
const drawFull = () => {
  const c = $('fullc'),
    s = c.clientWidth * 2,
    q = c.getContext('2d'),
    S = s / (W + 4) / 2,
    X = (v) => s / 2 + v * S;
  c.width = c.height = s;
  q.imageSmoothingEnabled = false;
  q.drawImage(mapE ? mapP : mapC, 0, 0, s, s);
  q.textAlign = 'center';
  q.lineJoin = 'round';
  const tx = (t, x, y, z, col) => {
    q.font = `800 ${z}px "M PLUS Rounded 1c",sans-serif`;
    q.lineWidth = 7;
    q.strokeStyle = '#2e2118';
    const w = q.measureText(t).width / 2 + 8;
    x = clamp(x, w, s - w);
    q.strokeText(t, x, y);
    q.fillStyle = col;
    q.fillText(t, x, y);
  };
  for (const e of men)
    if (!e.dead && (e.era || 0) == mapE) {
      q.fillStyle = '#e2341d';
      q.beginPath();
      q.arc(X(e.x), X(e.z), e.k == 3 ? 8 : 4, 0, 7);
      q.fill();
    }
  for (const b of mapE ? mounds.map((m) => ({ ...m, got: m.dead })) : boxes)
    if (b.got) {
      q.fillStyle = mapE ? '#c9b8d9' : '#ffc93c';
      q.strokeStyle = '#2e2118';
      q.lineWidth = 3;
      q.fillRect(X(b.x) - 9, X(b.z) - 6, 18, 13);
      q.strokeRect(X(b.x) - 9, X(b.z) - 6, 18, 13);
    }
  if (mapE) {
    tx('オークの巣', X(0), X(0) - 22, 26, '#b8ff9e');
    LAIR.forEach((p, i) => {
      q.fillStyle = LEG[i].c;
      q.strokeStyle = '#2e2118';
      q.lineWidth = 5;
      q.beginPath();
      q.arc(X(p.x), X(p.z), 15, 0, 7);
      q.stroke();
      q.fill();
      tx(LEG[i].t, X(p.x), X(p.z) - 28, 27, LEG[i].c);
    });
  } else
    REG.forEach((v, i) => {
      tx(v.n, X(v.x), X(v.z) - (i ? 30 : 22), 26, i ? '#fff3d9' : '#b8ff9e');
      if (i && got.evo)
        tx(taken(i) ? '奪った国' : '人間の国', X(v.x), X(v.z) - 56, 20, taken(i) ? '#ff7a5a' : '#bfe0ff');
      if (i && !own[i])
        tx('敵のHP ' + fmt(v.H * BAL.fortHp * kingMul(i)) + '〜', X(v.x), X(v.z) + 46, 22, '#ffb02e');
    });
  if (mapE != era) return;
  q.fillStyle = '#fff';
  q.strokeStyle = '#2e2118';
  q.lineWidth = 4;
  q.save();
  q.translate(X(P.x), X(P.z));
  q.rotate(PI - P.face);
  q.beginPath();
  q.moveTo(0, -17);
  q.lineTo(12, 12);
  q.lineTo(0, 6);
  q.lineTo(-12, 12);
  q.closePath();
  q.stroke();
  q.fill();
  q.restore();
};
/* テレポート: 制圧した集落の入口の外へ。人間と戦っている間は使えない */
let tele = null,
  mapE = 0;
const dests = [
  { e: 0, n: 'オークの巣', t: '巣へ飛ぶ', x: 0, z: 3, f: 0, c: '#9dff8a', mx: 38, mz: 0, ok: () => 1 },
  ...REG.slice(1).map((v, k) => {
    const q = v.gates[0];
    return {
      e: 0,
      n: v.n + 'の入口',
      x: q.x + cos(q.a) * 8,
      z: q.z + sin(q.a) * 8,
      f: atan2(-cos(q.a), -sin(q.a)),
      c: KC[k + 1],
      mx: v.x,
      mz: v.z,
      id: k + 1,
      ok: () => own[k + 1],
    };
  }),
];
const mkDest = (d) => {
  const b = document.createElement('button');
  b.hidden = true;
  if (d.id) b.id = 'tele-' + d.id;
  b.setAttribute('aria-label', d.n + 'へ飛ぶ');
  b.innerHTML = '<span>' + (d.t || 'ここへ飛ぶ') + '</span>';
  b.style.left = ((d.mx + W + 4) / (W + 4)) * 50 + '%';
  b.style.top = ((d.mz + W + 4) / (W + 4)) * 50 + '%';
  b.onclick = () => {
    if (d.ok() && !busy() && !P.dead && fight <= 0) flyTo(d);
  };
  if (d.t) b.style.cssText += ';width:78px;height:36px;z-index:2;transform:translate(-50%,4px)';
  $('mapw').append(b);
  d.b = b;
};
dests.forEach(mkDest);
const teleShow = () => {
  const no = fight > 0 || !!P.dead || busy(),
    both = gateOpen && got.seen & 8;
  $('eras').hidden = !both;
  for (const [i, id] of [
    [0, 'e-now'],
    [1, 'e-past'],
  ])
    $(id).setAttribute('aria-pressed', mapE == i);
  for (const d of dests) {
    d.b.hidden = d.e != mapE || !d.ok();
    d.b.disabled = no;
  }
  const m =
    (mapE
      ? `閉ざされた宝箱 ${bits(got.pr)}/8個(岩にうまっている)\n`
      : `宝箱 ${nBox()}/${boxes.length}個(近くにあるとミニマップで光る)\n`) +
    (P.dead
      ? '復活するまで飛べない'
      : no
        ? '戦っている間は飛べない'
        : mapE
          ? '倒した伝説のそばへ飛べる'
          : '制圧した集落へ飛べる');
  if ($('fullm').textContent != m) $('fullm').textContent = m;
};
const teleStep = (dt) => {
  if (!$('full').hidden) teleShow();
  if (!tele) {
    orc.scale.set(1, 1, 1);
    return;
  }
  const k = tele,
    d = k.d;
  k.t += dt;
  if (k.t >= 0.45 && !k.go) {
    k.go = 1;
    P.x = d.x;
    P.z = d.z;
    pushOut(P, 0.85);
    P.face = d.f;
    P.tgt = null;
    P.sw = 0;
    look.set(P.x, 0, P.z);
    arrows.length = 0;
    burst(P.x, 1.5, P.z, d.c, 30, 6);
    SFX.back();
    toast(d.n, '');
  }
  const q = k.t < 0.45 ? 1 - k.t / 0.45 : min(1, (k.t - 0.45) / 0.3);
  orc.scale.set(max(0.01, q), 1 + (1 - q) * 2.5, max(0.01, q));
  if (k.t > 0.75) ((tele = null), orc.scale.set(1, 1, 1));
};
for (const [i, id] of [
  [0, 'e-now'],
  [1, 'e-past'],
])
  $(id).onclick = () => {
    mapE = i;
    if (i && !pastCol) makePast();
    teleShow();
    drawFull();
    SFX.place();
  };
$('mapbtn').onclick = () => {
  $('full').hidden = false;
  joy.id = null;
  joy.dx = joy.dy = 0;
  mapE = era;
  teleShow();
  drawFull();
};
$('fullx').onclick = () => ($('full').hidden = true);
