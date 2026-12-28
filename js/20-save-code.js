/**
 * 保存の読みこみ
 * クラウド保存、保存状態の表示、引き継ぎコード
 */

/* ---------- 保存を読みこむ ---------- */
absorb(store.get('orc-save'));
marks();
world();
hud();
window.claude?.hot?.snapshot?.(dump);
window.claude?.hot?.ready?.((d) => absorb(d));
/* 保存先の状態: 0確認中 1クラウド 2この端末だけ */
let svS = 0;
const svShow = () => {
  const t = [
    'セーブデータを確認しています…',
    '✓ クラウドに保存されます',
    'この端末だけに保存されます\n消えないように、引き継ぎコードを控えてください',
  ][svS];
  $('svst').textContent = t;
  $('svst').style.whiteSpace = 'pre-line';
  $('mvst').textContent = [
    'セーブデータを確認しています…',
    'ログイン中なので、データはクラウドに保存されます。',
    'いまは、この端末のブラウザだけに保存されています。',
  ][svS];
};
/* 実際に書きこめたときだけ「クラウド」と表示する */
const svDone = (n) => {
  clearTimeout(svTo);
  if (svS != n) {
    svS = n;
    svShow();
  }
};
const svTo = setTimeout(() => {
  if (!svS) {
    svS = 2;
    svShow();
  }
}, 12000);
(async () => {
  const no = () => {
    clearTimeout(svTo);
    svS = 2;
    svShow();
  };
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return no();
    const id = await user.id();
    if (!id) return no();
    cloud = db.doc('data/users/' + id + '/save');
    cloud.onSnapshot(
      (s) => {
        if (s.exists) absorb(s.data());
        if (!s.metadata?.fromCache) {
          if (!cloudReady) dirty = true;
          cloudReady = true;
          if (svS != 1) saveCloud();
        }
      },
      () => no(),
    );
  } catch (e) {
    no();
  }
})();
/* 引き継ぎコード */
const MVK = [
  'hp',
  'atk',
  'reg',
  'spd',
  'king',
  'keys',
  'gate',
  'box',
  'pr',
  'pw',
  'seen',
  'met',
  'win',
  'run',
  'evo',
  'took',
  'ruler',
  'ends',
];
const mvSum = (t) => {
  let h = 7;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 1679616;
  return h.toString(36).padStart(4, '0');
};
const mvCode = () => {
  const d = dump(),
    t = MVK.map((k) => round(Number(d[k]) || 0).toString(36)).join('.');
  return 'ORC1-' + t + '-' + mvSum(t);
};
const mvRead = (c) => {
  const m = String(c)
    .replace(/\s+/g, '')
    .match(/^ORC1-([0-9a-z.]+)-([0-9a-z]{4})$/i);
  if (!m) return null;
  const t = m[1].toLowerCase();
  if (mvSum(t) != m[2].toLowerCase()) return null;
  const v = t.split('.').map((q) => parseInt(q, 36));
  if (v.length != MVK.length || v.some((q) => !Number.isFinite(q) || q < 0)) return null;
  return Object.fromEntries(MVK.map((k, i) => [k, v[i]]));
};
const mvMsg = (t, ng) => {
  $('mvmsg').textContent = t;
  $('mvmsg').classList.toggle('ng', !!ng);
};
$('b-mv').onclick = () => {
  $('mv').hidden = false;
  $('mv-out').value = mvCode();
  mvMsg('');
};
$('mv-x').onclick = () => {
  $('mv').hidden = true;
};
$('mv-copy').onclick = async () => {
  const e = $('mv-out');
  e.value = mvCode();
  try {
    await navigator.clipboard.writeText(e.value);
    mvMsg('コピーしました。メモ帳などに貼って残してください');
  } catch (q) {
    e.focus();
    e.select();
    e.setSelectionRange(0, 999);
    let k = false;
    try {
      k = document.execCommand('copy');
    } catch (z) {}
    mvMsg(
      k ? 'コピーしました。メモ帳などに貼って残してください' : 'コードを長押しして、コピーしてください',
      !k,
    );
  }
};
$('mv-load').onclick = () => {
  const o = mvRead($('mv-in').value);
  if (!o) {
    mvMsg('コードが正しくないようです。もう一度コピーして貼ってください', 1);
    return;
  }
  absorb(o);
  world();
  hud();
  dirty = true;
  saveLocal();
  saveCloud();
  $('mv-out').value = mvCode();
  $('mv-in').value = '';
  mvMsg('読みこみました! HP ' + fmt(P.hp) + '・攻撃力 ' + fmt(power()));
};
svShow();
