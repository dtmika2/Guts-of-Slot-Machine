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

const INHERITANCE_QUIPS = [
  'You are dead. Your niece, however, is doing great.',
  'The coins make it home. You don\'t. Your niece sends her regards.',
  'Gone. Your niece will remember you every time she spends your coins.',
  'Death claims the brave. Your niece claims the coins.',
  'The fortune outlives the fool. Your niece is already making plans.',
  'A fine haul for someone who didn\'t survive to spend it. Your niece thanks you for your sacrifice.',
  'You died rich and brave. Your niece is just rich.',
  'The dungeon kept your body. Your niece got everything else.',
];

function DeathScreen({ depth, coins, onRestart }) {
  const { useState } = React;
  const [epitaph] = useState(function() {
    return EPITAPHS[Math.floor(Math.random() * EPITAPHS.length)];
  });
  const [quip] = useState(function() {
    return INHERITANCE_QUIPS[Math.floor(Math.random() * INHERITANCE_QUIPS.length)];
  });

  return (
    <div id="death-screen" style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      background: '#070707',
      gap: 26,
    }}>
      <div id="death-skull" style={{ fontSize: 56 }}><span className="em">💀</span></div>

      <div id="death-copy" style={{ textAlign: 'center' }}>
        <h1 id="death-title" style={{ color: '#aa1a1a', fontSize: 36, margin: 0, letterSpacing: 4, fontFamily: 'Georgia, serif' }}>
          YOU DIED
        </h1>
        <div id="death-epitaph" style={{ color: '#3a3a3a', fontSize: 13, fontStyle: 'italic', marginTop: 14, maxWidth: 340, lineHeight: 1.6 }}>
          {epitaph}
        </div>
      </div>

      <div id="death-stats" style={{ display: 'flex', gap: 16 }}>
        <div id="death-depth" style={{ background: '#0c0c0c', border: '1px solid #222', borderRadius: 8, padding: '16px 32px', textAlign: 'center' }}>
          <div id="death-depth-label" style={{ color: '#444', fontSize: 11, marginBottom: 4, letterSpacing: 2 }}>FINAL DEPTH</div>
          <div id="death-depth-number" style={{ color: '#c9921a', fontSize: 46, fontWeight: 'bold', lineHeight: 1 }}>{depth}</div>
          <div id="death-depth-line" style={{ color: '#333', fontSize: 11, marginTop: 6 }}>
            {depth === 0 ? 'No doors opened.' : depth + ' door' + (depth !== 1 ? 's' : '') + ' opened.'}
          </div>
        </div>
        <div id="death-coins" style={{ background: '#0c0c0c', border: '1px solid #222', borderRadius: 8, padding: '16px 32px', textAlign: 'center' }}>
          <div id="death-coins-label" style={{ color: '#444', fontSize: 11, marginBottom: 4, letterSpacing: 2 }}>COINS GATHERED</div>
          <div id="death-coins-number" style={{ color: '#a87c2a', fontSize: 46, fontWeight: 'bold', lineHeight: 1 }}>{coins || 0}</div>
          <div id="death-coins-line" style={{ color: '#333', fontSize: 11, marginTop: 6 }}>
            {(coins || 0) === 0 ? 'Your niece inherited nothing.' : 'Your niece is pleased.'}
          </div>
        </div>
      </div>

      <div id="death-quip" style={{ color: '#3a3a3a', fontSize: 12, fontStyle: 'italic', maxWidth: 340, textAlign: 'center', lineHeight: 1.7 }}>
        {quip}
      </div>

      <button
        id="btn-restart"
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
