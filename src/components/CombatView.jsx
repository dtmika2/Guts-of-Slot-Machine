// Depends on: React (global UMD), SceneCanvas (SceneImage), DecisionOverlay, CombatLog

const DEBUFF_COLOR_CV = {
  poison:    '#7bc47f',
  darkMagic: '#a07adc',
  fear:      '#888',
};

function enemyDebuffLabel(type, strength) {
  if (type === 'poison')    return { icon: '☠',  text: 'Poison · it loses ' + strength + ' HP per round' };
  if (type === 'darkMagic') return { icon: '🔮', text: 'Dark Magic · ' + Math.round(strength * 100) + '% chance it loses its turn' };
  if (type === 'fear')      return { icon: '😨', text: 'Fear · it deals -' + Math.round((1 - strength) * 100) + '% damage' };
  return { icon: '', text: type };
}

// bossOverlay: { title, subtitle, options } — when present, DecisionOverlay covers the image
// and its title/subtitle appear in the combat header instead of inside the overlay.
function CombatView({ enemy, isBoss, bossState, enemyDebuffs, combatLog, bossOverlay, isAmbush, onDecide, onAttack }) {
  if (!enemy) return null;

  const hpHidden = enemy.id === 'thing' && isBoss && !(bossState && bossState.hpRevealed);
  const pct = enemy.maxHp > 0 ? Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100)) : 0;

  return (
    <SceneImage src={enemy.image}>

      {/* Decision overlay (buttons) — sits above the image */}
      {bossOverlay && (
        <DecisionOverlay
          options={bossOverlay.options}
          onDecide={onDecide}
        />
      )}

      {/* Combat header — top of image, above overlay, gradient fades downward */}
      <div id="combat-header" style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        padding: '14px 20px 24px',
        background: 'linear-gradient(rgba(0,0,0,0.82) 75%, transparent)',
        zIndex: 20,
      }}>

        {/* Enemy name + DOORMAN / FERAL THREAT badge */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ color: '#cc3333', fontSize: 17, fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>
            {enemy.name}
          </span>
          <span id="combat-enemy-tag" style={{ color: isBoss ? '#c9921a' : '#cc4444', fontSize: 10, border: '1px solid ' + (isBoss ? '#c9921a44' : '#cc444444'), padding: '1px 5px', borderRadius: 3 }}>
            {isBoss ? 'DOORMAN' : 'FERAL THREAT'}
          </span>
        </div>

        {/* Explore enemy description */}
        {!isBoss && enemy.description && (
          <div style={{ color: '#4a4a4a', fontSize: 11, fontStyle: 'italic', marginTop: 3 }}>
            {enemy.description}
          </div>
        )}

        {/* Damage + boss status line */}
        <div style={{ color: '#484848', fontSize: 11, marginTop: 2 }}>
          Damage: {enemy.currentDamage !== undefined ? enemy.currentDamage : enemy.damage}
          {enemy.id === 'thing' && <span style={{ color: '#7c5cbf', marginLeft: 6 }}>+{enemy.ramp}/round</span>}
          {enemy.masochismStrength && <span style={{ color: '#cc6a8a', marginLeft: 6 }}>Masochist: hits up to +{Math.round((enemy.masochismStrength - 1) * 100)}% harder as it gets hurt</span>}
          {enemy.manaDrain > 0 && <span style={{ color: '#5aadff', marginLeft: 6 }}>Drains {enemy.manaDrain} mana per hit</span>}
          {enemy.gearWear > 0 && <span style={{ color: '#c9921a', marginLeft: 6 }}>Wears an item by {enemy.gearWear} per hit</span>}
          {isBoss && bossState && (
            <span style={{ marginLeft: 10 }}>
              {bossState.soloResolved === false && enemy.id === 'metalhead' && <span style={{ color: '#c9921a' }}>Awaiting performance decision...</span>}
              {enemy.id === 'demon' && bossState.papersSigned > 0 && <span style={{ color: '#c9921a' }}>Signed: {bossState.papersSigned}/3</span>}
              {enemy.id === 'imp' && bossState.streak !== 0 && (
                <span style={{ color: bossState.streak > 0 ? '#6aaa6a' : '#cc4444' }}>
                  {bossState.streak > 0 ? 'Win streak: ' + bossState.streak + '/3' : 'Loss streak: ' + Math.abs(bossState.streak) + '/3'}
                </span>
              )}
              {enemy.id === 'toll' && bossState.paid > 0 && <span style={{ color: '#5aadff' }}>Paid: {bossState.paid}/{BALANCE.toll.payments}</span>}
              {enemy.id === 'moose' && !bossState.mooseCollapsed && <span>Limbs: {bossState.limbsRemaining}/4</span>}
              {enemy.id === 'moose' && bossState.mooseCollapsed && <span style={{ color: '#6aaa6a' }}>Collapsed — cannot attack</span>}
              {enemy.id === 'thing' && bossState.rampFrozenRounds > 0 && <span style={{ color: '#7c5cbf' }}>Ramp frozen: {bossState.rampFrozenRounds} round(s)</span>}
            </span>
          )}
        </div>

        {/* Boss overlay flavor title + subtitle */}
        {bossOverlay && bossOverlay.title && (
          <div style={{ color: '#c9921a', fontSize: 13, fontFamily: 'Georgia, serif', marginTop: 6 }}>
            {bossOverlay.title}
          </div>
        )}
        {bossOverlay && bossOverlay.subtitle && (
          <div style={{ color: '#555', fontSize: 11, fontStyle: 'italic', marginTop: 2 }}>
            {bossOverlay.subtitle}
          </div>
        )}

        {/* HP bar */}
        <div id="combat-enemy-hp" style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span style={{ color: '#484848', fontSize: 11 }}>Enemy HP</span>
            <span style={{ color: '#666', fontSize: 11 }}>{hpHidden ? '???' : enemy.hp + ' / ' + enemy.maxHp}</span>
          </div>
          <div style={{ background: '#1a1a1a', height: 10, borderRadius: 3, border: '1px solid #242424' }}>
            {hpHidden
              ? <div style={{ width: '100%', height: '100%', background: '#242424', borderRadius: 3 }} />
              : <div style={{ width: pct + '%', height: '100%', borderRadius: 3, transition: 'width 0.2s', backgroundImage: 'url("Assets/Bar textures/Health enemy.png")', backgroundRepeat: 'repeat', backgroundSize: 'auto 2500%', backgroundPosition: 'center' }} />
            }
          </div>
        </div>

        {/* Enemy debuffs */}
        {enemyDebuffs && enemyDebuffs.length > 0 && (
          <div id="combat-enemy-debuffs" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
            {enemyDebuffs.map(function(d) {
              var color = DEBUFF_COLOR_CV[d] || '#888';
              var label = enemyDebuffLabel(d, enemy.debuffStrengths[d]);
              return (
                <span key={d} style={{ color: color, fontSize: 10, background: '#111', border: '1px solid ' + color + '55', padding: '2px 6px', borderRadius: 3 }}>
                  <span className="em">{label.icon}</span>{' '}{label.text}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Combat log — bottom of image, above overlay, gradient fades upward */}
      <CombatLog combatLog={combatLog} overlay />

      {/* Attack button — floats at bottom-centre, same layer as combat log */}
      {onAttack && (
        <button
          id="btn-attack"
          onClick={onAttack}
          style={{
            position: 'absolute',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '11px 28px',
            background: 'rgba(74, 12, 12, 0.72)',
            color: '#ffaaaa',
            border: '1px solid rgba(106, 21, 21, 0.6)',
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 'bold',
            cursor: 'pointer',
            letterSpacing: 2,
            fontFamily: 'inherit',
            whiteSpace: 'nowrap',
            backdropFilter: 'blur(2px)',
            zIndex: 30,
          }}
          onMouseEnter={function(e) { e.currentTarget.style.background = 'rgba(100, 20, 20, 0.85)'; }}
          onMouseLeave={function(e) { e.currentTarget.style.background = 'rgba(74, 12, 12, 0.72)'; }}
        >
          {isAmbush ? '⚡ WAKE UP' : '⚔ ATTACK'}
        </button>
      )}

    </SceneImage>
  );
}
