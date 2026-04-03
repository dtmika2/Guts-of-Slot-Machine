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

var FOUNTAIN_OPTIONS = [
  {
    key: 'drink',
    icon: '💧',
    label: 'Drink',
    description: '+20% max HP. 15% chance: the fountain siphons 5 mana instead. It gives, mostly.',
  },
  {
    key: 'leave',
    icon: '🚶',
    label: 'Leave it',
    description: 'Skip the fountain. Nothing gained, nothing risked. The dungeon respects restraint. Briefly.',
  },
];

function getBossDecisionOverlayProps(enemy, bossState) {
  if (!bossState || !enemy) return null;
  var id = enemy.id;

  if (id === 'metalhead') {
    if (bossState.soloResolved) return null;
    return {
      title: 'He wants to play one last song.',
      subtitle: 'The guitar is battered. The skeleton is dead. Neither fact is stopping him.',
      options: [
        { key: 'BOSS_METALHEAD_PLAY',   icon: '🎸', label: 'Let him play',   description: '80%: your mana fully restores. 20%: Fear debuff applied.' },
        { key: 'BOSS_METALHEAD_REFUSE', icon: '🤫', label: 'Shut him up',     description: 'Skip the performance. Fight normally.' },
      ],
    };
  }

  if (id === 'demon') {
    if (bossState.mustFight) return null;
    var signed = bossState.papersSigned || 0;
    return {
      title: 'He slides another document across.',
      subtitle: signed + '/3 signed. At 3: 80% he lets you through. 20% he attacks anyway — buffed.',
      options: [
        { key: 'BOSS_DEMON_SIGN', icon: '✍', label: 'Sign it',           description: 'His damage +2. At 3 signatures: chance of peaceful escape.' },
        { key: 'ATTACK',          icon: '⚔', label: 'Refuse and fight',  description: 'Attack now. No more paperwork.' },
      ],
    };
  }

  if (id === 'imp') {
    if (bossState.fightOnly) return null;
    var streak = bossState.streak || 0;
    var streakLabel = streak > 0 ? streak + ' win streak' : streak < 0 ? Math.abs(streak) + ' loss streak' : 'No streak';
    return {
      title: 'The Imp produces a coin.',
      subtitle: streakLabel + '. 3 wins: Imp surrenders. 3 losses: Imp fully heals.',
      options: [
        { key: 'BOSS_IMP_FLIP', icon: '🪙', label: 'Flip the coin', description: '50%: you deal double damage. 50%: Imp deals double damage.' },
        { key: 'ATTACK',        icon: '⚔', label: 'Walk away',      description: 'Normal combat round. Your streak resets.' },
      ],
    };
  }

  if (id === 'moose') {
    if (bossState.mooseCollapsed) return null;
    var limbs = (bossState.limbsRemaining !== undefined) ? bossState.limbsRemaining : 4;
    return {
      title: 'The Wailing Moose thrashes wildly.',
      subtitle: limbs + '/4 limbs remaining. Destroy all — it stops attacking.',
      options: [
        { key: 'BOSS_MOOSE_LIMB', icon: '🦌', label: 'Target a limb',    description: '50% dodge. Hit = one limb destroyed. Moose still retaliates.' },
        { key: 'ATTACK',          icon: '⚔', label: 'Attack the body', description: 'Normal damage to main HP. The Moose retaliates.' },
      ],
    };
  }

  if (id === 'thing') {
    var looksDone = bossState.lookCount || 0;
    var thingDmg = (enemy.currentDamage !== undefined) ? enemy.currentDamage : enemy.damage;
    var frozen = (bossState.rampFrozenRounds || 0) > 0;
    return {
      title: 'Something shifts behind the wall.',
      subtitle: 'Damage: ' + thingDmg + (frozen ? ' [ramp frozen]' : ' [+1/round]') + (looksDone < 3 ? ' | ' + looksDone + '/3 looks to reveal HP' : ' | HP revealed'),
      options: [
        { key: 'BOSS_THING_LOOK', icon: '👁', label: 'Look at it', description: 'Skip your attack. Ramp freezes 2 rounds.' + (looksDone < 3 ? ' ' + (3 - looksDone) + ' look(s) left to reveal HP.' : '') },
        { key: 'ATTACK',          icon: '⚔', label: 'Strike',      description: 'Normal attack. Damage ramp increases after the round.' },
      ],
    };
  }

  return null;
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
  var currentEnemy  = state.currentEnemy;
  var defeatedEnemy = state.defeatedEnemy;
  var isBoss        = state.isBoss;
  var bossState     = state.bossState;
  var pendingPhase  = state.pendingPhase;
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

  // --- COMBAT WIN ---
  if (phase === 'combat_win') {
    var def = defeatedEnemy || {};
    var wasBoss = pendingPhase === 'fountain';
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          padding: '28px 32px',
        }}>
          <div style={{ filter: 'grayscale(1) brightness(0.35)', lineHeight: 0 }}>
            {def.id ? getEnemyPortrait(def.id, false) : <span style={{ fontSize: 56 }}>💀</span>}
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#6a1010', fontSize: 12, letterSpacing: 3, fontFamily: 'Georgia, serif', marginBottom: 6 }}>
              DEFEATED
            </div>
            <div style={{ color: '#555', fontSize: 18, fontFamily: 'Georgia, serif' }}>
              {def.name || 'Enemy'}
            </div>
            {wasBoss && (
              <div style={{ color: '#c9921a', fontSize: 11, marginTop: 8, letterSpacing: 1 }}>
                Depth {depth} reached.
              </div>
            )}
          </div>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <CombatLog combatLog={combatLog} />
          </div>
          <button
            onClick={function() { dispatch({ type: 'COMBAT_WIN_CONTINUE' }); }}
            style={{
              padding: '11px 40px',
              background: '#0e2010',
              color: '#6aaa6a',
              border: '1px solid #1a4a1a',
              borderRadius: 6,
              fontSize: 14,
              cursor: 'pointer',
              letterSpacing: 1,
              fontFamily: 'inherit',
            }}
            onMouseEnter={function(e) { e.currentTarget.style.background = '#142814'; }}
            onMouseLeave={function(e) { e.currentTarget.style.background = '#0e2010'; }}
          >
            {wasBoss ? 'To the fountain →' : 'Continue →'}
          </button>
        </div>
      </div>
    );
  }

  // --- FOUNTAIN ---
  if (phase === 'fountain') {
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <DecisionOverlay
          title="A fountain."
          subtitle="The water catches the torchlight. It might be safe. Most things down here aren't."
          options={FOUNTAIN_OPTIONS}
          onDecide={function(key) {
            dispatch({ type: key === 'drink' ? 'FOUNTAIN_DRINK' : 'FOUNTAIN_SKIP' });
          }}
        />
      </div>
    );
  }

  // --- COMBAT ---
  if (phase === 'combat') {
    var bossOverlay = isBoss ? getBossDecisionOverlayProps(currentEnemy, bossState) : null;
    return (
      <div style={appShell}>
        <StatBar player={player} depth={depth} playerDebuffs={playerDebuffs} />
        <CombatView
          enemy={currentEnemy}
          isBoss={isBoss}
          bossState={bossState}
          combatLog={combatLog}
          enemyDebuffs={enemyDebuffs}
          onAttack={function() { dispatch({ type: 'ATTACK' }); }}
        />
        {bossOverlay && (
          <DecisionOverlay
            title={bossOverlay.title}
            subtitle={bossOverlay.subtitle}
            options={bossOverlay.options}
            onDecide={function(key) { dispatch({ type: key }); }}
          />
        )}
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
