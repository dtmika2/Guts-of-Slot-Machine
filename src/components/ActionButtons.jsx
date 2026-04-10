// Depends on: React (global UMD)

const ACTIONS_DEF = [
  { key: 'EXPLORE',         label: 'Explore',      cost: 'Free',   manaCost: 0, desc: 'Venture into the dark. Combat or loot awaits.',     buffKey: null },
  { key: 'OPEN_DOOR',       label: 'Open Door',    cost: 'Free',   manaCost: 0, desc: 'Face a boss. Advance depth by 1.',                  buffKey: null },
  { key: 'CAST_SPELL',      label: 'Cast Spell',   cost: '1 Mana · concentration lost when looting or resting', manaCost: 1, desc: 'Next attack deals 150% damage.',   buffKey: 'spellActive' },
  { key: 'USE_INVISIBILITY', label: 'Invisibility', cost: '3 Mana · concentration lost when looting or resting', manaCost: 3, desc: 'Free surprise turn in next combat.', buffKey: 'invisibilityActive' },
  { key: 'REST',             label: 'Rest',         cost: 'Free · will loose spell concentration', manaCost: 0, desc: 'Heal 10% HP + 2 mana. 20% ambush risk.',            buffKey: null },
];

function ActionButtons({ player, consecutiveRests, onAction, onOpenInventory }) {
  consecutiveRests = consecutiveRests || 0;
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
        const notEnoughMana = action.manaCost > player.mana;
        const disabled = !!(notEnoughMana || alreadyActive);

        // Show live ambush % for Rest button
        var nextRestChance = Math.min(60, (consecutiveRests + 1) * 10);
        var desc = action.key === 'REST'
          ? 'Heal 10% HP + 2 mana. ' + nextRestChance + '% ambush risk.'
          : action.desc;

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
            <div style={{ fontSize: 10, color: disabled ? '#252525' : '#555', marginBottom: 1 }}>{action.cost}</div>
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
