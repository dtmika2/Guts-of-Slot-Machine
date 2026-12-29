// Depends on: React (global UMD), items.js (getExploreOdds), exploration.js (getAmbushChance)

const ACTIONS_DEF = [
  { key: 'EXPLORE',         label: 'Explore',      cost: 'Free',   manaCost: 0, desc: 'Venture into the dark. Combat or loot awaits.',     buffKey: null },
  { key: 'OPEN_DOOR',       label: 'Open Door',    cost: 'Free',   manaCost: 0, desc: 'Comply with the doorman\'s conditions & gain access to the lower depths.',                  buffKey: null },
  { key: 'CAST_SPELL',      label: 'Cast Spell',   cost: '1 Mana · concentration lost when looting or resting', manaCost: 1, desc: 'Next attack deals 150% damage.',   buffKey: 'spellActive' },
  { key: 'USE_INVISIBILITY', label: 'Invisibility', cost: '3 Mana · concentration lost when looting or resting', manaCost: 3, desc: 'Free surprise turn in next combat.', buffKey: 'invisibilityActive' },
  { key: 'REST',             label: 'Rest',         cost: 'Free · will lose spell concentration', manaCost: 0, desc: '',            buffKey: null },
];

function ActionButtons({ state, onAction, onOpenInventory }) {
  const player = state.player;
  const invisCost = state.witnessEffects.bigHeadedBoy ? 1 : 3;
  const spellPct = state.witnessEffects.bigHeadedBoy ? 120 : 150;
  const pct = function(p) { return Math.round(p * 100) + '%'; };
  const odds = getExploreOdds(state);

  // Live numbers, so the buttons always tell the truth
  function describe(action) {
    if (action.key === 'EXPLORE') return pct(odds.loot) + ' chest, ' + pct(odds.combat) + ' feral threat. Something else may find you.';
    if (action.key === 'REST') return 'Heal 10% HP + 0-3 mana. ' + pct(getAmbushChance(state)) + ' ambush risk.';
    if (action.key === 'CAST_SPELL') return 'Next attack deals ' + spellPct + '% damage.';
    return action.desc;
  }

  return (
    <div id="action-buttons" style={{
      display: 'flex',
      gap: 8,
      padding: '10px 12px',
      background: '#0a0a0a',
      borderTop: '1px solid #1e1e1e',
      flexShrink: 0,
      flexWrap: 'wrap',
    }}>
      {ACTIONS_DEF.map(function(action) {
        const alreadyActive = action.buffKey && player.buffs[action.buffKey];
        const manaCost = action.key === 'USE_INVISIBILITY' ? invisCost : action.manaCost;
        const notEnoughMana = manaCost > player.mana;
        const disabled = !!(notEnoughMana || alreadyActive);

        const desc = describe(action);
        const cost = action.key === 'USE_INVISIBILITY' ? action.cost.replace('3 Mana', invisCost + ' Mana') : action.cost;

        return (
          <button
            key={action.key}
            id={'btn-' + action.key.toLowerCase().replace(/_/g, '-')}
            disabled={disabled}
            onClick={function() { onAction(action.key); }}
            style={{
              flex: '1 1 110px',
              padding: '8px 7px',
              background: alreadyActive ? '#0e2030' : disabled ? '#0e0e0e' : '#161616',
              color: disabled ? '#333' : '#c0c0c0',
              border: '1px solid ' + (alreadyActive ? '#1a4a7a' : disabled ? '#1a1a1a' : '#282828'),
              borderRadius: 6,
              cursor: disabled ? 'not-allowed' : 'pointer',
              textAlign: 'left',
              fontFamily: 'inherit',
            }}
          >
            <div style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
              {action.label}
              {alreadyActive && <span style={{ color: '#4a9adf', fontSize: 9 }}>●</span>}
            </div>
            <div style={{ fontSize: 10, color: disabled ? '#252525' : '#555', marginBottom: 1 }}>{cost}</div>
            <div style={{ fontSize: 10, color: disabled ? '#1e1e1e' : '#484848', lineHeight: 1.3 }}>{desc}</div>
          </button>
        );
      })}
      <button
        id="btn-open-backpack"
        onClick={onOpenInventory}
        style={{
          flex: '1 1 110px',
          padding: '8px 7px',
          background: '#161616',
          color: '#c0c0c0',
          border: '1px solid #282828',
          borderRadius: 6,
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
        onMouseEnter={function(e) { e.currentTarget.style.background = '#1e1e1e'; }}
        onMouseLeave={function(e) { e.currentTarget.style.background = '#161616'; }}
      >
        <div style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 2 }}>Open Backpack</div>
        <div style={{ fontSize: 10, color: '#555', marginBottom: 1 }}>Free</div>
        <div style={{ fontSize: 10, color: '#484848', lineHeight: 1.3 }}>View equipped items.</div>
      </button>
    </div>
  );
}
