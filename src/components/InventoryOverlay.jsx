// Depends on: React (global UMD), items.js (itemStatLine, getDexterity, getCompartmentChance),
//             ItemVisuals (CurseTint, ItemNotes, itemColor), combat.js (playerDebuffText), witnesses.js (WITNESSES)

var BUFF_DEFS = [
  { key: 'spellActive',        icon: '✨', label: 'Spell Ready',  desc: '+50% damage on next attack',                color: '#4a8aff' },
  { key: 'invisibilityActive', icon: '👻', label: 'Invisible',    desc: 'Next attack: enemy skips retaliation',      color: '#9a6aff' },
];

var DEBUFF_DEFS = [
  { key: 'poison',    icon: '☠️', label: 'Poison',     color: '#4aaa44' },
  { key: 'darkMagic', icon: '🌑', label: 'Dark Magic', color: '#8855cc' },
  { key: 'fear',      icon: '😨', label: 'Fear',       color: '#8899aa' },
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

function WitnessCard({ name, upside, downside }) {
  return (
    <div style={{
      background: '#0e0e10',
      border: '1px solid #1e1e1e',
      borderLeft: '2px solid #c9921a',
      borderRadius: 4,
      padding: '6px 8px',
      flexShrink: 0,
    }}>
      <div style={{ color: '#c9921a', fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5, marginBottom: 4, lineHeight: 1.2 }}>{name}</div>
      <div style={{ display: 'flex', gap: 5, alignItems: 'flex-start', marginBottom: 2 }}>
        <span style={{ color: '#3a8a3a', fontSize: 9, lineHeight: 1.5, flexShrink: 0 }}>●</span>
        <span style={{ color: '#4a9a4a', fontSize: 9, lineHeight: 1.4 }}>{upside}</span>
      </div>
      <div style={{ display: 'flex', gap: 5, alignItems: 'flex-start' }}>
        <span style={{ color: '#8a3a3a', fontSize: 9, lineHeight: 1.5, flexShrink: 0 }}>●</span>
        <span style={{ color: '#9a4a4a', fontSize: 9, lineHeight: 1.4 }}>{downside}</span>
      </div>
    </div>
  );
}

var SLOTS_LAYOUT = [
  { key: 'lightSource', emptyIcon: '🕯',  emptyLabel: 'Light',    top:  27, left:  48, rotate: '-4deg' },
  { key: 'talisman',    emptyIcon: '🔮',  emptyLabel: 'Talisman', top:  21, left: 300, rotate:  '3deg' },
  { key: 'shield',      emptyIcon: '🛡️',  emptyLabel: 'Shield',   top:  45, left: 555, rotate: '-6deg' },
  { key: 'weapon',      emptyIcon: '⚔️',  emptyLabel: 'Weapon',   top: 210, left:  38, rotate:  '5deg' },
  { key: 'gloves',      emptyIcon: '🖐️',  emptyLabel: 'Gloves',   top: 200, left: 370, rotate: '-3deg' },
  { key: 'weaponBuff',  emptyIcon: '⚗️',  emptyLabel: 'Belt',     top: 222, left: 537, rotate:  '7deg' },
  { key: 'shoes',       emptyIcon: '👟',  emptyLabel: 'Shoes',    top: 352, left: 205, rotate: '-5deg' },
];

function SlotSquare({ slotKey, item, shield, emptyIcon, emptyLabel, top, left, rotate }) {
  var filled = !!item;
  var imgSrc = (item && item.image) ? item.image : SLOT_IMAGES[slotKey];
  return (
    <div id={'inventory-slot-' + slotKey} style={{
      position: 'absolute',
      top: top,
      left: left,
      transform: 'rotate(' + (rotate || '0deg') + ')',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: 122,
    }}>
      {/* Top card — always visible, image only */}
      <div style={{
        width: 122,
        height: 108,
        borderRadius: 8,
        position: 'relative',
        border: '2px solid ' + (filled ? itemColor(item) : '#2a2a2a'),
        background: filled ? '#0e0e0e' : 'rgba(14,14,14,0.75)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        {filled ? (
          imgSrc && (
            <img src={imgSrc} alt={slotKey} style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              imageRendering: 'pixelated',
            }} />
          )
        ) : (
          <React.Fragment>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24 }}><span className="em">{emptyIcon}</span></div>
              <div style={{ fontSize: 10, color: '#383838', marginTop: 2 }}>{emptyLabel}</div>
            </div>
          </React.Fragment>
        )}
        <CurseTint item={item} />
      </div>

      {/* Bottom tag — only when item is equipped */}
      {filled && (
        <div style={{
          width: 150,
          marginTop: 4,
          borderRadius: 6,
          border: '2px solid ' + itemColor(item),
          background: 'rgba(10,18,28,0.95)',
          padding: '5px 7px',
          textAlign: 'center',
          flexShrink: 0,
        }}>
          <div style={{ fontWeight: 'bold', fontSize: 10, color: itemColor(item), fontFamily: 'Georgia, serif', lineHeight: 1.3 }}>
            {item.name}
          </div>
          <div style={{ fontSize: 9, color: '#7a6030', lineHeight: 1.3, marginTop: 1 }}>
            {itemStatLine(item)}
          </div>
          <ItemNotes item={item} shield={shield} fontSize={9} />
        </div>
      )}
    </div>
  );
}

function InventoryOverlay({ player, depth, playerDebuffs, witnessEffects, onClose }) {
  var equipment = player.equipment;
  var playerBuffs = player.buffs;
  var dexterity = getDexterity(player);
  function isBuffActive(key)   { return !!(playerBuffs && playerBuffs[key]); }
  function isDebuffActive(key) { return Array.isArray(playerDebuffs) && playerDebuffs.indexOf(key) !== -1; }

  var effects = witnessEffects || {};
  var activeWitnesses = WITNESSES.filter(function(w) { return effects[w.id] === true; });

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
          display: 'flex',
          flexDirection: 'column',
          width: 1140,
          maxWidth: '98vw',
        }}
      >
        {/* Header bar */}
        <div id="inventory-header-bar" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px 8px 20px',
          borderBottom: '1px solid #191919',
          flexShrink: 0,
        }}>
          <div id="inventory-header" style={{ color: '#777', fontSize: 11, letterSpacing: 3 }}>EQUIPMENT</div>
          <button
            id="btn-inventory-close"
            onClick={onClose}
            style={{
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
        </div>

        {/* Body: backpack canvas + sidebar */}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          gap: 0,
          padding: '14px 14px 14px 14px',
          alignItems: 'flex-start',
        }}>

          {/* Backpack canvas */}
          <div id="inventory-body" style={{
            position: 'relative',
            width: 720,
            height: 540,
            backgroundImage: 'url(Assets/Backpack.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: '#0e0e0e',
            borderRadius: 8,
            overflow: 'visible',
            flexShrink: 0,
          }}>
            {SLOTS_LAYOUT.map(function(slot) {
              return (
                <SlotSquare
                  key={slot.key}
                  slotKey={slot.key}
                  item={equipment[slot.key]}
                  shield={player.shield}
                  emptyIcon={slot.emptyIcon}
                  emptyLabel={slot.emptyLabel}
                  top={slot.top}
                  left={slot.left}
                  rotate={slot.rotate}
                />
              );
            })}
          </div>

          {/* Right sidebar */}
          <div id="inventory-sidebar" style={{
            flex: 1,
            marginLeft: 14,
            height: 540,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>

            {/* Dexterity */}
            <div id="inventory-dexterity">
              <div style={{ color: '#333', fontSize: 9, letterSpacing: 3, marginBottom: 6 }}>DEXTERITY</div>
              <div style={{ color: '#c9921a', fontSize: 15, fontWeight: 'bold' }}>{dexterity} / {BALANCE.dexterity.base}</div>
              <div style={{ color: '#555', fontSize: 10, marginTop: 2, lineHeight: 1.4 }}>
                {Math.round(getCompartmentChance(player, witnessEffects) * 100)}% to open hidden chest compartments safely. Everything you wear weighs you down, shields and weapons the most.
              </div>
            </div>

            {/* Divider */}
            <div style={{ borderTop: '1px solid #191919', marginTop: 2 }} />

            {/* Status effects */}
            <div id="inventory-status">
              <div style={{ color: '#333', fontSize: 9, letterSpacing: 3, marginBottom: 6 }}>STATUS EFFECTS</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {BUFF_DEFS.map(function(b) {
                  return <StatusPill key={b.key} icon={b.icon} label={b.label} desc={b.desc} color={b.color} active={isBuffActive(b.key)} />;
                })}
                {DEBUFF_DEFS.map(function(d) {
                  return <StatusPill key={d.key} icon={d.icon} label={d.label} desc={playerDebuffText(d.key, depth)} color={d.color} active={isDebuffActive(d.key)} />;
                })}
              </div>
            </div>

            {/* Divider */}
            <div style={{ borderTop: '1px solid #191919', marginTop: 2 }} />

            {/* Active witnesses */}
            <div id="inventory-witnesses">
              <div style={{ color: '#333', fontSize: 9, letterSpacing: 3, marginBottom: 6 }}>
                {activeWitnesses.length === 0 ? '*@$%&*%!' : 'WITNESSES'}
              </div>
              {activeWitnesses.length === 0 ? (
                <div style={{ color: '#2a2a2a', fontSize: 10, fontStyle: 'italic' }}>No active pacts.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {activeWitnesses.map(function(w) {
                    return <WitnessCard key={w.id} name={w.name} upside={w.upside} downside={w.downside} />;
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
