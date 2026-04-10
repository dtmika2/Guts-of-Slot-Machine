// Depends on: React (global UMD), SceneCanvas (SceneImage), items.js (itemStatLine)
// Shows atmospheric dungeon scene OR chest + loot item depending on context.
// Rendered during 'action_select' (dungeon scene) and 'loot' (chest view).
//
// overlay prop: DecisionOverlay element injected as a child of the image wrapper,
// so it is scoped to the exact image bounds and never covers surrounding UI.

function CenterPanel({ phase, lootItem, currentItemInSlot, overlay, overlayTitle, overlaySubtitle }) {
  if (phase === 'loot' && lootItem) {
    return (
      <SceneImage src="Assets/Chest.png">

        {/* Overlay (buttons) sits above the image */}
        {overlay}

        {/* Decision header — top of image, above overlay, gradient fades downward */}
        {overlay && (overlayTitle || overlaySubtitle) && (
          <div id="decision-header" style={{
            position: 'absolute',
            top: 0, left: 0, right: 0,
            padding: '14px 20px 20px',
            background: 'linear-gradient(rgba(0,0,0,0.82) 30%, transparent)',
            textAlign: 'center',
            zIndex: 20,
          }}>
            {overlayTitle && (
              <div id="decision-title" style={{ color: '#c9921a', fontSize: 18, fontFamily: 'Georgia, serif', fontWeight: 'bold', letterSpacing: 2 }}>
                {overlayTitle}
              </div>
            )}
            {overlaySubtitle && (
              <div id="decision-subtitle" style={{ color: '#555', fontSize: 11, fontStyle: 'italic', marginTop: 2 }}>
                {overlaySubtitle}
              </div>
            )}
          </div>
        )}

        {/* Item info — bottom of image, always visible, gradient fades upward */}
        <div id="chest-item-info" style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          padding: '10px 20px 14px',
          background: 'linear-gradient(transparent, rgba(0,0,0,0.82) 30%)',
          textAlign: 'center',
          zIndex: 20,
        }}>
          <div style={{ color: '#c9921a', fontSize: 18, fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>
            {lootItem.name}
          </div>
          <div style={{ color: '#555', fontSize: 11, marginTop: 2, letterSpacing: 1 }}>
            TIER {lootItem.tier} · {lootItem.slot.toUpperCase()}
          </div>
          <div style={{ color: '#888', fontSize: 13, marginTop: 3 }}>
            {itemStatLine(lootItem)}
          </div>
          {currentItemInSlot && (
            <div style={{ color: '#3a3a3a', fontSize: 11, fontStyle: 'italic', marginTop: 4 }}>
              Currently: {currentItemInSlot.name} ({itemStatLine(currentItemInSlot)})
            </div>
          )}
        </div>

      </SceneImage>
    );
  }

  // Default: atmospheric dungeon scene for action_select
  return (
    <div id="center-panel-idle" style={{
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
