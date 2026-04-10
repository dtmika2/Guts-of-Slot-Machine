// Depends on: React (global UMD), items.js (itemStatLine)
// Shows atmospheric dungeon scene OR chest + loot item depending on context.
// Rendered during 'action_select' (dungeon scene) and 'loot' (chest view).

function CenterPanel({ phase, lootItem, currentItemInSlot }) {
  if (phase === 'loot' && lootItem) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        padding: 24,
      }}>
        <img
          src="Assets/Chest.png"
          alt="Chest"
          style={{ width: '100%', maxHeight: 180, objectFit: 'contain', imageRendering: 'pixelated' }}
        />

        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#c9921a', fontSize: 20, fontFamily: 'Georgia, serif', fontWeight: 'bold', marginBottom: 4 }}>
            {lootItem.name}
          </div>
          <div style={{ color: '#484848', fontSize: 12, marginBottom: 8, letterSpacing: 1 }}>
            TIER {lootItem.tier} · {lootItem.slot.toUpperCase()}
          </div>
          <div style={{ color: '#888', fontSize: 14 }}>
            {itemStatLine(lootItem)}
          </div>
        </div>

        {currentItemInSlot && (
          <div style={{ color: '#3a3a3a', fontSize: 12, fontStyle: 'italic' }}>
            Currently: {currentItemInSlot.name} ({itemStatLine(currentItemInSlot)})
          </div>
        )}
      </div>
    );
  }

  // Default: atmospheric dungeon scene for action_select
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    }}>
      <div style={{ fontSize: 52, filter: 'brightness(0.55)' }}>🕯</div>
      <div style={{ color: '#2e2e2e', fontStyle: 'italic', fontSize: 13, textAlign: 'center', maxWidth: 280 }}>
        The dungeon stretches before you, damp and indifferent.
      </div>
    </div>
  );
}
