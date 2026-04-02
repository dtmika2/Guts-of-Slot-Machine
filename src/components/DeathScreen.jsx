// Depends on: React (global UMD)

const EPITAPHS = [
  'Here lies an adventurer. Greed was the cause of death.',
  'They ventured deep. They should have stopped earlier.',
  'The dungeon remembers. Nobody else will.',
  'Depth was the goal. Death was the result.',
  'They thought one more floor couldn\'t hurt. It could.',
  'A promising start. A predictable end.',
  'The crypt has seen worse. Actually, no it hasn\'t.',
];

function DeathScreen({ depth, onRestart }) {
  const { useState } = React;
  const [epitaph] = useState(function() {
    return EPITAPHS[Math.floor(Math.random() * EPITAPHS.length)];
  });

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      background: '#070707',
      gap: 26,
    }}>
      <div style={{ fontSize: 56 }}>💀</div>

      <div style={{ textAlign: 'center' }}>
        <h1 style={{ color: '#aa1a1a', fontSize: 36, margin: 0, letterSpacing: 4, fontFamily: 'Georgia, serif' }}>
          YOU DIED
        </h1>
        <div style={{ color: '#3a3a3a', fontSize: 13, fontStyle: 'italic', marginTop: 14, maxWidth: 340, lineHeight: 1.6 }}>
          {epitaph}
        </div>
      </div>

      <div style={{ background: '#0c0c0c', border: '1px solid #222', borderRadius: 8, padding: '16px 40px', textAlign: 'center' }}>
        <div style={{ color: '#444', fontSize: 11, marginBottom: 4, letterSpacing: 2 }}>FINAL DEPTH</div>
        <div style={{ color: '#c9921a', fontSize: 50, fontWeight: 'bold', lineHeight: 1 }}>{depth}</div>
        <div style={{ color: '#333', fontSize: 11, marginTop: 6 }}>
          {depth === 0 ? 'You never opened a single door.' : depth + ' door' + (depth !== 1 ? 's' : '') + ' opened.'}
        </div>
      </div>

      <button
        onClick={onRestart}
        style={{
          padding: '10px 34px',
          background: '#111',
          color: '#888',
          border: '1px solid #2a2a2a',
          borderRadius: 6,
          fontSize: 13,
          cursor: 'pointer',
          letterSpacing: 2,
          fontFamily: 'inherit',
        }}
      >
        TRY AGAIN
      </button>
    </div>
  );
}
