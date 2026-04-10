// Depends on: React (global UMD), items.js (itemStatLine)

var SLOTS_LAYOUT = [
  { key: 'lightSource', emptyIcon: '🕯',  emptyLabel: 'Light',    top:   8, left:  72 },
  { key: 'weapon',      emptyIcon: '⚔️',  emptyLabel: 'Weapon',   top: 120, left: 152 },
  { key: 'shield',      emptyIcon: '🛡️',  emptyLabel: 'Shield',   top: 120, left:  -8 },
  { key: 'talisman',    emptyIcon: '🔮',  emptyLabel: 'Talisman', top: 130, left:  72 },
  { key: 'gloves',      emptyIcon: '🖐️',  emptyLabel: 'Gloves',   top: 192, left:  72 },
  { key: 'weaponBuff',  emptyIcon: '⚗️',  emptyLabel: 'Belt',     top: 230, left:  72 },
  { key: 'shoes',       emptyIcon: '👟',  emptyLabel: 'Shoes',    top: 330, left:  72 },
];

function SlotSquare({ slotKey, item, emptyIcon, emptyLabel, top, left }) {
  var filled = !!item;
  return (
    <div id={'inventory-slot-' + slotKey} style={{
      position: 'absolute',
      top: top,
      left: left,
      width: 76,
      height: 56,
      borderRadius: 6,
      border: '1px solid ' + (filled ? '#1a4a7a' : '#282828'),
      background: filled ? '#0e1820' : '#0e0e0e',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4px 6px',
      textAlign: 'center',
    }}>
      {filled ? (
        <React.Fragment>
          <div style={{ fontWeight: 'bold', fontSize: 11, color: '#c9921a', fontFamily: 'Georgia, serif', lineHeight: 1.2 }}>
            {item.name}
          </div>
          <div style={{ fontSize: 9, color: '#555', marginTop: 2, lineHeight: 1.3 }}>
            {itemStatLine(item)}
          </div>
        </React.Fragment>
      ) : (
        <React.Fragment>
          <div style={{ fontSize: 18 }}>{emptyIcon}</div>
          <div style={{ fontSize: 9, color: '#383838', marginTop: 2 }}>{emptyLabel}</div>
        </React.Fragment>
      )}
    </div>
  );
}

function InventoryOverlay({ equipment, onClose }) {
  return (
    <div
      id="inventory-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.88)',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        id="inventory-panel"
        onClick={function(e) { e.stopPropagation(); }}
        style={{
          position: 'relative',
          background: '#0d0d0d',
          border: '1px solid #1e1e1e',
          borderRadius: 10,
          padding: '16px 24px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          minWidth: 300,
        }}
      >
        {/* Header */}
        <div id="inventory-header" style={{ color: '#777', fontSize: 11, letterSpacing: 3, marginBottom: 4 }}>EQUIPMENT</div>

        {/* Close button */}
        <button
          id="btn-inventory-close"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 12,
            right: 14,
            background: 'transparent',
            color: '#444',
            border: '1px solid #252525',
            borderRadius: 4,
            fontSize: 14,
            width: 26,
            height: 26,
            cursor: 'pointer',
            fontFamily: 'inherit',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1,
          }}
          onMouseEnter={function(e) { e.currentTarget.style.color = '#aaa'; }}
          onMouseLeave={function(e) { e.currentTarget.style.color = '#444'; }}
        >✕</button>

        {/* Body silhouette with slot squares */}
        <div id="inventory-body" style={{
          position: 'relative',
          width: 220,
          height: 400,
          overflow: 'visible',
        }}>
          {/* Decorative body silhouette */}
          <div id="inventory-silhouette" style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -54%)',
            fontSize: 240,
            opacity: 0.04,
            lineHeight: 1,
            userSelect: 'none',
            pointerEvents: 'none',
          }}>🧍</div>

          {/* Equipment slots */}
          {SLOTS_LAYOUT.map(function(slot) {
            return (
              <SlotSquare
                key={slot.key}
                slotKey={slot.key}
                item={equipment[slot.key]}
                emptyIcon={slot.emptyIcon}
                emptyLabel={slot.emptyLabel}
                top={slot.top}
                left={slot.left}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
