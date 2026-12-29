// Depends on: React (global UMD), SceneCanvas (SceneImage), items.js (itemStatLine)
// Shows atmospheric dungeon scene OR chest + loot item depending on context.
// Rendered during 'action_select' (dungeon scene) and 'loot' (chest view).
//
// overlay prop: DecisionOverlay element injected as a child of the image wrapper,
// so it is scoped to the exact image bounds and never covers surrounding UI.

function CenterPanel({ phase, lootItem, chestSrc, currentItemInSlot, overlay, overlayTitle, overlaySubtitle }) {
  if (phase === 'loot' && lootItem) {
    return (
      <SceneImage src={chestSrc || 'Assets/Chests/Chest.png'}>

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
          <div style={{ color: itemColor(lootItem), fontSize: 18, fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>
            {lootItem.name}
          </div>
          <div style={{ color: '#555', fontSize: 11, marginTop: 2, letterSpacing: 1 }}>
            TIER {lootItem.tier} · {lootItem.slot.toUpperCase()}
          </div>
          <div style={{ color: '#888', fontSize: 13, marginTop: 3 }}>
            {itemStatLine(lootItem)}
          </div>
          <ItemNotes item={lootItem} fontSize={11} />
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
    <SceneImage src="Assets/Camp.png">
      <div id="center-panel-idle" style={{
        position: 'absolute',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        background: 'rgba(0,0,0,0.78)',
        border: '1px solid #222',
        borderRadius: 6,
        padding: '10px 22px 12px',
        zIndex: 10,
      }}>
        <div style={{ fontSize: 36 }}><span className="em">🕯</span></div>
        <div style={{ color: '#ffffff', fontStyle: 'italic', fontSize: 13, textAlign: 'center', maxWidth: 240 }}>
          The dungeon stretches before you, damp and indifferent.
        </div>
      </div>
    </SceneImage>
  );
}
