/**
 * バランス調整
 * 速さ・報酬・復活時間・制圧ボーナスなど。まずここを触る
 */

/* ---------- バランス調整はここ ---------- */
const BAL = {
  hp: 1000,
  atk: 100,
  reg: 10, // 初期値
  speed: 7.2,
  evoAtk: 10,
  crit: 0.05,
  critX: 2,
  boxSpeed: 5, // boxSpeed = 宝箱1つで上がる移動速度(%)
  reach: 2.1, // 移動速度、攻撃の届く距離
  gain: 0.023,
  gainPow: 0.6,
  lateFrom: 2e4,
  latePow: 0.18, // 報酬の大きさ = gain × 相手のHP^gainPow(小さくすると成長が遅くなる)。lateFromより強い相手は報酬を上乗せ
  treeGain: 0.6,
  humanGain: 4.5,
  forestGain: 2.8, // 木と人間の報酬倍率
  treeJackpot: 0.03,
  humanJackpot: 0.12, // 3倍報酬の確率(ボスは必ず3倍)
  manAtk: 0.07, // 人間の攻撃力の基準(地域のHPに対する割合)
  odds: [
    ['hp', 0.485],
    ['atk', 0.475],
    ['reg', 0.025],
    ['spd', 0.015],
  ], // 木の報酬の種類
  oddsMan: [
    ['hp', 0.42],
    ['atk', 0.42],
    ['reg', 0.09],
    ['spd', 0.07],
  ], // 人間の報酬の種類
  conquer: [0, 5, 8, 12, 18, 25, 35, 50], // 集落を初めて制圧した時の、永続の攻撃力アップ(%)
  baseHeal: 10, // 復活場所での回復倍率
  fortHp: 1.5,
  fortAtk: 0.75,
  kingAtk: 1.03,
  forestHp: 0.75,
  forestAtk: 0.8, // 集落の人間と森の人間の強さ(地域の基準に対する倍率)
  treeBack: 45,
  humanBack: 75,
  forestBack: 60,
  deadTime: 3,
};
const REW = {
  hp: ['HP', '#8fe07a'],
  atk: ['攻撃力', '#ff9a7a'],
  reg: ['回復', '#7fe0d6'],
  spd: ['攻撃速度', '#ffe07a'],
};

let zoom = 1,
  gx0 = 1e9,
  gz0 = 1e9,
  tale = null,
  choice = 0,
  legY = 0.56,
  era = 0,
  boss = null,
  cine = null,
  talk = null,
  fade = null,
  slow = 1; // era 0:今 1:過去 2:ボス戦
const got = { pr: 0, pw: 0, seen: 0, met: 0, win: 0, run: 0, evo: 0, took: 0, ruler: 0, ends: 0 }; // 過去の宝箱、力、見た痕跡、会ったボス(ビット)
const busy = () => !!(cut || tele || cine || talk || fade || tale || choice),
  inEra = (e) => e.tree || (e.era || 0) == era;
