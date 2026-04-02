/*
  COMPONENT — src/components/DecisionOverlay.jsx

  A full-screen semi-transparent overlay presenting a gamble decision to the player.
  Used for: boss mechanics, chest hidden compartment, and fountain drink choice.

  Role:
  - Covers the entire screen with a dark semi-transparent backdrop.
  - Splits the remaining space into equal halves (or thirds, etc.) for each option.
  - Each option panel shows:
      - Option title (e.g., "Let him play", "Sign", "Drink")
      - Short description of the risk/reward outcome (including percentages)
      - A large clickable area — the entire half of the screen is the button.
  - Supports 2 or 3 options (the layout adapts: left/right split, or three columns).
  - On click, calls onDecide(choiceKey) which App.jsx uses to resolve the outcome.
  - Does NOT resolve the outcome itself — it only captures the player's choice.
  - Receives a config object describing the choices; is fully reusable across all
    decision types (boss 1 solo, boss 2 sign, chest compartment, fountain, etc.).

  Props: {
    title: string,               // e.g., "The Solo"
    subtitle: string,            // flavor text prompt
    options: [
      { key: string, label: string, description: string }
    ],
    onDecide: (key: string) => void
  }
*/
