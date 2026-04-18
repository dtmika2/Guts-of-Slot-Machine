// Depends on: React (global UMD), items.js (itemStatLine)

var BUFF_DEFS = [
  { key: 'spellActive',        icon: '✨', label: 'Spell Ready',  desc: '+50% damage on next attack',                color: '#4a8aff' },
  { key: 'invisibilityActive', icon: '👻', label: 'Invisible',    desc: 'Next attack: enemy skips retaliation',      color: '#9a6aff' },
];

var DEBUFF_DEFS = [
  { key: 'poison',    icon: '☠️', label: 'Poison',     desc: '-1 HP per round',             color: '#4aaa44' },
  { key: 'darkMagic', icon: '🌑', label: 'Dark Magic', desc: '1% chance to skip your turn', color: '#8855cc' },
  { key: 'fire',      icon: '🔥', label: 'Fire',       desc: '+20% incoming damage',         color: '#cc5522' },
  { key: 'fear',      icon: '😨', label: 'Fear',       desc: '-33% damage dealt',            color: '#8899aa' },
];

function StatusPill({ icon, label, desc, color, active }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      background: active ? '#0d0d0d' : 'transparent',
      border: '1px solid ' + (active ? '#1e1e1e' : '#161616'),
      borderLeft: '2px solid ' + (active ? color : '#252525'),
      borderRadius: 4,
      padding: '5px 9px',
      width: '100%',
      opacity: active ? 1 : 0.38,
    }}>
      <span className="em" style={{ fontSize: 14, lineHeight: 1, flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ color: active ? color : '#3a3a3a', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, lineHeight: 1.2 }}>{label}</div>
        <div style={{ color: active ? '#555' : '#2a2a2a', fontSize: 9, marginTop: 1, lineHeight: 1.3 }}>{desc}</div>
      </div>
    </div>
  );
}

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
  var imgSrc = SLOT_IMAGES[slotKey];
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
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
    }}>
      {filled ? (
        <React.Fragment>
          {imgSrc && (
            <img src={imgSrc} alt={slotKey} style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              imageRendering: 'pixelated',
              opacity: 0.22,
            }} />
          )}
          <div style={{ position: 'relative', zIndex: 1, fontWeight: 'bold', fontSize: 9, color: '#c9921a', fontFamily: 'Georgia, serif', lineHeight: 1.2, padding: '0 4px' }}>
            {item.name}
          </div>
          <div style={{ position: 'relative', zIndex: 1, fontSize: 8, color: '#c9921a', lineHeight: 1.2, marginTop: 2 }}>
            {itemStatLine(item)}
          </div>
        </React.Fragment>
      ) : (
        <React.Fragment>
          <div style={{ fontSize: 18 }}><span className="em">{emptyIcon}</span></div>
          <div style={{ fontSize: 9, color: '#383838', marginTop: 2 }}>{emptyLabel}</div>
        </React.Fragment>
      )}
    </div>
  );
}

function InventoryOverlay({ equipment, playerBuffs, playerDebuffs, onClose }) {
  function isBuffActive(key)   { return !!(playerBuffs && playerBuffs[key]); }
  function isDebuffActive(key) { return Array.isArray(playerDebuffs) && playerDebuffs.indexOf(key) !== -1; }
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
          }}><span className="em">🧍</span></div>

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

        {/* Status effects — always visible as a reference guide; active ones are highlighted */}
        <div id="inventory-status" style={{ width: '100%', marginTop: 4 }}>
          <div style={{ color: '#333', fontSize: 9, letterSpacing: 3, marginBottom: 6, textAlign: 'center' }}>STATUS EFFECTS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {BUFF_DEFS.map(function(b) {
              return <StatusPill key={b.key} icon={b.icon} label={b.label} desc={b.desc} color={b.color} active={isBuffActive(b.key)} />;
            })}
            {DEBUFF_DEFS.map(function(d) {
              return <StatusPill key={d.key} icon={d.icon} label={d.label} desc={d.desc} color={d.color} active={isDebuffActive(d.key)} />;
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
