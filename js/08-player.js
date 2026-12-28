/**
 * プレイヤーと保存
 * 能力値、セーブデータの形、合体のしかた、画面左上の表示
 */

/* ---------- プレイヤーと保存 ---------- */
const P = {
  hp: BAL.hp,
  atk: BAL.atk,
  reg: BAL.reg,
  spd: 0,
  cur: BAL.hp,
  x: 0,
  z: 2,
  face: 0,
  ph: 0,
  cd: 0,
  sw: 0,
  tgt: null,
  dead: 0,
  mv: 0,
  sh: 0,
};
const rate = () => 1 + 4 * (1 - Math.exp(-P.spd / 450)); // 1秒あたりの攻撃回数(1→最大5に近づく)
const own = [0, 0, 0, 0, 0, 0, 0, 0];
let gateOpen = 0,
  openT = 0,
  cut = null,
  keyShow = null,
  gn = 0; // 鍵の有無、門が開いたか
const nBox = () => boxes.reduce((a, o) => a + o.got, 0),
  pace = () => 1 + (nBox() * BAL.boxSpeed) / 100;
const bonus = () => own.reduce((a, k, i) => a + (k ? BAL.conquer[i] : 0), 0),
  nKeys = () => own.reduce((a, k) => a + k, 0),
  power = () => P.atk * (1 + bonus() / 100) * (got.evo ? BAL.evoAtk : 1);
let dirty = false,
  cloud = null,
  cloudReady = false,
  cloudT = 0,
  saveT = 0,
  fight = 0,
  playing = false,
  time = 0;
const dump = () => ({
  hp: P.hp,
  atk: P.atk,
  reg: P.reg,
  spd: P.spd,
  king: kingLv,
  keys: own.reduce((a, k, i) => a + (k ? 1 << i : 0), 0),
  gate: gateOpen,
  box: boxes.reduce((a, o, i) => a + (o.got ? 1 << i : 0), 0),
  pr: got.pr,
  pw: got.pw,
  seen: got.seen,
  met: got.met,
  win: got.win,
  run: got.run,
  evo: got.evo,
  took: got.took,
  ruler: got.ruler,
  ends: got.ends,
  brk: got.evo ? packB() : '',
});
const absorb = (o) => {
  if (!o || typeof o != 'object') return;
  let up = false;
  for (const k of ['hp', 'atk', 'reg', 'spd']) {
    const v = Number(o[k]);
    if (Number.isFinite(v) && v > P[k]) {
      if (k == 'hp') P.cur += v - P.hp;
      P[k] = v;
      up = true;
    }
  } // 能力は増えるだけなので大きい方を採用
  const bx = Number(o.box) || 0;
  boxes.forEach((e, i) => {
    if ((bx >> i) & 1 && !e.got) ((e.got = e.op = 1), (up = true));
  });
  for (const k of ['pr', 'pw', 'seen', 'met']) got[k] |= Number(o[k]) || 0;
  got.ends = max(got.ends, Number(o.ends) || 0);
  {
    const n = Number(o.run) || 0;
    if (n > got.run) {
      Object.assign(got, { run: n, evo: 0, took: 0, ruler: 0 });
      for (const c of pcs)
        if (c.off) {
          c.off = 0;
          c.o.visible = true;
          c.s.forEach((s) => (s.off = 0));
        }
      rub.length = 0;
    }
    if (n == got.run) {
      const e = (Number(o.evo) ? 1 : 0) | got.evo,
        t = (Number(o.took) || 0) | got.took,
        q = (Number(o.ruler) ? 1 : 0) | got.ruler;
      if (e != got.evo || t != got.took || q != got.ruler) {
        Object.assign(got, { evo: e, took: t, ruler: q });
        up = true;
      }
      if (e) unpackB(o.brk);
    }
  }
  got.win = max(got.win, Number(o.win) || 0);
  mounds.forEach((m) => {
    if ((got.pr >> m.i) & 1 && !m.dead) crack(m, false);
  });
  const kb = Number(o.keys) || 0;
  for (let i = 1; i < 8; i++) if ((kb >> i) & 1 && !own[i]) ((own[i] = 1), (up = true));
  if (Number(o.gate) == 1 && nKeys() == 7 && !gateOpen) {
    gateOpen = 1;
    openT = 1;
    up = true;
  }
  if (up) marks();
  const q = Number(o.king);
  if (Number.isFinite(q) && q > kingLv) {
    kingLv = min(q, 3000);
    men.forEach((e) => e.b == 7 && !e.f && setMan(e));
  }
  if (up) {
    world();
    hud();
  }
};
const seat = (i) => {
  const k = keyM[i];
  holes[i].add(k);
  k.position.set(0, 0, 0.95);
  k.rotation.set(PI / 2, 0, 0, 'ZXY');
  k.scale.setScalar(1);
  k.visible = true;
};
const marks = () => {
  for (let i = 1; i < 8; i++) {
    REG[i].flag.visible = !own[i];
    REG[i].orcFlag.visible = !!own[i];
    holes[i].m.color.set(own[i] ? KC[i] : '#6b6478');
    if (gateOpen && !cut) seat(i);
  }
};
$('keys').innerHTML = KC.slice(1)
  .map(
    (c) =>
      `<svg width="19" height="24" viewBox="0 0 19 24" fill="none" stroke="currentColor" stroke-width="2.600" style="--c:${c}"><circle cx="9.500" cy="6.500" r="4"/><path d="M9.500 10.500V22M9.500 20.500h5M9.500 16h3.500"/></svg>`,
  )
  .join('');
const hud = (t) => {
  $('t-evo').hidden = $('s-evo').hidden = !got.evo;
  $('s-evo').textContent = nTook() + '/7';
  $('s-hp').textContent = fmt(P.hp);
  $('s-atk').textContent = fmt(power());
  {
    const q = nBox();
    $('t-mv').hidden = $('s-mv').hidden = !q;
    $('s-mv').textContent = '+' + q * BAL.boxSpeed + '%';
  }
  {
    const n = nKeys();
    for (const i of ['t-bon', 's-bon', 'keys']) $(i).hidden = !n;
    $('s-bon').textContent = '攻撃力+' + bonus() + '%';
    [...$('keys').children].forEach((e, i) => e.classList.toggle('has', !!own[i + 1]));
  }
  $('s-reg').textContent = fmt(P.reg) + '/秒';
  $('s-spd').textContent = rate().toFixed(2) + '回/秒';
  if (t) {
    const e = $('s-' + (t == 'box' ? 'mv' : t));
    e.classList.remove('up');
    void e.offsetWidth;
    e.classList.add('up');
  }
};
const saveLocal = () => {
  store.set('orc-save', dump());
};

let writing = false;
const saveCloud = async () => {
  if (!cloudReady || !dirty || writing) return;
  writing = true;
  dirty = false;
  try {
    await cloud.set(dump());
    svDone(1);
  } catch (e) {
    dirty = true;
    svDone(2);
  }
  writing = false;
  cloudT = 0;
};
addEventListener('pagehide', () => {
  saveLocal();
  saveCloud();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    saveLocal();
    saveCloud();
    snd.ac?.suspend?.();
  } else if (playing) audioOn();
});
