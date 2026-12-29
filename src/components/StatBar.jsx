// Depends on: React (global UMD), combat.js (playerDebuffText)

const DEBUFF_STYLE = {
  poison:    { bg: '#1a2e1a', color: '#7bc47f', label: 'Poison' },
  darkMagic: { bg: '#1a0a2e', color: '#a07adc', label: 'Dark Magic' },
  fear:      { bg: '#1e1e1e', color: '#888',    label: 'Fear' },
};

function StatBar({ player, depth, coins, playerDebuffs }) {
  const { useRef, useEffect, useState } = React;
  const prevHpRef = useRef(player.hp);
  const _flash = useState(false);
  const flashHp = _flash[0];
  const setFlashHp = _flash[1];

  useEffect(function() {
    var t;
    if (player.hp < prevHpRef.current) {
      setFlashHp(true);
      t = setTimeout(function() { setFlashHp(false); }, 420);
    }
    prevHpRef.current = player.hp;
    return function() { clearTimeout(t); };
  }, [player.hp]);

  function Bar({ value, max, color, texture, label }) {
    const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
    var fillStyle = texture
      ? { backgroundImage: 'url("' + texture + '")', backgroundRepeat: 'repeat', backgroundSize: 'auto 2500%', backgroundPosition: 'center' }
      : { background: color };
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <span style={{ color: '#555', fontSize: 11, width: 44, flexShrink: 0 }}>{label}</span>
        <div style={{ flex: 1, background: '#1a1a1a', borderRadius: 3, height: 12, border: '1px solid #242424' }}>
          <div style={Object.assign({ width: pct + '%', height: '100%', borderRadius: 3, transition: 'width 0.2s ease' }, fillStyle)} />
        </div>
        <span style={{ color: '#999', fontSize: 11, width: 52, textAlign: 'right', flexShrink: 0 }}>
          {value} / {max}
        </span>
      </div>
    );
  }

  return (
    <div id="stat-bar" style={{
      background: '#0c0c0c',
      borderBottom: '1px solid #222',
      padding: '8px 16px',
      display: 'flex',
      gap: 20,
      alignItems: 'flex-start',
      flexShrink: 0,
    }}>
      <div id="stat-bars-column" style={{ flex: 1 }}>
        <div id="stat-hp-flash" style={{ animation: flashHp ? 'hpFlash 0.42s ease-out' : 'none', borderRadius: 3 }}>
          <Bar value={player.hp} max={player.maxHp} color="#7a1a1a" texture="Assets/Bar textures/Health.png" label="HP" />
        </div>
        <Bar value={player.mana} max={player.maxMana} color="#1a4a7a" texture="Assets/Bar textures/Mana.png" label="Mana" />
        {player.shield > 0 && <Bar value={player.shield} max={Math.max(player.shield, player.equipment.shield ? player.equipment.shield.shieldPoints : 0)} color="#444" label="Shield" />}
      </div>

      <div id="stat-right" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, minWidth: 110 }}>
        <div id="stat-depth" style={{ color: '#c9921a', fontSize: 15, fontWeight: 'bold' }}>Depth {depth}</div>
        <div id="stat-coins" style={{ color: '#a87c2a', fontSize: 12 }}>Coins: {coins || 0}</div>
        <div id="stat-buffs-debuffs" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end' }}>
          {player.buffs.spellActive && (
            <span style={{ background: '#0e2540', color: '#5aadff', fontSize: 10, padding: '2px 6px', borderRadius: 3, border: '1px solid #1a5a9a' }}>
              <span className="em">⚡</span> Spell
            </span>
          )}
          {player.buffs.invisibilityActive && (
            <span style={{ background: '#1a0d30', color: '#8a6acc', fontSize: 10, padding: '2px 6px', borderRadius: 3, border: '1px solid #3a1a7a' }}>
              <span className="em">👁</span> Invisible
            </span>
          )}
          {(playerDebuffs || []).map(function(d) {
            const s = DEBUFF_STYLE[d] || { bg: '#222', color: '#888', label: d };
            return (
              <span key={d} style={{ background: s.bg, color: s.color, fontSize: 10, padding: '2px 6px', borderRadius: 3 }}>
                {s.label}: {playerDebuffText(d, depth)}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
