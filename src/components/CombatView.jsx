// Depends on: React (global UMD), CombatLog (global)

const DEBUFF_STYLE_CV = {
  poison:    { color: '#7bc47f', label: '☠ Poison' },
  fire:      { color: '#e8733a', label: '🔥 Fire' },
  darkMagic: { color: '#a07adc', label: '🔮 Dark Magic' },
  fear:      { color: '#888',    label: '😨 Fear' },
};

// Pick enemy image deterministically from enemy id (avoids random flicker on re-render).
function enemyImgSrc(enemyId) {
  return enemyId && enemyId.charCodeAt(0) % 2 === 0
    ? 'Assets/Enemy 1.png'
    : 'Assets/Enemy 2.png';
}

function CombatView({ enemy, isBoss, bossState, combatLog, enemyDebuffs, onAttack }) {
  if (!enemy) return null;

  const hpHidden = enemy.id === 'thing' && isBoss && !(bossState && bossState.hpRevealed);
  const pct = enemy.maxHp > 0 ? Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100)) : 0;

  return (
    <div id="combat-view" style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      padding: '12px 16px',
      gap: 10,
      overflow: 'hidden',
    }}>

      {/* Enemy portrait + stats row */}
      <div id="combat-header" style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexShrink: 0 }}>

        {/* Enemy portrait */}
        <div id="combat-portrait" style={{
          width: 104,
          height: 104,
          background: '#0e0e0e',
          border: '2px solid ' + (isBoss ? '#c9921a' : '#222'),
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: isBoss ? '0 0 10px #c9921a33' : 'none',
          overflow: 'hidden',
        }}>
          <img
            id="combat-portrait-img"
            src={enemyImgSrc(enemy.id)}
            alt={enemy.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated' }}
          />
        </div>

        <div id="combat-stats" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ color: '#cc3333', fontSize: 17, fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>
                {enemy.name}
              </span>
              {isBoss && (
                <span style={{ color: '#c9921a', fontSize: 10, border: '1px solid #c9921a44', padding: '1px 5px', borderRadius: 3 }}>
                  BOSS
                </span>
              )}
            </div>
            <div style={{ color: '#484848', fontSize: 11, marginTop: 2 }}>
              Damage: {enemy.currentDamage !== undefined ? enemy.currentDamage : enemy.damage}
              {enemy.id === 'thing' && <span style={{ color: '#7c5cbf', marginLeft: 6 }}>+1/round</span>}
            </div>
            {isBoss && bossState && (
              <div style={{ fontSize: 10, marginTop: 3, color: '#3a3a3a' }}>
                {bossState.soloResolved === false && enemy.id === 'metalhead' && <span style={{ color: '#c9921a' }}>Awaiting performance decision...</span>}
                {enemy.id === 'demon' && bossState.papersSigned > 0 && <span style={{ color: '#c9921a' }}>Signed: {bossState.papersSigned}/3</span>}
                {enemy.id === 'imp' && bossState.streak !== 0 && (
                  <span style={{ color: bossState.streak > 0 ? '#6aaa6a' : '#cc4444' }}>
                    {bossState.streak > 0 ? 'Win streak: ' + bossState.streak + '/3' : 'Loss streak: ' + Math.abs(bossState.streak) + '/3'}
                  </span>
                )}
                {enemy.id === 'moose' && !bossState.mooseCollapsed && <span>Limbs: {bossState.limbsRemaining}/4</span>}
                {enemy.id === 'moose' && bossState.mooseCollapsed && <span style={{ color: '#6aaa6a' }}>Collapsed — cannot attack</span>}
                {enemy.id === 'thing' && bossState.rampFrozenRounds > 0 && <span style={{ color: '#7c5cbf' }}>Ramp frozen: {bossState.rampFrozenRounds} round(s)</span>}
              </div>
            )}
          </div>

          {/* HP bar */}
          <div id="combat-enemy-hp">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
              <span style={{ color: '#484848', fontSize: 11 }}>Enemy HP</span>
              <span style={{ color: '#666', fontSize: 11 }}>{hpHidden ? '???' : enemy.hp + ' / ' + enemy.maxHp}</span>
            </div>
            <div style={{ background: '#1a1a1a', height: 10, borderRadius: 3, border: '1px solid #242424' }}>
              {hpHidden
                ? <div style={{ width: '100%', height: '100%', background: '#242424', borderRadius: 3 }} />
                : <div style={{ width: pct + '%', height: '100%', background: '#7a1a1a', borderRadius: 3, transition: 'width 0.2s' }} />
              }
            </div>
          </div>

          {/* Enemy debuffs */}
          {enemyDebuffs && enemyDebuffs.length > 0 && (
            <div id="combat-enemy-debuffs" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {enemyDebuffs.map(function(d) {
                const s = DEBUFF_STYLE_CV[d] || { color: '#888', label: d };
                return (
                  <span key={d} style={{ color: s.color, fontSize: 10, background: '#111', border: '1px solid ' + s.color + '33', padding: '2px 6px', borderRadius: 3 }}>
                    {s.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Scrolling combat log */}
      <CombatLog combatLog={combatLog} />

      {/* Attack button */}
      <button
        id="btn-attack"
        onClick={onAttack}
        style={{
          padding: '12px 0',
          background: '#4a0c0c',
          color: '#ffaaaa',
          border: '1px solid #6a1515',
          borderRadius: 6,
          fontSize: 15,
          fontWeight: 'bold',
          cursor: 'pointer',
          letterSpacing: 2,
          fontFamily: 'inherit',
          flexShrink: 0,
        }}
      >
        ⚔ ATTACK
      </button>
    </div>
  );
}
