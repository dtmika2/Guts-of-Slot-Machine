// Depends on: React (global UMD), items.js (itemConditionLine, itemCurseLine)
// Small shared pieces for showing an item: cursed luck colour and tint, condition and curse notes.

function itemColor(item) {
  return item && item.cursed ? '#a96bff' : '#c9921a';
}

// Purple overlay for cursed luck items. The parent needs position: relative.
function CurseTint({ item }) {
  if (!item || !item.cursed) return null;
  return (
    <div className="curse-tint" style={{
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(rgba(120,40,220,0.30), rgba(90,10,180,0.55))',
      pointerEvents: 'none',
    }} />
  );
}

// shield: current shield points, only when the item is being worn.
function ItemNotes({ item, shield, fontSize }) {
  if (!item) return null;
  return (
    <React.Fragment>
      <div style={{ fontSize: fontSize, color: item.broken ? '#e8733a' : '#5a5a5a', lineHeight: 1.3, marginTop: 1 }}>
        {itemConditionLine(item, shield)}
      </div>
      {item.cursed && (
        <div style={{ fontSize: fontSize, color: '#a96bff', lineHeight: 1.3, marginTop: 1 }}>{itemCurseLine(item)}</div>
      )}
    </React.Fragment>
  );
}
