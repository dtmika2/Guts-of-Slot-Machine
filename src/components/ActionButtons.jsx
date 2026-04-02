/*
  COMPONENT — src/components/ActionButtons.jsx

  The main action selection panel displayed at the bottom of the screen
  during the 'action_select' phase.

  Role:
  - Renders the five player actions as large, clickable buttons:
      1. Explore   — free, always available
      2. Open Door — free, always available
      3. Cast Spell — costs 1 mana; disabled (grayed out) if mana < 1
      4. Rest       — free, always available
      5. Invisibility — costs 3 mana; disabled if mana < 3
  - Each button shows:
      - Action name
      - Cost (or "Free")
      - A one-line description of the effect
  - Spell and Invisibility buttons show a visual "active" state if their buff
    is currently queued (e.g., spell was cast, next combat will use it).
  - Clicking a button dispatches the corresponding action back to App.jsx.
  - Not shown during combat, loot, fountain, or game_over phases.

  Props: { player, onAction }
  Where onAction(actionType) triggers the phase transition in App.jsx.
*/
