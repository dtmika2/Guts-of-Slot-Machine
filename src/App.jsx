// Depends on: React + ReactDOM (global UMD),
//             initialState + gameReducer (state.js),
//             items.js (itemStatLine),
//             StatBar, CombatLog, CombatView, ActionButtons,
//             DeathScreen, DecisionOverlay, CenterPanel

function ExploreScene({ scene, step, steps, onContinue }) {
  // Dot progress: filled dots for visited steps, empty for remaining
  var dots = '';
  for (var i = 0; i < steps; i++) {
    dots += i <= step ? '◆ ' : '◇ ';
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      padding: 32,
      overflow: 'hidden',
    }}>
      <div style={{ fontSize: 80, lineHeight: 1 }}>{scene.emoji}</div>
      <div style={{
        color: '#484848',
        fontStyle: 'italic',
        fontSize: 14,
        textAlign: 'center',
        maxWidth: 320,
        lineHeight: 1.8,
      }}>
        {scene.text}
      </div>
      <div style={{ color: '#2a2a2a', fontSize: 13, letterSpacing: 4, marginTop: 4 }}>
        {dots.trim()}
      </div>
      <button
        onClick={onContinue}
        style={{
          marginTop: 12,
          padding: '12px 32px',
          background: '#141414',
          color: '#777',
          border: '1px solid #2a2a2a',
          borderRadius: 6,
          fontSize: 13,
          cursor: 'pointer',
          letterSpacing: 1,
          fontFamily: 'inherit',
          transition: 'background 0.12s, color 0.12s',
        }}
        onMouseEnter={function(e) { e.currentTarget.style.background = '#1e1e1e'; e.currentTarget.style.color = '#bbb'; }}
        onMouseLeave={function(e) { e.currentTarget.style.background = '#141414'; e.currentTarget.style.color = '#777'; }}
      >
        Keep Exploring Further →
      </button>
    </div>
  );
}

var CHEST_OPTIONS = [
  {
    key: 'open',
    icon: '🎲',
    label: 'Open the compartment',
    description: '50%: keep your item and find a bonus. 50%: your item crumbles to dust.',
  },
  {
    key: 'leave',
    icon: '🛡',
    label: 'Pocket the item and leave',
    description: 'Take what you found. No gamble, no glory.',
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

  var _inv = React.useState(false);
  var inventoryOpen    = _inv[0];
  var setInventoryOpen = _inv[1];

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
  var exploreStep      = state.exploreStep;
  var exploreSteps     = state.exploreSteps;
  var exploreScenes    = state.exploreScenes;
  var exploreOutcome    = state.exploreOutcome;
  var exploreRevealText = state.exploreRevealText;
  var consecutiveRests  = state.consecutiveRests;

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

  // --- EXPLORING: corridor walk-through ---
  if (phase === 'exploring') {
    var scene = exploreScenes[exploreStep];
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <ExploreScene
          scene={scene}
          step={exploreStep}
          steps={exploreSteps}
          onContinue={function() { dispatch({ type: 'EXPLORE_STEP' }); }}
        />
      </div>
    );
  }

  // --- EXPLORE REVEAL: gotcha screen between corridor and outcome ---
  if (phase === 'explore_reveal') {
    var isLoot = exploreOutcome && exploreOutcome.type === 'loot';
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          padding: 40,
        }}>
          <div style={{ fontSize: 64 }}>{isLoot ? '📦' : '⚠️'}</div>
          <div style={{
            color: '#aaa',
            fontSize: 15,
            textAlign: 'center',
            maxWidth: 380,
            lineHeight: 2,
            fontStyle: 'italic',
            fontFamily: 'Georgia, serif',
          }}>
            {exploreRevealText}
          </div>
          <button
            onClick={function() { dispatch({ type: 'EXPLORE_COMMIT' }); }}
            style={{
              marginTop: 8,
              padding: '12px 36px',
              background: isLoot ? '#0e2010' : '#1a0a0a',
              color: isLoot ? '#6aaa6a' : '#cc4444',
              border: '1px solid ' + (isLoot ? '#1a4a1a' : '#4a1a1a'),
              borderRadius: 6,
              fontSize: 14,
              cursor: 'pointer',
              letterSpacing: 1,
              fontFamily: 'inherit',
              transition: 'background 0.12s',
            }}
            onMouseEnter={function(e) { e.currentTarget.style.background = isLoot ? '#142814' : '#240e0e'; }}
            onMouseLeave={function(e) { e.currentTarget.style.background = isLoot ? '#0e2010' : '#1a0a0a'; }}
          >
            {isLoot ? 'Approach the chest.' : 'Face it.'}
          </button>
        </div>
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
          subtitle="This chest holds a secret in a hidden compartment. Most secrets are traps. Some, however, are not."
          options={CHEST_OPTIONS}
          onDecide={function(key) {
            dispatch({ type: key === 'open' ? 'CHEST_OPEN_COMPARTMENT' : 'CHEST_LEAVE' });
          }}
        />
      </div>
    );
  }

  // --- LOOT: chest compartment success reveal ---
  if (phase === 'loot' && lootStep === 'reveal' && lootItem) {
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          padding: 40,
        }}>
          <div style={{ fontSize: 64 }}>💰</div>
          <div style={{
            color: '#aaa',
            fontSize: 15,
            textAlign: 'center',
            maxWidth: 380,
            lineHeight: 2,
            fontStyle: 'italic',
            fontFamily: 'Georgia, serif',
          }}>
            The compartment springs open. Inside, glinting in the dark:
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#c9921a', fontSize: 20, fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>{lootItem.name}</div>
            <div style={{ color: '#555', fontSize: 13, marginTop: 6 }}>Tier {lootItem.tier} · {itemStatLine(lootItem)}</div>
          </div>
          <button
            onClick={function() { dispatch({ type: 'CHEST_REVEAL_CONTINUE' }); }}
            style={{
              marginTop: 8,
              padding: '12px 36px',
              background: '#0e2010',
              color: '#6aaa6a',
              border: '1px solid #1a4a1a',
              borderRadius: 6,
              fontSize: 14,
              cursor: 'pointer',
              letterSpacing: 1,
              fontFamily: 'inherit',
              transition: 'background 0.12s',
            }}
            onMouseEnter={function(e) { e.currentTarget.style.background = '#142814'; }}
            onMouseLeave={function(e) { e.currentTarget.style.background = '#0e2010'; }}
          >
            Claim them.
          </button>
        </div>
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
      <ActionButtons player={player} consecutiveRests={consecutiveRests} onAction={function(type) { dispatch({ type: type }); }} onOpenInventory={function() { setInventoryOpen(true); }} />
      {inventoryOpen && (
        <InventoryOverlay
          equipment={player.equipment}
          onClose={function() { setInventoryOpen(false); }}
        />
      )}
    </div>
  );
}

var _root = ReactDOM.createRoot(document.getElementById('root'));
_root.render(React.createElement(App));
