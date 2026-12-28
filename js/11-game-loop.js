/**
 * ゲームの進行
 * 移動、自動攻撃、クリティカル、制圧、敵の動き、鍵と門の演出
 */

/* ---------- ゲームの進行 ---------- */
const floats = [];
const say = (t, x, y, z, col, size = 15, life = 0.9) => {
  if (floats.length < 50) floats.push({ t, x: x + (random() - 0.5) * 0.7, y, z, col, size, life, a: 0 });
};
const pushOut = (o, r) => {
  if (era == 2) return;
  for (const s of solids) {
    if (s.off || (s.v && era) || (s.p && !era)) continue;
    const dx = o.x - s.x,
      dz = o.z - s.z,
      m = s.r + r;
    if (abs(dx) < m && abs(dz) < m) {
      const d = hypot(dx, dz);
      if (d < m) {
        const k = d > 0.001 ? m / d : 1;
        o.x = s.x + (d > 0.001 ? dx * k : m);
        o.z = s.z + dz * k;
      }
    }
  }
};
const hurt = (n) => {
  if (P.dead || !playing || busy()) return;
  if (inv > 0) {
    SFX.clang();
    ring3(P.x, 1.5, P.z, '#ffd24a', 6, 4, { T: 0.4 });
    return;
  }
  if (got.evo) {
    noHurt();
    return;
  }
  P.cur -= n;
  P.sh = 1;
  fight = 4;
  SFX.hurt();
  say('-' + fmt(max(1, n)), P.x, 3.6, P.z, '#ff7a5c', 17);
  if (P.cur <= 0 && got.pw & 1 && revCd <= 0) {
    revive();
    return;
  }
  if (P.cur <= 0) {
    P.cur = 0;
    P.dead = BAL.deadTime;
    P.tgt = null;
    P.sw = 0;
    $('dead').hidden = false;
    SFX.die();
    saveLocal();
    men.forEach((e) => {
      if (!e.dead && e.st == 1) e.st = 2;
    });
  }
};
const crew = REG.map((v, b) => men.filter((e) => e.b == b && !e.f));
/* 制圧: 誰も復活しないうちに全員を倒した */
const conquer = (b) => {
  const v = REG[b],
    first = !own[b];
  if (b == 7) kingLv++;
  if (first) {
    if (keyShow) keyM[keyShow.i].visible = false;
    own[b] = 1;
    keyShow = { i: b, t: 0 };
    marks();
    hud('atk');
    SFX.key();
    toast('なぞの鍵を手に入れた', `${v.n}を制圧! 攻撃力がずっと +${BAL.conquer[b]}%`, 4600);
    burst(P.x, 4, P.z, KC[b], 40, 7);
  } else {
    SFX.back();
    toast(
      'また制圧した!',
      b == 7 ? '王城の人間がもっと強くなって戻ってくる' : '人間はしばらくすると戻ってくる',
    );
  }
  dirty = true;
  saveLocal();
  saveCloud();
};
let killT = 0,
  hudLate = null;
const kill = (e) => {
  e.dead = 1;
  e.fall = 0;
  e.away = atan2(e.x - P.x, e.z - P.z);
  e.resp = e.tree
    ? BAL.treeBack + random() * 20
    : e.sum || (got.evo && e.man && !e.mb && (!e.f || taken(e.b)))
      ? 1e9
      : e.f
        ? BAL.forestBack + random() * 20
        : BAL.humanBack;
  const { t, v, big } = e.rew;
  P[t] += v;
  if (t == 'hp') P.cur += v;
  if (roll.on && time - killT < 0.09) hudLate = t;
  else {
    killT = time;
    hud(t);
    SFX[e.tree ? 'tree' : 'man']();
    SFX.gain(t, big);
    if (!roll.on || floats.length < 36)
      say(
        `${REW[t][0]} +${fmt(v)}`,
        P.x,
        4.6 + roll.big * 7,
        P.z,
        big ? '#ffd24a' : REW[t][1],
        big ? 26 : 21,
        1.5,
      );
  }
  burst(
    e.x,
    e.tree ? 2 : 1,
    e.z,
    e.tree ? '#' + e.c.getHexString() : e.mb ? BOLT[e.bi] : '#e9dcc0',
    e.tree ? 14 : 9,
  );
  if (e.mb) ring3(e.x, 1, e.z, BOLT[e.bi], 6, 3);
  dirty = true;
  if (e.man && !e.f && crew[e.b].every((o) => o.dead)) {
    got.evo ? seize(e.b) : conquer(e.b);
  }
};
let crit = false;
/* 与えたダメージの表示。クリティカルは大きく出す */
const dmg = (n, x, y, z, col, size, life) => {
  if (!crit) {
    say(fmt(n), x, y, z, col, size, life);
    return;
  }
  say(fmt(n) + '!', x, y, z, '#ffb000', size * 1.7, 1);
  say('クリティカル', x, y + 2.1, z, '#fff', 13, 0.9);
  burst(x, y, z, '#ffd24a', 12, 7);
  wave(x, z, 3.2, '#ffc42e', 0.35, y);
  SFX.crit();
  camShake = max(camShake, 0.3);
};
const strike = (e) => {
  crit = random() < BAL.crit;
  hitOne(e);
  crit = false;
};
const hitOne = (e) => {
  let n = power() * (0.9 + random() * 0.2) * (crit ? BAL.critX : 1);
  if (got.evo) {
    if (e.boss) {
      onePunch();
      return;
    }
    n = max(n, e.H * 1.01);
  }
  if (e.hit) {
    e.hit(n);
    return;
  }
  e.hp -= n;
  e.sh = 1;
  SFX[e.tree ? 'wood' : 'flesh']();
  burst(e.x, 1.3, e.z, e.tree ? '#b98552' : '#fff3d9', 4, 3);
  dmg(n, e.x, e.h * 0.75, e.z, '#fff', 16, 0.7);
  if (e.man) {
    fight = 4;
    if (e.st != 1) e.st = 1;
  }
  if (e.hp <= 0) {
    e.hp = 0;
    kill(e);
  }
};
let regionNow = -1,
  healT = 0,
  camShake = 0;
const turn = (a, b, k) => {
  let d = (b - a) % (2 * PI);
  if (d > PI) d -= 2 * PI;
  if (d < -PI) d += 2 * PI;
  return a + d * min(1, k);
};

function step(dt) {
  time += dt;
  fight = max(0, fight - dt);
  /* オーク */
  let ix = joy.dx + (keys.r || 0) - (keys.l || 0),
    iz = joy.dy + (keys.d || 0) - (keys.u || 0),
    il = hypot(ix, iz);
  if (il > 1) ((ix /= il), (iz /= il), (il = 1));
  if (!$('full').hidden || busy()) il = 0;
  const home = era < 2 && hypot(P.x, P.z) < BASE_R;
  if (P.dead) {
    P.dead -= dt;
    $('deadt').textContent = era == 2 ? 'すぐにもう一度挑める' : `巣で復活まで ${Math.ceil(max(0, P.dead))}`;
    if (P.dead <= 0 && era == 2) {
      P.dead = 0.01;
      if (!fade) {
        leaveBoss();
        const f = fade.fn;
        fade.fn = () => {
          P.dead = 0;
          $('dead').hidden = true;
          f();
        };
      }
    } else if (P.dead <= 0) {
      P.dead = 0;
      P.x = 0;
      P.z = 2;
      P.face = 0;
      P.cur = P.hp;
      fight = 0;
      $('dead').hidden = true;
      SFX.back();
      burst(0, 1, 2, '#9dff8a', 18);
      arrows.length = 0;
    }
  } else {
    if (roll.on) rollStep(dt, ix, iz, il);
    else if (il > 0.12) {
      {
        const v = BAL.speed * pace() * dt;
        if (era == 2) {
          P.x += ix * v;
          P.z += iz * v;
        } else {
          P.x = clamp(P.x + ix * v, -W, W);
          P.z = clamp(P.z + iz * v, -W, W);
        }
      }
      P.mv = lerp(P.mv, il, dt * 12);
      if (!P.tgt || P.sw <= 0) P.face = turn(P.face, atan2(ix, iz), dt * 12);
    } else P.mv = lerp(P.mv, 0, dt * 12);
    if (!roll.on) pushOut(P, 0.85);
    if (!roll.on)
      for (const t of trees)
        if (!t.dead && abs(t.x - P.x) < 2.5 && abs(t.z - P.z) < 2.5) {
          const dx = P.x - t.x,
            dz = P.z - t.z,
            d = hypot(dx, dz) || 0.01,
            m = t.r + 0.85;
          if (d < m) {
            P.x = t.x + (dx / d) * m;
            P.z = t.z + (dz / d) * m;
          }
        }
    /* 回復: 人間と戦っていない間。巣ではいつでも速い */
    if (P.cur < P.hp) {
      const v = P.reg * (home ? BAL.baseHeal : fight > 0 ? 0 : 1);
      if (v) {
        P.cur = min(P.hp, P.cur + v * dt);
        healT -= dt;
        if (home && healT < 0) {
          healT = 0.22;
          SFX.heal();
          burst(P.x, 0.4, P.z, '#9dff8a', 2, 2.5);
        }
      }
    }
    /* 自動攻撃 */
    P.cd -= dt;
    if (P.sw <= 0 && P.cd <= 0 && playing && !busy() && !roll.on) {
      let b = null,
        bd = 1e9;
      for (const e of ents) {
        if (e.dead || e.grow < 1 || !inEra(e)) continue;
        const dx = e.x - P.x,
          dz = e.z - P.z;
        if (abs(dx) > 9 || abs(dz) > 9) continue;
        const d = hypot(dx, dz) - e.r - 0.85;
        if (d < BAL.reach) {
          const s = d + (e.tree ? 4 : 0);
          if (s < bd && !walled(P.x, P.z, e.x, e.z)) ((bd = s), (b = e));
        }
      }
      if (b) {
        P.tgt = b;
        P.sw = 1;
        P.hit = false;
        P.cd = 1 / rate();
        SFX.swing();
      } else P.tgt = null;
    }
    if (P.sw > 0) {
      P.sw -= dt / min(0.42, 0.85 / rate());
      const e = P.tgt;
      if (e) P.face = turn(P.face, atan2(e.x - P.x, e.z - P.z), dt * 18);
      if (!P.hit && P.sw < 0.5) {
        P.hit = true;
        if (e && !e.dead) strike(e);
      }
    }
  }
  P.ph += dt * (P.mv * 13 * (1 + (pace() - 1) * 0.6));
  P.sh = max(0, P.sh - dt * 5);
  orc.position.set(P.x, 0, P.z);
  orc.rotation.y = P.face;
  const bob = abs(sin(P.ph)) * 0.16 * P.mv + sin(time * 2.6) * 0.025;
  orcB.position.y = bob;
  orcB.rotation.z = sin(P.ph) * 0.09 * P.mv;
  orcB.scale.set(1 + P.sh * 0.06, 1 - P.sh * 0.07, 1 + P.sh * 0.06);
  oL[0].rotation.x = sin(P.ph) * 0.7 * P.mv;
  oL[1].rotation.x = -sin(P.ph) * 0.7 * P.mv;
  const q = P.sw > 0 ? 1 - P.sw : 0,
    sw = q
      ? q < 0.35
        ? (-q / 0.35) * 2.5
        : lerp(-2.5, 0.5, min(1, (q - 0.35) / 0.25)) * (q > 0.75 ? (1 - q) / 0.25 : 1)
      : 0;
  oA[1].rotation.x = sw - 0.15 + sin(P.ph) * 0.3 * P.mv;
  oA[0].rotation.x = -sin(P.ph) * 0.5 * P.mv + sw * 0.2;
  oA[0].rotation.z = -0.35;
  oA[1].rotation.z = 0.3;
  orcB.rotation.x = q ? (q < 0.35 ? -0.12 : 0.18 * (1 - q)) : 0;
  if (P.dead) {
    orc.rotation.x = lerp(0, -1.5, min(1, (BAL.deadTime - P.dead) * 3));
  } else orc.rotation.x = 0;
  /* 場所の名前 */
  if (playing && !era) {
    const r = REG.findIndex((v, i) => hypot(P.x - v.x, P.z - v.z) < v.r + (i ? 3 : 0));
    if (r != regionNow) {
      regionNow = r;
      if (r > 0 && got.evo) {
        toast(REG[r].n, taken(r) ? 'オークの支配地' : '転がって、ふみつぶせ');
        SFX.place();
      } else if (r > 0) {
        toast(
          REG[r].n,
          '敵のHP ' +
            fmt(REG[r].H * BAL.fortHp * kingMul(r)) +
            '〜' +
            (own[r] ? '' : '\n復活される前に全員たおすと制圧'),
        );
        SFX.place();
      } else if (r == 0) toast(REG[0].n, 'ここではHPが早く回復する');
    }
  }
  /* 木 */
  for (const e of trees) {
    if (e.sh > 0) e.sh = max(0, e.sh - dt * 4);
    if (e.dead) {
      e.fall += dt;
      e.resp -= dt;
      if (e.resp <= 0 && hypot(e.x - P.x, e.z - P.z) > 3) {
        e.dead = 0;
        e.grow = 0;
        e.hp = e.H;
        rollReward(e);
      }
    } else if (e.grow < 1) e.grow = min(1, e.grow + dt * 1.5);
  }
  /* 人間 */
  for (const e of men) {
    if (!inEra(e)) continue;
    if (e.dead) {
      e.fall += dt;
      e.resp -= dt;
      if (e.resp <= 0 && hypot(e.hx - P.x, e.hz - P.z) > 5) {
        e.dead = 0;
        e.grow = 0;
        e.x = e.hx;
        e.z = e.hz;
        e.st = 0;
        e.wind = 0;
        setMan(e);
      }
    }
    const dx = P.x - e.x,
      dz = P.z - e.z,
      d = hypot(dx, dz),
      near = d < 44 * zoom;
    e.o.visible = e.o.matrixWorldAutoUpdate = near && !(e.dead && e.fall > 0.9);
    if (!near && e.st == 0) continue;
    if (!e.dead) {
      const v = REG[e.b],
        K = KIND[e.k];
      if (e.grow < 1) e.grow = min(1, e.grow + dt * 2);
      e.sh = max(0, e.sh - dt * 5);
      let gx = 0,
        gz = 0,
        sp = 0;
      const safe = P.dead || home || !playing || busy();
      const wall = d < 20 && walled(e.x, e.z, P.x, P.z);
      if (e.st == 0 && !safe && d < (got.evo && !e.mb ? 13 : e.k == 2 ? 9 : 7.5) && (!wall || e.k == 2))
        e.st = 1;
      if (
        e.st == 1 &&
        (safe ||
          (e.f ? hypot(e.x - e.hx, e.z - e.hz) > 20 : hypot(e.x - v.x, e.z - v.z) > v.r + 15) ||
          d > 19)
      )
        e.st = 2;
      if (e.st == 1 && got.evo && !e.mb && (e.k == 0 || abs(e.hx * 7) % 2 > 1)) {
        const few = !e.f && crew[e.b].reduce((a, o) => a + !o.dead, 0) < 4;
        gx = -dx / d;
        gz = -dz / d;
        sp = few ? 0 : 5.6;
        e.face = turn(e.face, atan2(gx, gz), dt * 10);
      } else if (e.st == 1) {
        const rg = e.k == 2 ? 7.5 : 1.35 + e.r + 0.85;
        e.face = turn(e.face, atan2(dx, dz), dt * 10);
        if (e.wind > 0) {
          e.wind -= dt;
          if (e.wind <= 0) {
            e.cd = e.k == 2 ? 1.7 : 1.15;
            if (e.k == 2) {
              arrows.push({
                x: e.x,
                z: e.z,
                vx: (dx / d) * 13,
                vz: (dz / d) * 13,
                t: 1.1,
                n: e.atk,
                c: e.bolt,
              });
              SFX.arrow();
            } else if (d < rg + 0.5 && !wall) hurt(e.atk * (0.9 + random() * 0.2));
          }
        } else {
          e.cd -= dt;
          if (d > rg - 0.15 || (wall && e.k != 2)) {
            const [sx, sz] = steer(e.x, e.z, P.x, P.z),
              l = hypot(sx - e.x, sz - e.z) || 1;
            gx = (sx - e.x) / l;
            gz = (sz - e.z) / l;
            sp = K.sp;
          } else if (e.cd <= 0) e.wind = 0.32;
        }
      } else {
        if (e.st == 2) {
          e.tx = e.hx;
          e.tz = e.hz;
          e.hp = min(e.H, e.hp + e.H * 0.25 * dt);
          if (hypot(e.hx - e.x, e.hz - e.z) < 0.7 || (e.lost = (e.lost || 0) + dt) > 9) {
            e.st = 0;
            e.lost = 0;
          }
        } else {
          e.hp = min(e.H, e.hp + e.H * 0.1 * dt);
          if ((e.wt -= dt) < 0) {
            e.wt = 2 + random() * 4;
            const a = random() * 6.283,
              r = random() * 2.5;
            e.tx = e.hx + cos(a) * r;
            e.tz = e.hz + sin(a) * r;
          }
        }
        const [ux, uz] = steer(e.x, e.z, e.tx, e.tz),
          tx = ux - e.x,
          tz = uz - e.z,
          l = hypot(tx, tz);
        if (l > 0.3) {
          gx = tx / l;
          gz = tz / l;
          sp = e.st == 2 ? 5.5 : 1.3;
          e.face = turn(e.face, atan2(gx, gz), dt * 8);
        }
      }
      if (sp) {
        e.x += gx * sp * dt;
        e.z += gz * sp * dt;
        e.ph += dt * sp * 2.6;
        if (d < 26)
          for (const t of trees)
            if (!t.dead && abs(t.x - e.x) < 2 && abs(t.z - e.z) < 2) {
              const ox = e.x - t.x,
                oz = e.z - t.z,
                l = hypot(ox, oz) || 0.01,
                m = t.r + e.r;
              if (l < m) {
                e.x = t.x + (ox / l) * m;
                e.z = t.z + (oz / l) * m;
              }
            }
        for (const o of e.mates)
          if (o !== e && !o.dead) {
            const ox = e.x - o.x,
              oz = e.z - o.z,
              l = hypot(ox, oz),
              m = e.r + o.r + 0.25;
            if (l < m && l > 0.001) {
              e.x += (ox / l) * (m - l) * 0.5;
              e.z += (oz / l) * (m - l) * 0.5;
            }
          }
      }
      pushOut(e, e.r);
      const l = hypot(e.x - P.x, e.z - P.z),
        m = e.r + 0.95;
      if (l < m && l > 0.001 && !P.dead) {
        e.x = P.x + ((e.x - P.x) / l) * m;
        e.z = P.z + ((e.z - P.z) / l) * m;
      }
      const w = sp ? sin(e.ph) * 0.7 : 0;
      e.L[0].rotation.x = w;
      e.L[1].rotation.x = -w;
      e.A[0].rotation.x = -w * 0.7;
      e.A[1].rotation.x = e.wind > 0 ? -1.9 * (e.wind / 0.32) - 0.3 : e.st == 1 ? -0.55 : w * 0.4;
      e.o.rotation.set(-e.sh * 0.3, e.face, 0, 'YXZ');
      e.o.position.set(e.x, abs(sin(e.ph)) * 0.08 * (sp ? 1 : 0), e.z);
      e.o.scale.setScalar(e.s * max(0.05, e.grow));
      if (e.mb) mobPose(e, sp);
    } else if (e.o.visible) {
      e.o.rotation.set(-min(1.5, e.fall * 5), atan2(-sin(e.away), -cos(e.away)), 0, 'YXZ');
      e.o.position.set(
        e.x + sin(e.away) * min(e.fall * 3, 1),
        0.15 - max(0, e.fall - 0.5) * 1.5,
        e.z + cos(e.away) * min(e.fall * 3, 1),
      );
    }
  }
  for (let i = arrows.length; i--;) {
    const a = arrows[i];
    a.x += a.vx * dt;
    a.z += a.vz * dt;
    a.t -= dt;
    if (!P.dead && hypot(a.x - P.x, a.z - P.z) < 1.15) {
      hurt(a.n);
      a.t = 0;
    }
    if (a.t <= 0) arrows.splice(i, 1);
  }
  for (let i = chips.length; i--;) {
    const c = chips[i];
    c.t -= dt;
    c.vy -= 14 * dt;
    c.x += c.vx * dt;
    c.z += c.vz * dt;
    c.y += c.vy * dt;
    if (c.y < 0.1) ((c.y = 0.1), (c.vy *= -0.4), (c.vx *= 0.7), (c.vz *= 0.7));
    if (c.t <= 0) chips.splice(i, 1);
  }
  for (let i = floats.length; i--;) if ((floats[i].a += dt) > floats[i].life) floats.splice(i, 1);
  if (mill) mill.rotation.z += dt * 0.7;
  ringM.opacity = home ? 0.55 + sin(time * 5) * 0.2 : 0.3;
  if (playing) {
    saveT += dt;
    cloudT += dt;
    if (saveT > 4) {
      saveT = 0;
      saveLocal();
    }
    if (cloudT > 25) saveCloud();
  }
  camShake = P.sh * 0.12;
  if (hudLate && time - killT > 0.12) {
    hud(hudLate);
    hudLate = null;
  }
  teleStep(dt);
  gateStep(dt);
  if (!era) boxStep(dt);
  legendStep(dt);
  /* 制圧まであと何人か */
  {
    let m = null;
    if (playing && !P.dead && !era)
      for (let b = 1; b < 8; b++) {
        const v = REG[b];
        if (hypot(P.x - v.x, P.z - v.z) < v.r + 18) {
          const d = crew[b].filter((e) => e.dead);
          if (d.length && d.length < crew[b].length)
            m = got.evo
              ? `のこり${crew[b].length - d.length}人`
              : `のこり${crew[b].length - d.length}人・次の復活まで${Math.ceil(max(0, min(...d.map((e) => e.resp))))}秒`;
        }
      }
    const e = $('siege');
    e.hidden = !m;
    if (m && e.textContent != m) e.textContent = m;
  }
}
/* 宝箱: 近づくと開く */
const boxStep = (dt) => {
  for (const b of boxes) {
    const d = hypot(b.x - P.x, b.z - P.z);
    b.o.visible = d < 60;
    if (d > 60) continue;
    if (!b.got && d < 2.5 && playing && !P.dead && !tele && !cut) {
      b.got = 1;
      const n = nBox();
      hud('box');
      SFX.key();
      SFX.gain('spd', true);
      burst(b.x, 1.2, b.z, '#ffd24a', 34, 7);
      burst(b.x, 1.2, b.z, '#fff6c8', 14, 5);
      say(`移動速度 +${BAL.boxSpeed}%`, P.x, 4.6, P.z, '#ffd24a', 25, 2);
      toast('宝箱を見つけた!', `移動速度がずっと +${BAL.boxSpeed}%(${n}/${boxes.length}個)`, 4600);
      dirty = true;
      saveLocal();
      saveCloud();
    }
    if (b.got) b.op = min(1, b.op + dt * 2.5);
    b.lid.rotation.x = -1.9 * b.op * (2 - b.op);
    b.ray.visible = !b.got;
    b.ray.material.opacity = 0.2 + sin(time * 3) * 0.07;
  }
};
/* 鍵と門の演出 */
let gateSaid = 0,
  gcx = GX,
  gcz = GZ + 2,
  lairN = false;
const wp = new T.Vector3();
function gateStep(dt) {
  if (keyShow) {
    const k = keyShow,
      o = keyM[k.i];
    k.t += dt;
    const q = min(1, k.t * 2.5),
      e = k.t > 4 ? max(0, 1 - (k.t - 4) * 2.5) : 1;
    o.visible = beam.visible = true;
    o.position.set(P.x, 6 + q * 2.2 + sin(k.t * 3) * 0.15, P.z);
    o.rotation.set(-0.85, sin(k.t * 2.2) * 0.9, 0, 'XYZ');
    o.scale.setScalar(2.3 * q * e + 0.001);
    beam.position.set(P.x, 4.5, P.z);
    beam.material.color.set(KC[k.i]);
    beam.material.opacity = 0.3 * q * e;
    if (k.t > 4.4) {
      o.visible = beam.visible = false;
      keyShow = null;
    }
  }
  const near = playing && !P.dead && era < 2 && hypot(P.x - GX, P.z - GZ - 4) < 4.5,
    n = nKeys();
  {
    const l = era == 1 && playing && !P.dead ? LAIR.find((p) => hypot(p.x - P.x, p.z - P.z) < 10) : null;
    if (l) ((gcx = l.x), (gcz = l.z + 2.5));
    else if (near || cut) ((gcx = GX), (gcz = GZ + 2));
    lairN = !!l;
  }
  gn = lerp(gn, near || cut || lairN ? 1 : 0, 1 - Math.exp(-dt * 3));
  $('b-key').hidden = !(near && n == 7 && !gateOpen && !cut && !keyShow);
  if (near && !gateSaid && !cut && !keyShow) {
    gateSaid = 1;
    gateOpen
      ? era || toast('開いた門', 'この先は、はるか昔の世界')
      : n == 7
        ? toast('鍵が光っている…', '')
        : toast('なぞの門', n ? `鍵穴が7つある。鍵は${n}本` : '鍵穴が7つある');
  } else if (!near) gateSaid = 0;
  if (cut) {
    cut.t += dt;
    P.face = turn(P.face, PI, dt * 6);
    for (let i = 1; i < 8; i++) {
      const t = cut.t - 0.7 - (i - 1) * 0.75,
        o = keyM[i];
      if (t < 0 || cut.in[i] == 2) continue;
      if (!cut.in[i]) {
        cut.in[i] = 1;
        scene.add(o);
        o.visible = true;
        SFX.swing();
      }
      gate.updateMatrixWorld(true);
      holes[i].getWorldPosition(wp);
      const q = min(1, t / 0.6),
        s = q * q * (3 - 2 * q);
      o.position.set(lerp(P.x, wp.x, s), lerp(4.5, wp.y, s) + sin(q * PI) * 1.5, lerp(P.z, wp.z + 0.95, s));
      o.rotation.set((PI / 2) * s, 0, (1 - s) * 5, 'ZXY');
      o.scale.setScalar(min(1, 0.3 + q * 2));
      if (q >= 1) {
        cut.in[i] = 2;
        seat(i);
        cut.turn = i;
        cut.tt = 0;
        SFX.clunk();
        P.sh = 0.5;
        burst(wp.x, wp.y, wp.z + 0.5, KC[i], 10, 4);
      }
    }
    if (cut.turn) {
      cut.tt += dt;
      keyM[cut.turn].rotation.z = PI * min(1, cut.tt * 4);
    }
    const t = cut.t - 6.5;
    if (t > 0) {
      if (!cut.r) {
        cut.r = 1;
        SFX.rumble();
      }
      openT = clamp(t / 3.6, 0, 1);
      openT = openT * openT * (3 - 2 * openT);
      if (t < 3.5) {
        camShake = 0.35;
        if (random() < dt * 14) burst(GX + (random() - 0.5) * 8, 6.5 * random(), GZ + 1, '#746c86', 2, 3);
      }
    }
    if (t > 3.4 && !cut.s) {
      cut.s = 1;
      SFX.open();
      toast('門が開いた', '奥から、遠い昔の風が吹いてくる…', 5200);
      burst(GX, 3.5, GZ + 1, '#d06bff', 50, 9);
    }
    if (t > 6) {
      cut = null;
      gateSaid = 1;
    }
  }
  doors[0].rotation.y = openT * 1.75;
  doors[1].rotation.y = -openT * 1.75;
  abyss.visible = openT > 0;
  if (openT > 0)
    abyss.children.forEach((o, k) => {
      if (k) {
        o.rotation.z += dt * (k % 2 ? 1 : -1) * (1.3 - k * 0.18);
        o.scale.setScalar(1 + sin(time * 2 + k) * 0.06);
      }
    });
}
$('b-key').onclick = () => {
  if (cut || gateOpen || nKeys() < 7) return;
  cut = { t: 0, in: {} };
  gateOpen = 1;
  joy.id = null;
  joy.dx = joy.dy = 0;
  $('b-key').hidden = true;
  dirty = true;
  saveLocal();
  saveCloud();
};
