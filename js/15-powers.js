/**
 * 3つの力と時代の切りかえ
 * 復活・オーラ・無敵、今と過去の移動、近づくと出るボタン
 */

/* ---- もらった力 ---- */
let auraOn = true,
  auraT = 0,
  inv = 0,
  invCd = 0,
  revCd = 0,
  ifr = 0;
{
  const o = store.get('orc-aura');
  if (o === false) auraOn = false;
}
const auraG = new T.Group();
[
  [5.9, 6.1, 1, 0.5],
  [5.2, 5.35, -1.4, 0.35],
  [3.3, 3.42, 2, 0.3],
].forEach(([a, b, s, o], i) => {
  const m = new T.Mesh(
    new T.RingGeometry(a, b, i == 1 ? 9 : 48, 1, 0, i == 2 ? 5 : 6.283),
    glowM('#c04dff', o),
  );
  m.rotation.x = -PI / 2;
  m.sp = s;
  auraG.add(m);
});
{
  const m = new T.Mesh(new T.CircleGeometry(6, 40), glowM('#5a1a9a', 0.16));
  m.rotation.x = -PI / 2;
  auraG.add(m);
}
auraG.visible = false;
scene.add(auraG);
const invG = new T.Group();
{
  const a = new T.Mesh(new T.IcosahedronGeometry(2.5, 1), glowM('#ffc42e', 0.28)),
    b = new T.Mesh(
      new T.IcosahedronGeometry(2.53, 1),
      new T.MeshBasicMaterial({
        color: '#ffe9a0',
        wireframe: true,
        transparent: true,
        opacity: 0.7,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
  invG.add(a, b);
  invG.visible = false;
  scene.add(invG);
}
const powHud = () => {
  const l = !!playing && (got.pw > 0 || got.evo) && !cine && !talk && !tale;
  $('pow').hidden = !l;
  if (!l) return;
  const S = (id, bit, cd, max, on, tx) => {
    const b = $(id);
    b.hidden = !(got.pw & bit);
    b.style.setProperty('--p', max ? clamp(cd / max, 0, 1) * 100 + '%' : '0%');
    b.classList.toggle('on', on);
    const e = b.lastElementChild;
    if (e.textContent != tx) e.textContent = tx;
  };
  S('p-rev', 1, revCd, POW.reviveCd, revCd <= 0, revCd > 0 ? Math.ceil(revCd) + '秒' : '復活');
  S('p-aur', 2, 0, 0, auraOn, auraOn ? 'オン' : 'オフ');
  S(
    'p-inv',
    4,
    inv > 0 ? 0 : invCd,
    POW.invCd,
    inv > 0,
    inv > 0 ? Math.ceil(inv) + '秒' : invCd > 0 ? Math.ceil(invCd) + '秒' : '無敵',
  );
  $('p-aur').setAttribute('aria-pressed', auraOn);
};
$('p-aur').onclick = () => {
  auraOn = !auraOn;
  store.set('orc-aura', auraOn);
  auraOn ? SFX.fire() : SFX.clang();
};
$('p-inv').onclick = () => {
  if (invCd > 0 || inv > 0 || P.dead || busy()) return;
  inv = POW.invTime;
  invCd = POW.invCd;
  SFX.shield();
  ring3(P.x, 1, P.z, '#ffd24a', 26, 7);
  wave(P.x, P.z, 7, '#ffd24a');
};
const revive = () => {
  revCd = POW.reviveCd;
  P.cur = P.hp * 0.6;
  ifr = 2.5;
  SFX.rebirth();
  wave(P.x, P.z, 9, '#8fffd9', 1);
  wave(P.x, P.z, 6, '#ffffff', 0.7);
  pillar(P.x, P.z, 2.5, '#8fffe0', 14, 1.2);
  for (let i = 0; i < 50; i++) {
    const a = random() * 6.283,
      r = random() * 4;
    glow(P.x + cos(a) * r, 0.2, P.z + sin(a) * r, i % 3 ? '#8fffd9' : '#ffb3d0', {
      vy: 2 + random() * 4,
      T: 1 + random(),
      s: 1 + random(),
    });
  }
  toast('大鹿の力でよみがえった!', '', 2200);
};
const powStep = (dt) => {
  ifr = max(0, ifr - dt);
  revCd = max(0, revCd - dt);
  if (inv > 0) inv = max(0, inv - dt);
  else invCd = max(0, invCd - dt);
  invG.visible = inv > 0;
  if (inv > 0) {
    invG.position.set(P.x, 1.6, P.z);
    invG.rotation.y += dt * 1.5;
    const s = min(1, (POW.invTime - inv) * 6) * (inv < 1 ? 0.96 + sin(time * 30) * 0.05 : 1);
    invG.scale.setScalar(max(0.01, s));
  }
  const on = got.pw & 2 && auraOn && playing && !P.dead && !cine && !tele && !tale;
  auraG.visible = !!on;
  if (!on) return;
  const aR = lerp(POW.auraR, era == 2 ? 8 : BIG.aura, roll.big);
  auraG.scale.set(aR / 6, 1, aR / 6);
  auraG.position.set(P.x, 0.1, P.z);
  auraG.children.forEach((m) => {
    if (m.sp) m.rotation.z += dt * m.sp;
  });
  if (random() < dt * (22 + roll.big * 50)) {
    const a = random() * 6.283,
      r = random() * aR;
    glow(P.x + cos(a) * r, 0.1, P.z + sin(a) * r, random() < 0.6 ? '#b04dff' : '#ff4da0', {
      vy: 1.5 + random() * 2,
      T: 0.8,
      s: 0.7 + random() * 0.6,
    });
  }
  auraT -= dt;
  if (auraT > 0 || busy()) return;
  auraT = max(0, auraT + POW.auraTick);
  const n = power() * POW.auraDps * POW.auraTick;
  for (const e of [...ents]) {
    if (e.dead || e.grow < 1 || e.rk || !inEra(e)) continue;
    const d = hypot(e.x - P.x, e.z - P.z);
    if (d > aR + e.r * 0.6 || (!roll.on && walled(P.x, P.z, e.x, e.z))) continue;
    if (e.hit) {
      e.hit(n, true);
      continue;
    }
    e.hp -= n;
    if (e.man) {
      fight = 4;
      if (e.st != 1) e.st = 1;
      if (floats.length < 32) say(fmt(n), e.x, e.h * 0.6, e.z, '#dca0ff', 12, 0.35);
    }
    if (e.hp <= 0) {
      e.hp = 0;
      kill(e);
    }
  }
};

/* ---- 時代の切りかえ ---- */
let treeEra = 0;
const MOOD = [
    ['#7d9a6a', '#eaf4ff', '#8a7a55', 1.7, '#fff0cf', 2.3],
    ['#4f7f78', '#f3f6ff', '#7a7f9a', 1.7, '#fff0d6', 2.25],
  ],
  AMOOD = [
    ['#10204a', '#cfeaff', '#7f9ac9', 1.45, '#e6f4ff', 1.9],
    ['#0a0312', '#e6b8ff', '#7a2f4f', 1.5, '#ffb8a8', 1.8],
    ['#f0b86a', '#fff3d9', '#8a7a55', 1.55, '#ffd08a', 2.5],
  ];
let dim = 0;
const mood = (m) => {
  scene.background.set(m[0]);
  hemi.color.set(m[1]);
  hemi.groundColor.set(m[2]);
  hemi.i0 = m[3];
  sun.color.set(m[4]);
  sun.i0 = m[5];
};
mood(MOOD[0]);
const setEra = (n) => {
  rollEnd();
  trail.length = 0;
  if (n == 1 && !pastCol) makePast();
  era = n;
  presentG.visible = n == 0;
  pastG.visible = n == 1;
  gate.visible = n < 2;
  ring.visible = n < 2;
  hz.splice(0).forEach(hzDel);
  arrows.length = 0;
  P.tgt = null;
  P.sw = 0;
  fight = 0;
  dim = 0;
  men.forEach((e) => {
    e.o.visible = e.o.matrixWorldAutoUpdate = false;
    if (e.st) e.st = 0;
    e.wind = 0;
  });
  if (n < 2 && treeEra != n) {
    treeEra = n;
    for (const t of trees) {
      t.H = n ? t.Hp : t.H0;
      t.c = n ? t.c1 : t.c0;
      t.hp = t.H;
      t.dead = 0;
      t.grow = 1;
      t.sh = 0;
      rollReward(t);
    }
  }
  if (n < 2) {
    ground.geometry.setAttribute('color', n ? pastCol : nowCol || ground.geometry.attributes.color);
    ponds.forEach((p) => {
      const d = n && BIO[regionAt(p.x, p.z)] == 1;
      p.m.color.set(d ? '#ff6a2c' : '#4fb3d9');
      p.m.emissive.set(d ? '#a02a10' : '#154a63');
    });
    mood(MOOD[n]);
  }
  arenas.forEach((a, i) => (a.G.visible = n == 2 && boss && boss.i == i));
  beasts.forEach((b, i) => {
    b.g.visible = n == 1 || (n == 2 && boss && boss.i == i);
    if (n == 1) {
      b.g.position.set(LAIR[i].x, 0, LAIR[i].z);
      b.g.scale.setScalar(0.72);
    }
  });
  if (n < 2) iFlo.count = 0;
  $('stats').hidden = $('mapbtn').hidden = n == 2;
  $('b-run').hidden = true;
  gx0 = 1e9;
  regionNow = -1;
  pastNow = -1;
  setTrack(n == 0 && got.evo ? 5 : n);
  if (!n) paint();
  look.set(P.x, 0, P.z);
};
const go = (fn, c = '#1a0a2a') => {
  if (fade) return;
  fade = { t: 0, fn };
  $('fade').style.background = c;
  $('fade').hidden = false;
  joy.id = null;
  joy.dx = joy.dy = 0;
};
const passGate = () => {
  const n = era ? 0 : 1;
  SFX.tele();
  SFX.open();
  go(
    () => {
      P.x = GX;
      P.z = GZ + 6.5;
      P.face = 0;
      setEra(n);
      if (n && !(got.seen & 8)) {
        got.seen |= 8;
        save2();
        say2(
          'はるか昔の世界',
          'ここは、人間がまだいない時代。\n封印される前の伝説たちが、自由に生きている。',
        );
      } else toast(n ? '過去の世界' : '今の世界', '');
    },
    n ? '#2a0f4a' : '#eafff0',
  );
};
/* 地図から飛ぶ: 同じ時代ならその場から、ちがう時代なら時をこえて */
const flyTo = (d) => {
  $('full').hidden = true;
  if (d.e == era) {
    tele = { t: 0, d };
    SFX.tele();
    burst(P.x, 1.5, P.z, d.c, 26, 6);
    return;
  }
  SFX.tele();
  SFX.open();
  go(
    () => {
      P.x = d.x;
      P.z = d.z;
      P.face = d.f;
      P.tgt = null;
      P.sw = 0;
      setEra(d.e);
      SFX.back();
      toast(d.n, d.e ? '過去の世界' : '今の世界');
    },
    d.e ? '#2a0f4a' : '#eafff0',
  );
};
const save2 = () => {
  dirty = true;
  saveLocal();
  saveCloud();
};
const say2 = (a, b) => {
  talk = { t: 0 };
  $('talk').hidden = false;
  $('talkh').textContent = a;
  $('talkp').textContent = b;
  joy.id = null;
  joy.dx = joy.dy = 0;
  SFX.place();
};
$('talk').onclick = () => {
  if (talk && talk.t > 0.35) {
    talk = null;
    $('talk').hidden = true;
  }
};

/* ---- 近づくと出るボタンと「!」 ---- */
let act = null,
  mark = null,
  pastNow = -1;
$('b-act').onclick = () => {
  if (act && !busy() && !P.dead) act.fn();
};
$('b-mark').onclick = () => {
  if (mark && !busy()) mark.fn();
};
const actStep = () => {
  act = mark = null;
  if (playing && !P.dead && !busy() && !keyShow) {
    if (era < 2 && gateOpen && hypot(P.x - GX, P.z - GZ - 3.5) < 3.3)
      act = { l: era ? '今の世界へもどる' : '過去の世界へ行く', fn: passGate };
    if (era == 0)
      TR.forEach((p, i) => {
        const d = hypot(p.x - P.x, p.z - P.z);
        if (d < [6.5, 7, 8][i]) {
          if (!((got.seen >> i) & 1)) {
            got.seen |= 1 << i;
            save2();
            say2(...TRT[i]);
          } else mark = { x: p.x, y: [8.5, 9.5, 6.5][i], z: p.z, fn: () => say2(...TRT[i]) };
        }
      });
    if (era == 1) {
      LAIR.forEach((p, i) => {
        if (hypot(p.x - P.x, p.z - P.z) < 9)
          act = { l: `${LEG[i].n}に${(got.pw >> i) & 1 ? 'もう一度' : ''}挑む`, fn: () => enterBoss(i) };
      });
      for (const k of mounds)
        if (k.dead && hypot(k.x - P.x, k.z - P.z) < 4.5)
          mark = {
            x: k.x,
            y: 3,
            z: k.z,
            fn: () => say2('閉ざされた宝箱', '固く閉ざされている。今はまだ開かない。'),
          };
      const b = hypot(P.x, P.z) < 11 ? -2 : BIO[regionAt(P.x, P.z)];
      if (b != pastNow) {
        if ((b >= 0 && pastNow != -1) || b >= 0)
          toast(BN[b], ['大鹿が眠る地', '大悪魔が待つ地', '岩亀が歩く地', 'いろいろな獣がまじりあう地'][b]);
        pastNow = b;
      }
    }
  }
  if (playing && !P.dead && !busy() && !keyShow) storyAct();
  const a = $('b-act');
  a.hidden = !act;
  if (act && a.textContent != act.l) a.textContent = act.l;
  $('b-mark').hidden = !mark;
};
