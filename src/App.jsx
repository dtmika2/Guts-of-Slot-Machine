// Depends on: React (global UMD), ReactDOM (global UMD),
//             initialState + gameReducer (state.js),
//             StatBar, CombatLog, CombatView, ActionButtons, DeathScreen (components)

function DungeonScene() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    }}>
      <div style={{ fontSize: 52, filter: 'brightness(0.6)' }}>🕯</div>
      <div style={{ color: '#333', fontStyle: 'italic', fontSize: 13, textAlign: 'center', maxWidth: 280 }}>
        The dungeon stretches before you, damp and indifferent.
      </div>
    </div>
  );
}

function App() {
  const { useReducer } = React;
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { player, depth, phase, combatLog, currentEnemy, isBoss, playerDebuffs, enemyDebuffs } = state;

  if (phase === 'game_over') {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#070707' }}>
        <DeathScreen depth={depth} onRestart={function() { dispatch({ type: 'RESTART' }); }} />
      </div>
    );
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#111',
      color: '#ddd',
      fontFamily: 'Georgia, serif',
      overflow: 'hidden',
    }}>
      <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />

      {phase === 'combat'
        ? (
          <CombatView
            enemy={currentEnemy}
            isBoss={isBoss}
            combatLog={combatLog}
            enemyDebuffs={enemyDebuffs}
            onAttack={function() { dispatch({ type: 'ATTACK' }); }}
          />
        )
        : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <DungeonScene />
            {combatLog.length > 0 && (
              <div style={{ padding: '0 16px 10px', flexShrink: 0 }}>
                <CombatLog combatLog={combatLog} />
              </div>
            )}
          </div>
        )
      }

      {phase === 'action_select' && (
        <ActionButtons player={player} onAction={function(type) { dispatch({ type: type }); }} />
      )}
    </div>
  );
}

// Mount
const _root = ReactDOM.createRoot(document.getElementById('root'));
_root.render(React.createElement(App));
