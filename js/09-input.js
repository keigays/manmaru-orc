/**
 * 操作
 * スティック、キーボード、音ボタン、お知らせ文字
 */

/* ---------- 操作 ---------- */
const look = new T.Vector3(0, 0, 2);
const joy = { id: null, x: 0, y: 0, dx: 0, dy: 0 },
  keys = {};
ui.addEventListener('pointerdown', (e) => {
  audioOn();
  if (!playing || joy.id !== null || cine || talk) return;
  joy.id = e.pointerId;
  joy.x = e.clientX;
  joy.y = e.clientY;
  joy.dx = joy.dy = 0;
  try {
    ui.setPointerCapture(e.pointerId);
  } catch (q) {}
  e.preventDefault();
});
ui.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.x,
    dy = e.clientY - joy.y,
    l = hypot(dx, dy);
  if (l > 56) {
    const o = l - 56;
    joy.x += (dx / l) * o;
    joy.y += (dy / l) * o;
    dx *= 56 / l;
    dy *= 56 / l;
  }
  joy.dx = dx / 56;
  joy.dy = dy / 56;
});
const joyEnd = (e) => {
  if (e.pointerId === joy.id) ((joy.id = null), (joy.dx = joy.dy = 0));
  audioOn();
};
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) ui.addEventListener(t, joyEnd);
addEventListener(
  'touchmove',
  (e) => {
    if (!e.target.closest?.('#mv')) e.preventDefault();
  },
  { passive: false },
);
addEventListener('contextmenu', (e) => {
  if (!e.target.closest?.('textarea')) e.preventDefault();
});
const KM = {
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
};
addEventListener('keydown', (e) => {
  if (KM[e.code]) keys[KM[e.code]] = 1;
  if (e.code == 'Escape') $('full').hidden = true;
});
addEventListener('keyup', (e) => {
  if (KM[e.code]) keys[KM[e.code]] = 0;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = 0;
});
$('go').onclick = () => {
  audioOn();
  playing = true;
  $('title').hidden = true;
  for (const i of ['stats', 'mapbtn', 'snd']) $(i).hidden = false;
  SFX.back();
};
for (const [b, k] of [
  ['b-mus', 'mus'],
  ['b-sfx', 'sfx'],
]) {
  const el = $(b),
    show = () => el.setAttribute('aria-pressed', snd[k]);
  show();
  el.onclick = () => {
    snd[k] = !snd[k];
    audioOn();
    if (snd.ac) (k == 'mus' ? snd.bg : snd.fx).gain.value = snd[k] ? (k == 'mus' ? 0.3 : 0.8) : 0;
    show();
    store.set('orc-sound', { mus: snd.mus, sfx: snd.sfx });
  };
}
let toastT;
const toast = (a, b, ms = 2600) => {
  const t = $('toast');
  t.children[0].textContent = a;
  t.children[1].textContent = b;
  t.classList.toggle('low', ms == 4600);
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), ms);
};
