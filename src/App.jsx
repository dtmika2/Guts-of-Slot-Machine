// Depends on: React + ReactDOM (global UMD),
//             initialState + gameReducer (state.js),
//             items.js (itemStatLine),
//             StatBar, CombatLog, CombatView, ActionButtons,
//             DeathScreen, DecisionOverlay, CenterPanel

var CHEST_OPTIONS = [
  {
    key: 'open',
    icon: '🎲',
    label: 'Open hidden compartment',
    description: '50% chance: bonus loot. 50% chance: the item you found is destroyed.',
  },
  {
    key: 'leave',
    icon: '🛡',
    label: 'Leave it',
    description: 'Keep what you found. No risk. No reward.',
  },
];

function EquipPanel({ lootItem, currentItem, onEquip, onDiscard }) {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      padding: 28,
    }}>
      <div style={{ fontSize: 44 }}>🎒</div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ color: '#555', fontSize: 11, letterSpacing: 2, marginBottom: 10 }}>FOUND</div>
        <div style={{ color: '#c9921a', fontSize: 18, fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>{lootItem.name}</div>
        <div style={{ color: '#666', fontSize: 12, marginTop: 3 }}>Tier {lootItem.tier} · {itemStatLine(lootItem)}</div>
      </div>

      {currentItem && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#333', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>CURRENTLY EQUIPPED</div>
          <div style={{ color: '#555', fontSize: 15 }}>{currentItem.name}</div>
          <div style={{ color: '#3a3a3a', fontSize: 12, marginTop: 2 }}>{itemStatLine(currentItem)}</div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12 }}>
        <button
          onClick={onEquip}
          style={{
            padding: '11px 28px',
            background: '#0e2030',
            color: '#88ccff',
            border: '1px solid #1a5a9a',
            borderRadius: 6,
            fontSize: 14,
            cursor: 'pointer',
            fontFamily: 'inherit',
            letterSpacing: 1,
          }}
        >
          Equip
        </button>
        <button
          onClick={onDiscard}
          style={{
            padding: '11px 28px',
            background: '#1a1a1a',
            color: '#666',
            border: '1px solid #2a2a2a',
            borderRadius: 6,
            fontSize: 14,
            cursor: 'pointer',
            fontFamily: 'inherit',
            letterSpacing: 1,
          }}
        >
          Discard
        </button>
      </div>
    </div>
  );
}

function App() {
  var _ref = React.useReducer(gameReducer, initialState);
  var state = _ref[0];
  var dispatch = _ref[1];

  var player       = state.player;
  var depth        = state.depth;
  var phase        = state.phase;
  var combatLog    = state.combatLog;
  var currentEnemy = state.currentEnemy;
  var isBoss       = state.isBoss;
  var playerDebuffs = state.playerDebuffs;
  var enemyDebuffs  = state.enemyDebuffs;
  var lootItem      = state.lootItem;
  var lootStep      = state.lootStep;

  var appShell = {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#111',
    color: '#ddd',
    fontFamily: 'Georgia, serif',
    overflow: 'hidden',
  };

  // --- GAME OVER ---
  if (phase === 'game_over') {
    return (
      <div style={Object.assign({}, appShell, { background: '#070707' })}>
        <DeathScreen depth={depth} onRestart={function() { dispatch({ type: 'RESTART' }); }} />
      </div>
    );
  }

  // --- LOOT: chest compartment decision ---
  if (phase === 'loot' && lootStep === 'chest') {
    var currentInSlot = lootItem ? player.equipment[lootItem.slot] : null;
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <CenterPanel phase="loot" lootItem={lootItem} currentItemInSlot={currentInSlot} />
        <DecisionOverlay
          title="A chest."
          subtitle="Every chest hides a secret. Most secrets are traps."
          options={CHEST_OPTIONS}
          onDecide={function(key) {
            dispatch({ type: key === 'open' ? 'CHEST_OPEN_COMPARTMENT' : 'CHEST_LEAVE' });
          }}
        />
      </div>
    );
  }

  // --- LOOT: equip / discard decision ---
  if (phase === 'loot' && lootStep === 'equip' && lootItem) {
    var equipCurrentItem = player.equipment[lootItem.slot];
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <EquipPanel
          lootItem={lootItem}
          currentItem={equipCurrentItem}
          onEquip={function() { dispatch({ type: 'EQUIP_ITEM' }); }}
          onDiscard={function() { dispatch({ type: 'DISCARD_ITEM' }); }}
        />
      </div>
    );
  }

  // --- COMBAT ---
  if (phase === 'combat') {
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <CombatView
          enemy={currentEnemy}
          isBoss={isBoss}
          combatLog={combatLog}
          enemyDebuffs={enemyDebuffs}
          onAttack={function() { dispatch({ type: 'ATTACK' }); }}
        />
      </div>
    );
  }

  // --- ACTION SELECT (default) ---
  return (
    <div style={appShell}>
      <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
      <CenterPanel phase="action_select" />
      {combatLog.length > 0 && (
        <div style={{ padding: '0 16px 10px', flexShrink: 0 }}>
          <CombatLog combatLog={combatLog} />
        </div>
      )}
      <ActionButtons player={player} onAction={function(type) { dispatch({ type: type }); }} />
    </div>
  );
}

var _root = ReactDOM.createRoot(document.getElementById('root'));
_root.render(React.createElement(App));
