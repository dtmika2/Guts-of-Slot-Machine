// Depends on: React (global UMD)

const LOG_TYPE_COLOR = {
  player_hit:             '#ccc',
  player_spell_hit:       '#6aadff',
  enemy_hit:              '#cc4444',
  player_dodge:           '#77bb77',
  enemy_dodge:            '#666',
  shield_absorb_player:   '#6688cc',
  shield_absorb_enemy:    '#6688cc',
  combat_start:           '#c9921a',
  combat_end:             '#c9921a',
  poison_tick_player:     '#7bc47f',
  poison_tick_enemy:      '#7bc47f',
  fear_active:            '#888',
  dark_magic_skip_player: '#a07adc',
  dark_magic_skip_enemy:  '#a07adc',
  double_attack:          '#ffcc44',
  rest:                   '#77bb77',
  item_broken:            '#e8733a',
  shield_broken:          '#e8733a',
  gear_worn:              '#e8733a',
  mana_drained:           '#5aadff',
  toll_paid:              '#5aadff',
  loot_scent:             '#a87c2a',
  loot_closer:            '#a87c2a',
  death:                  '#ff3333',
  system:                 '#444',
};

// overlay=true: renders as a position:absolute bottom-pinned gradient panel
// inside a SceneImage (mirrors chest-item-info / decision-header style).
// overlay=false (default): renders as a standalone dark box.
function CombatLog({ combatLog, overlay }) {
  const { useEffect, useRef } = React;
  const bottomRef = useRef(null);

  useEffect(function() {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [combatLog]);

  var containerStyle = overlay
    ? {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        maxHeight: 140,
        overflowY: 'auto',
        padding: '24px 14px 10px',
        background: 'linear-gradient(transparent, rgba(0,0,0,0.82) 30%)',
        zIndex: 20,
      }
    : {
        overflowY: 'auto',
        padding: '7px 10px',
        background: '#080808',
        borderRadius: 4,
        border: '1px solid #1a1a1a',
        minHeight: 80,
        maxHeight: 150,
        flexShrink: 0,
      };

  return (
    <div id="combat-log" style={containerStyle}>
      {(!combatLog || combatLog.length === 0) ? (
        <div style={{ color: '#2a2a2a', fontSize: 12, fontStyle: 'italic' }}>
          The dungeon is quiet. For now.
        </div>
      ) : (
        combatLog.map(function(entry, i) {
          if (entry.type === 'round_divider') {
            var label = entry.round === 'ambush' ? 'ambush' : ('round ' + entry.round);
            return (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                margin: '4px 0 2px',
                animation: i === combatLog.length - 1 ? 'logFadeIn 0.25s ease-out' : 'none',
              }}>
                <div style={{ flex: 1, height: 1, background: '#2a2a2a' }} />
                <div style={{ fontSize: 10, color: '#3a3a3a', padding: '0 6px', whiteSpace: 'nowrap', letterSpacing: '0.05em' }}>{label}</div>
                <div style={{ flex: 1, height: 1, background: '#2a2a2a' }} />
              </div>
            );
          }
          return (
            <div key={i} style={{
              color: LOG_TYPE_COLOR[entry.type] || '#bbb',
              fontSize: 12,
              lineHeight: '1.5',
              padding: '1px 0',
              animation: i === combatLog.length - 1 ? 'logFadeIn 0.25s ease-out' : 'none',
            }}>
              {entry.text}
            </div>
          );
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
}
