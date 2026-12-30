// Balance simulator. Plays the real game files (src/game/*.js) with bots, no browser needed.
//
//   node tools/simulate.js                          all playstyles, 5000 runs each
//   node tools/simulate.js --runs 1000 --seed 7     fewer runs, different (repeatable) luck
//   node tools/simulate.js --style sensible         one playstyle
//   node tools/simulate.js --checks                 single-fight checks as well
//   node tools/simulate.js --set explore.dmgPerDepth=0.5 --set door.hpMult=1
//                                                   try a BALANCE value without editing the game

const fs = require('fs'), path = require('path');

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i < 0 ? def : args[i + 1]; };
const RUNS = +opt('runs', 5000), SEED = +opt('seed', 1), MAX_DEPTH = 60;
const MARKS = [5, 10, 15, 20, 25, 35, 50];
const TARGET = { 10: 50, 15: 25, 20: 10, 25: 5, 35: 1 };

// ── Load the game files as one function, with our own Math so luck can be seeded ──
const dir = path.join(__dirname, '..', 'src', 'game');
const files = ['balance', 'enemies', 'combatLog', 'combat', 'items', 'witnesses', 'exploration', 'bossFight', 'state'];
const source = files.map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n;\n')
  // Text and pictures don't affect balance; skipping them makes runs much faster.
  + '\n;logEntry = function() { return SILENT; }; var SILENT = { text: "", type: "" };'
  + ' CORRIDOR_IMGS.length = 5; CORRIDOR_SCENES.length = 5;'
  + ' return { gameReducer, initialState, BALANCE, ENEMIES, EXPLORE_ENEMIES, scaleEnemy, forgeItem, _findItem, rollTier,'
  + ' itemWorth, getCompartmentChance, getExploreOdds, getAmbushChance, initBossState, readyShield, SLOTS, TIERS,'
  + ' setRandom: function(f) { Math.random = f; } };';
const gameMath = {};
Object.getOwnPropertyNames(Math).forEach(k => { gameMath[k] = Math[k]; });
const G = new Function('Math', source)(gameMath);
args.forEach((a, i) => {
  if (a !== '--set') return;
  const [key, value] = args[i + 1].split('=');
  const parts = key.split('.'), last = parts.pop();
  const target = parts.reduce((o, k) => o[k], G.BALANCE);
  if (!(last in target)) throw new Error('No such balance value: ' + key);
  target[last] = JSON.parse(value);
});
function seeded(a) { // mulberry32
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const step = (s, type, extra) => G.gameReducer(s, Object.assign({ type }, extra));

// ── Playstyles ──
// rest: rest below this share of HP. maxAmbush: stop resting above this ambush chance
// (under 45% HP they accept a bit more, like a person would).
// explores: explorations per depth. items: keep exploring until this many slots are filled (up to maxExplores).
// door: 'smart' uses doorman options when they make sense, 'plain' only attacks.
const base = { rest: 0.75, maxAmbush: 0.30, explores: 3, items: 0, maxExplores: 6, door: 'smart', spell: true, invis: false, mana: 0, cursed: 'normal', gamble: 0.55 };
const STYLES = {
  'door rusher':     { explores: 0, maxExplores: 0 },
  'plain attacker':  { door: 'plain' },
  'sensible':        { items: 4 },
  'depth 0 looter':  { explores: 0, items: 7, firstDepthOnly: true, maxExplores: 25 },
  'heavy explorer':  { explores: 7, maxExplores: 7 },
  'reckless':        { rest: 0.35, explores: 2, gamble: 0 },
  'spell-focused':   { items: 4, invis: true, mana: 5, prefer: 'talisman' },
  'cursed collector':{ items: 4, cursed: 'love' },
};
Object.keys(STYLES).forEach(k => { STYLES[k] = Object.assign({}, base, STYLES[k]); });

function doorMove(s, style) {
  const e = s.currentEnemy, b = s.bossState, p = s.player, hp = p.hp / p.maxHp;
  const plain = style.door === 'plain';
  switch (e.id) {
    case 'metalhead':
      if (b.soloResolved) return 'ATTACK';
      return !plain && p.mana <= 7 ? 'BOSS_METALHEAD_PLAY' : 'BOSS_METALHEAD_REFUSE';
    case 'demon': return !plain && !b.mustFight ? 'BOSS_DEMON_SIGN' : 'ATTACK';
    case 'imp':   return !plain && (b.losses < G.BALANCE.imp.impNeeds - 1 || b.wins === 2) ? 'BOSS_IMP_FLIP' : 'ATTACK';
    case 'moose': {
      const dmg = p.baseDamage + (p.equipment.weapon ? p.equipment.weapon.bonusDamage : 0);
      return !plain && !b.mooseCollapsed && e.hp > dmg * 4 ? 'BOSS_MOOSE_LIMB' : 'ATTACK';
    }
    case 'thing': return !plain && e.currentDamage >= e.damage + 2 * e.ramp ? 'BOSS_THING_LOOK' : 'ATTACK';
    case 'toll': {
      // Pays if the mana should last for all payments that are left, at an average price
      const average = p.maxMana * (G.BALANCE.toll.minPrice + G.BALANCE.toll.maxPrice) / 2;
      if (b.lastPrice) return !plain && p.mana >= b.lastPrice ? 'BOSS_TOLL_PAY' : 'ATTACK';
      return !plain && p.mana >= (G.BALANCE.toll.payments - b.paid) * average ? 'BOSS_TOLL_PAY' : 'ATTACK';
    }
    case 'repossessor': {
      const item = b.demandedSlot && p.equipment[b.demandedSlot];
      return !plain && item && (hp < 0.4 || G.itemWorth(item, p) < 1.2) ? 'BOSS_REPO_HAND_OVER' : 'ATTACK';
    }
  }
  return 'ATTACK';
}

function wantsItem(s, style) {
  const item = s.lootItem, cur = s.player.equipment[item.slot];
  const worth = (it, fresh) => {
    let v = fresh ? 'ABCDE'.indexOf(it.tier) + 1 : G.itemWorth(it, s.player);
    if (it.cursed) v *= style.cursed === 'love' ? 2 : 0.95;
    if (it.slot === style.prefer) v += 0.5;
    return v;
  };
  return !cur || worth(item, true) > worth(cur, false);
}

function play(style, stats) {
  let s = G.initialState, depth = -1, exploresHere = 0, n = 0;
  while (s.phase !== 'game_over' && s.depth < MAX_DEPTH && n++ < 50000) {
    if (s.depth !== depth) { depth = s.depth; exploresHere = 0; stats.gear[depth] = stats.gear[depth] || [0, 0];
      stats.gear[depth][0] += Object.values(s.player.equipment).filter(Boolean).length; stats.gear[depth][1]++; }
    const p = s.player;
    switch (s.phase) {
      case 'action_select': {
        const items = Object.values(p.equipment).filter(Boolean).length;
        const ambush = G.getAmbushChance(s);
        const wantRest = (p.hp < p.maxHp * style.rest || p.mana < style.mana) && ambush <= style.maxAmbush + (p.hp < p.maxHp * 0.45 ? 0.20 : 0) + 0.001;
        const wantExplore = exploresHere < style.explores
          || (items < style.items && exploresHere < style.maxExplores && (!style.firstDepthOnly || depth === 0));
        if (wantRest) { s = step(s, 'REST'); stats.rests++; }
        else if (wantExplore) { s = step(s, 'EXPLORE'); exploresHere++; stats.explores++; }
        else if (style.invis && !p.buffs.invisibilityActive && p.mana >= 4) s = step(s, 'USE_INVISIBILITY');
        else if (style.spell && !p.buffs.spellActive && p.mana >= 1) s = step(s, 'CAST_SPELL');
        else s = step(s, 'OPEN_DOOR');
        break;
      }
      case 'opening_door':   s = step(s, 'ENTER_DOOR'); break;
      case 'exploring':      s = step(s, 'EXPLORE_STEP'); break;
      case 'explore_reveal': s = step(s, 'EXPLORE_COMMIT'); break;
      case 'witness': {
        const id = s.pendingWitness.id, active = s.witnessEffects[id];
        s = step(s, 'WITNESS_RESPOND', { accepted: active ? false : id !== 'terribleBodybuilder' && id !== 'bigHeadedBoy' });
        break;
      }
      case 'combat':
        stats.last = (s.isBoss ? 'door ' : s.combatSource + ' ') + s.currentEnemy.id;
        s = step(s, s.isBoss ? doorMove(s, style) : 'ATTACK');
        break;
      case 'combat_win': if (s.peacefulWin) stats.peaceful++; s = step(s, 'COMBAT_WIN_CONTINUE'); break;
      case 'fountain':   s = step(s, p.hp < p.maxHp ? 'FOUNTAIN_DRINK' : 'FOUNTAIN_SKIP'); break;
      case 'loot':
        if (s.lootStep === 'chest') {
          const odds = G.getCompartmentChance(p, s.witnessEffects);
          s = step(s, odds >= style.gamble ? 'CHEST_OPEN_COMPARTMENT' : 'CHEST_LEAVE');
        } else if (s.lootStep === 'reveal') s = step(s, 'CHEST_REVEAL_CONTINUE');
        else s = step(s, wantsItem(s, style) ? 'EQUIP_ITEM' : 'DISCARD_ITEM');
        break;
      default: throw new Error('Unknown phase ' + s.phase);
    }
    if (Number.isNaN(s.player.hp) || Number.isNaN(s.player.mana)) throw new Error('NaN in state');
  }
  if (s.phase === 'game_over') {
    const k = stats.last.replace(/^rest /, 'explore '); // same creatures, whoever starts the fight
    stats.killers[k] = (stats.killers[k] || 0) + 1; stats.deaths++;
    if (stats.last.startsWith('rest ')) stats.ambushDeaths++;
  }
  return s.depth;
}

function simulate(name, runs = RUNS, seed = SEED) {
  G.setRandom(seeded(seed * 1000 + Object.keys(STYLES).indexOf(name)));
  const stats = { rests: 0, explores: 0, peaceful: 0, deaths: 0, ambushDeaths: 0, killers: {}, gear: [], last: '' };
  const depths = [];
  for (let i = 0; i < runs; i++) depths.push(play(STYLES[name], stats));
  depths.sort((a, b) => a - b);
  const reach = {};
  MARKS.forEach(m => { reach[m] = 100 * depths.filter(d => d >= m).length / runs; });
  return { name, runs, depths, reach, median: depths[runs >> 1], stats };
}

// ── Single-fight checks: plain attacks, `count` items of the tier typical for that depth ──
function gearUp(player, depth, count) {
  const order = ['weapon', 'shoes', 'weaponBuff', 'shield', 'gloves', 'talisman', 'lightSource'].slice(0, count);
  const buffs = ['poison', 'darkMagic', 'masochism', 'fear'];
  const eq = Object.assign({}, player.equipment);
  let shield = 0;
  order.forEach(slot => {
    const buff = slot === 'weaponBuff' ? buffs[Math.floor(rnd() * 4)] : null;
    eq[slot] = G.forgeItem(G._findItem(slot, G.rollTier(depth), buff), false);
    if (slot === 'shield') shield = eq[slot].shieldPoints;
  });
  return Object.assign({}, player, { equipment: eq, shield });
}
let rnd = Math.random;
function fightCheck(depth, hpShare, count, isBoss, runs = 1500, onlyId) {
  let wins = 0, total = 0, spare = 0, worst = null;
  const pool = (isBoss ? G.ENEMIES : G.EXPLORE_ENEMIES).filter(e => !onlyId || e.id === onlyId);
  let maxHp = 30; for (let d = 1; d <= depth; d++) maxHp += Math.max(1, 5 - Math.floor(d / 5));
  pool.forEach(enemyBase => {
    let w = 0;
    for (let i = 0; i < runs; i++) {
      let player = Object.assign({}, G.initialState.player, { maxHp, hp: Math.round(maxHp * hpShare) });
      player = gearUp(player, depth, count);
      let s = Object.assign({}, G.initialState, { player, depth, phase: 'combat', isBoss, combatSource: isBoss ? 'boss' : 'explore',
        currentEnemy: G.scaleEnemy(enemyBase, depth, isBoss), bossState: isBoss ? G.initBossState(enemyBase.id, player) : {} });
      let rounds = 0, lost = 0; const hp0 = player.hp + player.shield;
      while (s.phase === 'combat') { s = step(s, s.isBoss ? doorMove(s, { door: 'plain' }) : 'ATTACK'); rounds++; }
      if (s.phase === 'combat_win') {
        w++;
        const hpNow = Math.min(hp0, s.player.hp + s.player.shield); lost = Math.max(0.5, (hp0 - hpNow) / rounds);
        spare += hpNow / lost >= 2 ? 1 : 0;
      }
      total++;
    }
    wins += w;
    if (!worst || w / runs < worst.rate) worst = { id: enemyBase.id, rate: w / runs };
  });
  return { win: 100 * wins / total, spare: 100 * spare / total, worst };
}

module.exports = { G, STYLES, gearUp, doorMove, step, simulate, fightCheck, seeded, setSeed: n => { rnd = seeded(n); G.setRandom(rnd); }, TARGET, MARKS };

if (require.main === module) {
  const names = opt('style') ? [opt('style')] : Object.keys(STYLES);
  const pct = v => (v >= 9.95 || v === 0 ? Math.round(v) : v.toFixed(1)) + '%';
  console.log('Share of runs that reach each depth (' + RUNS + ' runs per playstyle, seed ' + SEED + ')\n');
  console.log('playstyle'.padEnd(18) + 'median' + MARKS.map(m => ('D' + m).padStart(7)).join(''));
  console.log('TARGET (sensible)'.padEnd(18) + '    10' + MARKS.map(m => (TARGET[m] ? TARGET[m] + '%' : '-').padStart(7)).join(''));
  const results = names.map(n => {
    const r = simulate(n);
    console.log(n.padEnd(18) + String(r.median).padStart(6) + MARKS.map(m => pct(r.reach[m]).padStart(7)).join(''));
    return r;
  });
  console.log('\nWhat kills them (share of deaths), and how they play');
  results.forEach(r => {
    const top = Object.entries(r.stats.killers).sort((a, b) => b[1] - a[1]).slice(0, 4)
      .map(([k, v]) => k + ' ' + Math.round(100 * v / r.stats.deaths) + '%').join(', ');
    const g = d => r.stats.gear[d] && r.stats.gear[d][1] > 20 ? (r.stats.gear[d][0] / r.stats.gear[d][1]).toFixed(1) : '-';
    console.log('  ' + r.name.padEnd(17) + top + ' | per run: ' + (r.stats.explores / r.runs).toFixed(0) + ' explores, '
      + (r.stats.rests / r.runs).toFixed(0) + ' rests, ' + (r.stats.peaceful / r.runs).toFixed(1) + ' peaceful doors'
      + ' | items worn at D2/D5/D10/D20: ' + [2, 5, 10, 20].map(g).join('/'));
  });
  if (args.includes('--checks')) {
    module.exports.setSeed(SEED);
    const line = (label, r) => console.log('  ' + label.padEnd(34) + 'wins ' + pct(r.win).padStart(5) + ', 2+ rounds to spare ' + pct(r.spare).padStart(5) + ', hardest: ' + r.worst.id + ' ' + pct(100 * r.worst.rate));
    console.log('\nFight checks, plain attacks only');
    [0, 1, 2, 3, 4, 5].forEach(d => line('D' + d + ' no gear, full HP, door', fightCheck(d, 1, 0, true)));
    line('D0 no gear, full HP, explore', fightCheck(0, 1, 0, false));
    [5, 10, 15, 20, 25].forEach(d => [0.85, 0.6].forEach(hp => [true, false].forEach(boss =>
      line('D' + d + ' 4 items, ' + hp * 100 + '% HP, ' + (boss ? 'door' : 'explore'), fightCheck(d, hp, 4, boss)))));
  }
}
