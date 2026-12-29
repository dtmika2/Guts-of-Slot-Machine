// Depends on: React (global UMD)
// Reusable full-screen gamble overlay. Used for chest, fountain, boss mechanics.
// Splits the screen into equal vertical panels, one per option.
// An option with disabled: true is greyed out and cannot be picked.

function DecisionOverlay({ title, subtitle, prelude, options, onDecide }) {
  if (!options || options.length === 0) return null;

  return (
    <div id="decision-overlay" style={{
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.88)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10,
    }}>
      {(title || subtitle || prelude) && (
        <div id="decision-header" style={{ padding: '18px 24px 0', textAlign: 'center', flexShrink: 0 }}>
          {prelude && (
            <div id="decision-prelude" style={{ color: '#888', fontSize: 11, fontStyle: 'italic', letterSpacing: 1, marginBottom: 8 }}>
              {prelude}
            </div>
          )}
          {title && (
            <div id="decision-title" style={{ color: '#c9921a', fontSize: 20, fontFamily: 'Georgia, serif', letterSpacing: 2 }}>
              {title}
            </div>
          )}
          {subtitle && (
            <div id="decision-subtitle" style={{ color: '#484848', fontSize: 12, fontStyle: 'italic', marginTop: 6 }}>
              {subtitle}
            </div>
          )}
        </div>
      )}
      <div id="decision-options" style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {options.map(function(opt, i) {
          return (
            <button
              key={opt.key}
              id={'decision-opt-' + opt.key.toLowerCase().replace(/_/g, '-')}
              disabled={!!opt.disabled}
              onClick={function() { onDecide(opt.key); }}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                borderLeft: i > 0 ? '1px solid #1e1e1e' : 'none',
                color: '#ccc',
                cursor: opt.disabled ? 'not-allowed' : 'pointer',
                opacity: opt.disabled ? 0.35 : 1,
                padding: '0 28px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                fontFamily: 'inherit',
                transition: 'background 0.15s',
              }}
              onMouseEnter={function(e) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={function(e) { e.currentTarget.style.background = 'transparent'; }}
            >
              {opt.icon && <div style={{ fontSize: 44 }}><span className="em">{opt.icon}</span></div>}
              <div style={{ fontSize: 18, fontWeight: 'bold', fontFamily: 'Georgia, serif', color: '#eee' }}>
                {opt.label}
              </div>
              <div style={{ fontSize: 12, color: '#555', maxWidth: 260, lineHeight: 1.7, textAlign: 'center', whiteSpace: 'pre-line' }}>
                {opt.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
