// Depends on: React + ReactDOM (global UMD),
//             initialState + gameReducer (state.js),
//             items.js (itemStatLine),
//             StatBar, CombatLog, CombatView, ActionButtons,
//             DeathScreen, DecisionOverlay, CenterPanel,
//             ItemVisuals (CurseTint, ItemNotes, itemColor), MiniMap (useMiniMap, MiniMap)

function ExploreScene({ scene, step, steps, corridorImages, onContinue, frozen }) {
  var corridorRef  = React.useRef(null);
  var leaving      = React.useRef(false);
  var _ib = React.useState(null);
  var imageBounds    = _ib[0];
  var setImageBounds = _ib[1];

  function handleContinue() {
    if (leaving.current) return;
    var isLastStep = (step >= steps - 1);
    // 20% chance: glitch (priority); otherwise dolly-zoom departure (skipped on last step)
    if (Math.random() < 0.20 && corridorRef.current) {
      leaving.current = true;
      corridorRef.current.glitchThenRun(function() {
        leaving.current = false;
        onContinue();
      });
    } else if (!isLastStep && corridorRef.current) {
      leaving.current = true;
      corridorRef.current.dollyThenRun(function() {
        leaving.current = false;
        onContinue();
      });
    } else {
      onContinue();
    }
  }

  return (
    <div id="explore-scene" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* Image layer — fills all available space; button floats over it */}
      <div id="explore-image-layer" style={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0 }}>
        <CorridorImage ref={corridorRef} step={step} images={corridorImages} onImageBounds={setImageBounds} />
        {scene.text && imageBounds && (
          <div id="explore-flavour-text" style={{
            position: 'absolute',
            top: imageBounds.dy,
            left: imageBounds.dx,
            width: imageBounds.dw,
            padding: '10px 24px 12px',
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.62) 70%, rgba(0,0,0,0))',
            color: '#888',
            fontStyle: 'italic',
            fontSize: 12,
            textAlign: 'center',
            lineHeight: 1.7,
            pointerEvents: 'none',
            boxSizing: 'border-box',
          }}>
            {scene.text}
          </div>
        )}
        {!frozen && <button
          id="btn-keep-exploring"
          onClick={handleContinue}
          style={{
            position: 'absolute',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '11px 28px',
            background: 'rgba(10,10,10,0.72)',
            color: '#888',
            border: '1px solid #333',
            borderRadius: 6,
            fontSize: 13,
            cursor: 'pointer',
            letterSpacing: 1,
            fontFamily: 'inherit',
            whiteSpace: 'nowrap',
            backdropFilter: 'blur(2px)',
          }}
          onMouseEnter={function(e) { e.currentTarget.style.background = 'rgba(30,30,30,0.85)'; e.currentTarget.style.color = '#ccc'; }}
          onMouseLeave={function(e) { e.currentTarget.style.background = 'rgba(10,10,10,0.72)'; e.currentTarget.style.color = '#888'; }}
        >
          Keep Exploring Further →
        </button>}
      </div>

    </div>
  );
}

function pctText(p) { return Math.round(p * 100) + '%'; }

function getFountainOptions(state) {
  var drain = state.witnessEffects.knowableLich ? 6 : 5;
  return [
    {
      key: 'drink',
      icon: '💧',
      label: 'Drink',
      description: '+' + pctText(getFountainHealPct(state.depth)) + ' max HP. ' + pctText(oddsAgainst(state.player, BALANCE.fountainDrainChance))
        + ' chance: the fountain siphons ' + drain + ' mana instead. It gives, mostly.',
    },
    {
      key: 'leave',
      icon: '🚶',
      label: 'Leave it',
      description: state.witnessEffects.terribleBodybuilder
        ? 'Walk away like a champion. +2 armor.'
        : 'Skip the fountain. Nothing gained, nothing risked. The dungeon respects restraint. Briefly.',
    },
  ];
}

function getBossDecisionOverlayProps(state) {
  var enemy = state.currentEnemy, bossState = state.bossState, player = state.player;
  if (!bossState || !enemy) return null;
  var id = enemy.id;
  var hasGear = Object.keys(player.equipment).some(function(k) { return k !== 'shield' && player.equipment[k]; });
  var wear = hasGear ? ' Wears your gear down.' : '';

  if (id === 'metalhead') {
    if (bossState.soloResolved) return null;
    return {
      title: 'He wants to play one last song.',
      subtitle: 'The guitar is battered. The skeleton is dead. Neither fact is stopping him.',
      options: [
        { key: 'BOSS_METALHEAD_PLAY',   icon: '🎸', label: 'Let him play',   description: pctText(oddsFor(player, BALANCE.metalhead.playSuccess)) + ': your mana fully restores. Otherwise you are struck by Fear.' },
        { key: 'BOSS_METALHEAD_REFUSE', icon: '🤫', label: 'Shut him up',     description: 'Skip the performance. Fight normally.' },
      ],
    };
  }

  if (id === 'demon') {
    if (bossState.mustFight) return null;
    var signed = bossState.papersSigned || 0;
    return {
      title: 'He slides another document across.',
      subtitle: signed + '/3 signed. At 3: ' + pctText(oddsFor(player, BALANCE.demon.passChance)) + ' he lets you through. Otherwise he attacks anyway, buffed.',
      options: [
        { key: 'BOSS_DEMON_SIGN', icon: '✍', label: 'Sign it',           description: 'His damage +' + demonSignBonus(enemy) + '. He does not attack while you sign.' },
        { key: 'ATTACK',          icon: '⚔', label: 'Refuse and fight',  description: 'Attack now. No more paperwork.' + wear },
      ],
    };
  }

  if (id === 'imp') {
    var streak = bossState.streak || 0;
    var streakLabel = streak > 0 ? streak + ' win streak' : streak < 0 ? Math.abs(streak) + ' loss streak' : 'No streak';
    return {
      title: 'The Imp produces a coin.',
      subtitle: streakLabel + '. 3 wins: Imp surrenders. 3 losses: Imp fully heals.',
      options: [
        { key: 'BOSS_IMP_FLIP', icon: '📀', label: 'Flip the coin',       description: pctText(oddsFor(player, BALANCE.imp.winChance)) + ': you deal double damage and he loses his turn. Otherwise he deals double damage.' },
        { key: 'ATTACK',        icon: '⚔', label: "Don't press your luck", description: 'Normal attack, no multiplier. Your streak resets.' + wear },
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
        { key: 'BOSS_MOOSE_LIMB', icon: '🦌', label: 'Target a limb',    description: pctText(1 - oddsAgainst(player, BALANCE.moose.limbDodge)) + ' to destroy one limb. Each lost limb takes a quarter off its damage.' },
        { key: 'ATTACK',          icon: '⚔', label: 'Attack the body', description: 'Normal damage to main HP. The Moose retaliates.' + wear },
      ],
    };
  }

  if (id === 'thing') {
    var looksDone = bossState.lookCount || 0;
    var thingDmg = (enemy.currentDamage !== undefined) ? enemy.currentDamage : enemy.damage;
    var frozen = (bossState.rampFrozenRounds || 0) > 0;
    return {
      title: 'Something shifts behind the wall.',
      subtitle: 'Damage: ' + thingDmg + (frozen ? ' [calm]' : ' [+' + enemy.ramp + '/round]') + (looksDone < 3 ? ' | ' + looksDone + '/3 looks to reveal HP' : ' | HP revealed'),
      options: [
        { key: 'BOSS_THING_LOOK', icon: '👁', label: 'Look at it', description: 'Skip your attack. It cannot strike while watched, and its damage starts over and stays calm for ' + BALANCE.thing.freezeRounds + ' rounds.' + (looksDone < 3 ? ' ' + (3 - looksDone) + ' look(s) left to reveal HP.' : '') },
        { key: 'ATTACK',          icon: '⚔', label: 'Strike',      description: 'Normal attack. It hits harder every round.' + wear },
      ],
    };
  }

  if (id === 'toll') {
    var cost = BALANCE.toll.cost, left = BALANCE.toll.payments - (bossState.paid || 0);
    return {
      title: 'A palm slides out of the booth.',
      subtitle: (bossState.paid || 0) + '/' + BALANCE.toll.payments + ' paid. Pay in full and the barrier lifts.',
      options: [
        { key: 'BOSS_TOLL_PAY', icon: '💰', label: 'Pay ' + cost + ' mana', disabled: player.mana < cost,
          description: player.mana < cost
            ? 'You cannot afford this. He can tell.'
            : 'He does not attack while you pay. ' + left + (left === 1 ? ' payment' : ' payments') + ' left.' },
        { key: 'ATTACK', icon: '⚔', label: 'Refuse to pay', description: 'Attack the booth. His hits drain ' + enemy.manaDrain + ' mana.' + wear },
      ],
    };
  }

  if (id === 'repossessor') {
    var demanded = bossState.demandedSlot && player.equipment[bossState.demandedSlot];
    if (!demanded) return null; // nothing left to take, so it is a plain fight
    return {
      title: '"I am here for the ' + demanded.name + '."',
      subtitle: 'He taps the clipboard. It has your name on it.',
      options: [
        { key: 'BOSS_REPO_HAND_OVER', icon: '📋', label: 'Hand it over', description: 'Lose ' + demanded.name + ' (' + itemConditionLine(demanded, player.shield).toLowerCase() + '). He lets you pass.' },
        { key: 'ATTACK', icon: '⚔', label: 'Dispute the claim', description: 'Attack. Each of his hits wears one of your items by ' + enemy.gearWear + '.' + wear },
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
    description: '', // odds are filled in on screen, see getCompartmentChance
  },
  {
    key: 'leave',
    icon: '🛡',
    label: 'Pocket the item and leave',
    description: 'Take what you found. No gamble, no glory.',
  },
];

function EquipPanel({ lootItem, currentItem, shield, onEquip, onDiscard }) {
  return (
    <div id="equip-panel" style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      padding: 28,
    }}>
      <div id="equip-panel-found" style={{ textAlign: 'center' }}>
        <div style={{ color: '#555', fontSize: 11, letterSpacing: 2, marginBottom: 10 }}>FOUND</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 160 }}>
          <div style={{
            position: 'relative',
            width: 160,
            height: 140,
            borderRadius: 8,
            border: '2px solid ' + itemColor(lootItem),
            background: '#0e0e0e',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            {(lootItem.image || SLOT_IMAGES[lootItem.slot]) && (
              <img
                src={lootItem.image ? lootItem.image : SLOT_IMAGES[lootItem.slot]}
                alt={lootItem.slot}
                style={{ width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated' }}
              />
            )}
            <CurseTint item={lootItem} />
          </div>
          <div style={{
            width: 160,
            marginTop: 4,
            borderRadius: 6,
            border: '2px solid ' + itemColor(lootItem),
            background: 'rgba(10,18,28,0.95)',
            padding: '6px 10px',
            textAlign: 'center',
          }}>
            <div style={{ fontWeight: 'bold', fontSize: 12, color: itemColor(lootItem), fontFamily: 'Georgia, serif', lineHeight: 1.3 }}>{lootItem.name}</div>
            <div style={{ fontSize: 10, color: '#7a6030', lineHeight: 1.3, marginTop: 1 }}>{itemStatLine(lootItem)}</div>
            <ItemNotes item={lootItem} fontSize={10} />
          </div>
        </div>
      </div>

      {currentItem && (
        <div id="equip-panel-current" style={{ textAlign: 'center' }}>
          <div style={{ color: '#333', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>CURRENTLY EQUIPPED</div>
          <div style={{ color: '#555', fontSize: 15 }}>{currentItem.name}</div>
          <div style={{ color: '#3a3a3a', fontSize: 12, marginTop: 2 }}>{itemStatLine(currentItem)}</div>
          <ItemNotes item={currentItem} shield={shield} fontSize={11} />
        </div>
      )}

      <div id="equip-panel-actions" style={{ display: 'flex', gap: 12 }}>
        <button
          id="btn-equip"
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
          id="btn-discard"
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

var MUSIC_TRACKS = [
  'Assets/Music/Coins abundance.mp3',
  'Assets/Music/Not a single step more, please no.mp3',
  'Assets/Music/One coin, one life.mp3',
  'Assets/Music/Reality is twisting.mp3',
];

function WitnessScreen({ witness, isToggleOff, fromSrc, onRespond }) {
  var _rev = React.useState(false);
  var revealed    = _rev[0];
  var setRevealed = _rev[1];

  var options = [
    {
      key: 'accept',
      icon: isToggleOff ? '🔓' : '🤝',
      label: isToggleOff ? 'Turn it off' : 'Accept',
      description: isToggleOff ? 'Revoke the deal. Effects removed.' : witness.upside + '\nBut! ' + witness.downside,
    },
    {
      key: 'decline',
      icon: isToggleOff ? '🔒' : '🚶',
      label: isToggleOff ? 'Keep it' : 'Decline',
      description: isToggleOff ? 'The deal stands. Move on.' : 'Walk away. No deal.',
    },
  ];

  if (!revealed) {
    return (
      <div id="witness-transition-wrap" style={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0 }}>
        <WitnessTransition
          fromSrc={fromSrc}
          witnessSrc={witness.image}
          onComplete={function() { setRevealed(true); }}
        />
      </div>
    );
  }

  return (
    <SceneImage src={witness.image}>
      <DecisionOverlay
        prelude="You have encountered a Witness. Witness of the dungeon's truths. He has an offer."
        title={witness.name}
        subtitle={isToggleOff ? 'You\'ve met before. The deal holds — unless you\'d rather walk it back.' : witness.offer}
        options={options}
        onDecide={function(key) { onRespond(key === 'accept'); }}
      />
    </SceneImage>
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
  var lootedItems   = state.lootedItems || [];
  var lootRevealTrap    = state.lootRevealTrap || false;
  var lastCoinsEarned   = state.lastCoinsEarned || 0;
  var exploreStep      = state.exploreStep;
  var exploreSteps     = state.exploreSteps;
  var exploreScenes    = state.exploreScenes;
  var exploreOutcome    = state.exploreOutcome;
  var exploreRevealText = state.exploreRevealText;
  var isAmbush              = state.isAmbush;
  var witnessEffects        = state.witnessEffects;
  var miniMap               = useMiniMap(state);

  // ─── Music ─────────────────────────────────────────────────────────────────
  var audioA     = React.useRef(new Audio());
  var audioB     = React.useRef(new Audio());
  var activeRef  = React.useRef('A');
  var songMapRef = React.useRef([]);
  var fadingRef  = React.useRef(null);
  var startedRef = React.useRef(false);
  var wasOverRef = React.useRef(false);

  function buildSongMap() {
    var shuffled = MUSIC_TRACKS.slice().sort(function() { return Math.random() - 0.5; });
    var map = [];
    for (var i = 0; i < 20; i++) map.push(shuffled[i % shuffled.length]);
    songMapRef.current = map;
  }

  function crossfadeTo(src) {
    if (fadingRef.current) clearInterval(fadingRef.current);
    var outEl = activeRef.current === 'A' ? audioA.current : audioB.current;
    var inEl  = activeRef.current === 'A' ? audioB.current : audioA.current;
    var startOutVol = outEl.volume;
    inEl.src    = src;
    inEl.loop   = true;
    inEl.volume = 0;
    inEl.play().catch(function() {});
    var steps = 40;
    var step  = 0;
    fadingRef.current = setInterval(function() {
      step++;
      var progress = step / steps;
      outEl.volume = Math.max(0, startOutVol * (1 - progress));
      inEl.volume  = Math.min(1, progress);
      if (step >= steps) {
        clearInterval(fadingRef.current);
        fadingRef.current = null;
        outEl.pause();
        outEl.src = '';
        activeRef.current = activeRef.current === 'A' ? 'B' : 'A';
      }
    }, 2000 / steps);
  }

  // Initial mount: build song map, start playing (retry on first click if autoplay blocked)
  React.useEffect(function() {
    buildSongMap();
    function tryStart() {
      if (startedRef.current) return;
      var el = audioA.current;
      el.src    = songMapRef.current[0];
      el.loop   = true;
      el.volume = 1;
      el.play().then(function() {
        startedRef.current = true;
        document.removeEventListener('click', tryStart);
      }).catch(function() {});
    }
    tryStart();
    document.addEventListener('click', tryStart);
    return function() { document.removeEventListener('click', tryStart); };
  }, []);

  // Depth change → crossfade to the track for this level
  React.useEffect(function() {
    if (!startedRef.current || depth === 0) return;
    crossfadeTo(songMapRef.current[depth] || songMapRef.current[depth % MUSIC_TRACKS.length]);
  }, [depth]);

  // Phase change → fade out on game over; start fresh map on restart
  React.useEffect(function() {
    if (phase === 'game_over') {
      wasOverRef.current = true;
      if (fadingRef.current) clearInterval(fadingRef.current);
      var el = activeRef.current === 'A' ? audioA.current : audioB.current;
      var vol = el.volume;
      fadingRef.current = setInterval(function() {
        vol = Math.max(0, vol - 0.05);
        el.volume = vol;
        if (vol <= 0) {
          clearInterval(fadingRef.current);
          fadingRef.current = null;
          el.pause();
        }
      }, 80);
    }
    if (phase === 'action_select' && depth === 0 && wasOverRef.current) {
      wasOverRef.current = false;
      buildSongMap();
      crossfadeTo(songMapRef.current[0]);
    }
  }, [phase]);
  // ───────────────────────────────────────────────────────────────────────────

  var appShell = {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#111',
    color: '#ddd',
    fontFamily: 'Georgia, serif',
    overflow: 'hidden',
  };

  var coins = state.coins || 0;

  // --- GAME OVER ---
  if (phase === 'game_over') {
    return (
      <div id="app-shell" style={Object.assign({}, appShell, { background: '#070707' })}>
        <DeathScreen depth={depth} coins={coins} onRestart={function() { dispatch({ type: 'RESTART' }); }} />
      </div>
    );
  }

  // --- EXPLORING / EXPLORE REVEAL ---
  // ExploreScene stays mounted through both phases so its corridor canvas is
  // always visible. OutcomeTransition is overlaid absolutely on top during
  // explore_reveal; its canvas starts transparent so ExploreScene shows through
  // until the transition begins painting — eliminating the black flash.
  if (phase === 'exploring' || phase === 'explore_reveal') {
    // During explore_reveal exploreStep may be past the array end — clamp to last valid scene.
    var scene = exploreScenes[Math.min(exploreStep, exploreScenes.length - 1)];
    return (
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <div id="phase-explore-wrap" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', minHeight: 0 }}>
          <ExploreScene
            scene={scene}
            step={exploreStep}
            steps={exploreSteps}
            corridorImages={state.exploreCorridorImages}
            frozen={phase === 'explore_reveal'}
            onContinue={function() { dispatch({ type: 'EXPLORE_STEP' }); }}
          />
          <MiniMap map={miniMap} />
          {phase === 'explore_reveal' && (
            <div style={{ position: 'absolute', inset: 0 }}>
              <OutcomeTransition
                fromSrc={state.exploreCorridorImages[exploreSteps - 1]}
                outcomeType={exploreOutcome ? exploreOutcome.type : 'combat'}
                chestSrc={exploreOutcome && exploreOutcome.chestImage}
                enemySrc={exploreOutcome && exploreOutcome.enemy ? exploreOutcome.enemy.image : null}
                onComplete={function() { dispatch({ type: 'EXPLORE_COMMIT' }); }}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- LOOT: chest compartment decision ---
  if (phase === 'loot' && lootStep === 'chest') {
    var currentInSlot = lootItem ? player.equipment[lootItem.slot] : null;
    return (
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <CenterPanel
          phase="loot"
          lootItem={lootItem}
          chestSrc={state.currentChestImage}
          currentItemInSlot={currentInSlot}
          overlayTitle={'A chest. With an item and full of ' + lastCoinsEarned + ' coins!'}
          overlaySubtitle="This chest holds a secret in a hidden compartment. Most secrets are traps. Some, however, are not."
          overlay={
            <DecisionOverlay
              options={[
                {
                  key: 'open',
                  icon: '🎲',
                  label: 'Open the compartment',
                  description: pctText(getCompartmentChance(player, state.witnessEffects)) + ' (dexterity ' + getDexterity(player)
                    + '): keep your item and find a bonus. Otherwise your item crumbles to dust.',
                },
                CHEST_OPTIONS[1],
              ]}
              onDecide={function(key) {
                dispatch({ type: key === 'open' ? 'CHEST_OPEN_COMPARTMENT' : 'CHEST_LEAVE' });
              }}
            />
          }
        />
      </div>
    );
  }

  // --- LOOT: chest reveal (always shown — 0, 1, or 2 items) ---
  if (phase === 'loot' && lootStep === 'reveal') {
    var revealIcon = lootRevealTrap ? '💥' : lootedItems.length === 2 ? '💰' : lootedItems.length === 1 ? '📦' : '🕳';
    var revealText = lootRevealTrap
      ? 'The trap springs. Your item crumbles to dust. Greed claimed it.'
      : lootedItems.length === 2
        ? 'The compartment springs open. Inside, glinting in the dark:'
        : lootedItems.length === 1
          ? 'You take what the chest offers and move on.'
          : 'Nothing. The chest is empty. The dungeon mocks you.';
    return (
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <div id="phase-loot-reveal" style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          padding: 40,
        }}>
          {lootedItems.length === 0 && (
            <div id="loot-reveal-icon" style={{ fontSize: 64 }}><span className="em">{revealIcon}</span></div>
          )}
          <div id="loot-reveal-text" style={{
            color: '#aaa',
            fontSize: 15,
            textAlign: 'center',
            maxWidth: 380,
            lineHeight: 2,
            fontStyle: 'italic',
            fontFamily: 'Georgia, serif',
          }}>
            {revealText}
          </div>
          {lootedItems.length > 0 && (
            <div id="loot-reveal-items" style={{ display: 'flex', flexDirection: 'row', gap: 20, alignItems: 'flex-start', justifyContent: 'center' }}>
              {lootedItems.map(function(it, i) {
                var imgSrc = it.image ? it.image : SLOT_IMAGES[it.slot];
                return (
                  <div key={i} id={'loot-reveal-item-' + i} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: 160,
                  }}>
                    <div style={{
                      position: 'relative',
                      width: 160,
                      height: 140,
                      borderRadius: 8,
                      border: '2px solid ' + itemColor(it),
                      background: '#0e0e0e',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {imgSrc && (
                        <img
                          src={imgSrc}
                          alt={it.slot}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            imageRendering: 'pixelated',
                          }}
                        />
                      )}
                      <CurseTint item={it} />
                    </div>
                    <div style={{
                      width: 160,
                      marginTop: 4,
                      borderRadius: 6,
                      border: '2px solid ' + itemColor(it),
                      background: 'rgba(10,18,28,0.95)',
                      padding: '6px 10px',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontWeight: 'bold', fontSize: 12, color: itemColor(it), fontFamily: 'Georgia, serif', lineHeight: 1.3 }}>{it.name}</div>
                      <div style={{ fontSize: 10, color: '#7a6030', lineHeight: 1.3, marginTop: 1 }}>{itemStatLine(it)}</div>
                      <ItemNotes item={it} fontSize={10} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <button
            id="btn-claim-loot"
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
            {lootedItems.length > 0 ? 'Claim them.' : 'Move on.'}
          </button>
        </div>
      </div>
    );
  }

  // --- LOOT: equip / discard decision ---
  if (phase === 'loot' && lootStep === 'equip' && lootItem) {
    var equipCurrentItem = player.equipment[lootItem.slot];
    return (
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <EquipPanel
          lootItem={lootItem}
          currentItem={equipCurrentItem}
          shield={player.shield}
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
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <div id="phase-combat-win" style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          padding: '28px 32px',
        }}>
          <div id="combat-win-portrait" style={{ filter: state.peacefulWin ? 'none' : 'grayscale(1) brightness(0.35)', lineHeight: 0 }}>
            {def.image
              ? <img src={def.image} style={{ width: 120, height: 120, objectFit: 'cover', imageRendering: 'pixelated', display: 'block' }} />
              : <span className="em" style={{ fontSize: 56 }}>💀</span>}
          </div>
          <div id="combat-win-info" style={{ textAlign: 'center' }}>
            <div style={{ color: '#6a1010', fontSize: 12, letterSpacing: 3, fontFamily: 'Georgia, serif', marginBottom: 6 }}>
              {state.peacefulWin ? 'STEPPED ASIDE' : 'DEFEATED'}
            </div>
            <div style={{ color: '#555', fontSize: 18, fontFamily: 'Georgia, serif' }}>
              {def.name || 'Enemy'}
            </div>
            <div id="combat-win-coins" style={{ color: '#c9921a', fontSize: 11, marginTop: 8, letterSpacing: 1 }}>
              +{lastCoinsEarned} coins
            </div>
            {wasBoss && (
              <div id="combat-win-depth" style={{ color: '#c9921a', fontSize: 11, marginTop: 4, letterSpacing: 1 }}>
                Depth {depth} reached.
              </div>
            )}
          </div>
          <div id="combat-win-log" style={{ width: '100%', maxWidth: 400 }}>
            <CombatLog combatLog={combatLog} />
          </div>
          <button
            id="btn-combat-win-continue"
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
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <SceneImage src={state.fountainImage}>
          <DecisionOverlay
            title="A fountain."
            subtitle="The water catches the torchlight. It might be safe. Most things down here aren't."
            options={getFountainOptions(state)}
            onDecide={function(key) {
              dispatch({ type: key === 'drink' ? 'FOUNTAIN_DRINK' : 'FOUNTAIN_SKIP' });
            }}
          />
        </SceneImage>
      </div>
    );
  }

  // --- OPENING DOOR ---
  if (phase === 'opening_door') {
    return (
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <SceneImage src={state.doorImage}>
          <DecisionOverlay
            title="Every door has a doorman."
            subtitle="They are clerks, not hunters. Weaker than the feral threats roaming these halls, but they have conditions."
            options={[{
              key: 'enter',
              icon: '🚪',
              label: 'Enter',
              description: 'Hear the conditions. Meet them and your gear stays intact. Fight, and every swing wears it down.'
                + (player.buffs.spellActive ? '\nYour spell is ready. In here it will not go to waste.' : '\nA spell cast before entering never goes to waste here.'),
            }]}
            onDecide={function() { dispatch({ type: 'ENTER_DOOR' }); }}
          />
        </SceneImage>
      </div>
    );
  }

  // --- COMBAT ---
  if (phase === 'combat') {
    var bossOverlay = isBoss ? getBossDecisionOverlayProps(state) : null;
    return (
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <div id="phase-combat" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <CombatView
            enemy={currentEnemy}
            isBoss={isBoss}
            bossState={bossState}
            combatLog={combatLog}
            enemyDebuffs={enemyDebuffs}
            bossOverlay={bossOverlay}
            onDecide={function(key) { dispatch({ type: key }); }}
            isAmbush={isAmbush}
            onAttack={!bossOverlay ? function() { dispatch({ type: 'ATTACK' }); } : null}
          />
        </div>
      </div>
    );
  }

  // --- WITNESS ENCOUNTER ---
  if (phase === 'witness') {
    var w = state.pendingWitness;
    var wasEncounteredW = (state.witnessesEncountered || []).indexOf(w.id) !== -1;
    var isEffectActiveW = state.witnessEffects && state.witnessEffects[w.id];
    var isToggleOff = wasEncounteredW && isEffectActiveW;
    return (
      <div id="app-shell" style={appShell}>
        <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
        <WitnessScreen
          witness={w}
          isToggleOff={isToggleOff}
          fromSrc={state.exploreCorridorImages[exploreStep - 1]}
          onRespond={function(accepted) { dispatch({ type: 'WITNESS_RESPOND', accepted: accepted }); }}
        />
      </div>
    );
  }

  // --- ACTION SELECT (default) ---
  return (
    <div id="app-shell" style={appShell}>
      <StatBar player={player} depth={depth} coins={coins} playerDebuffs={playerDebuffs} />
      <div id="camp-wrap" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', minHeight: 0 }}>
        <CenterPanel phase="action_select" />
        <MiniMap map={miniMap} />
      </div>
      {combatLog.length > 0 && (
        <div id="action-select-log" style={{ padding: '0 16px 10px', flexShrink: 0 }}>
          <CombatLog combatLog={combatLog} />
        </div>
      )}
      <ActionButtons state={state} onAction={function(type) { dispatch({ type: type }); }} onOpenInventory={function() { setInventoryOpen(true); }} />
      {inventoryOpen && (
        <InventoryOverlay
          player={player}
          depth={depth}
          playerDebuffs={playerDebuffs}
          witnessEffects={witnessEffects}
          onClose={function() { setInventoryOpen(false); }}
        />
      )}
    </div>
  );
}

var _root = ReactDOM.createRoot(document.getElementById('root'));
_root.render(React.createElement(App));
