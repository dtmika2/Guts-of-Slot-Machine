# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Guts of Slot Machine** (until December 2026: Crypt of Greed) — an endless dungeon crawler web game where every action is a hidden gamble. The full design spec is in `Inside of a Slot Machine.md`. The dungeon is the inside of a slot machine; the full story is there and in `docs/intro.md`.

**Current state:** Implemented and playable. Game logic lives in `src/game/*.js`, UI in `src/components/*.jsx` and `src/App.jsx`, all loaded via plain `<script>` tags from `index.html` (React 18 + Babel Standalone via CDN — no bundler). Serve with `npx serve .` or VS Code Live Server. The live to-do list for look, sound and clarity is `TODO.md`; the rules backlog and balance notes are in `Where to pickup from on the next session.txt` and `balancing_guide.md`.

**Balance numbers** all live in `src/game/balance.js` (`BALANCE`). After changing any of them, or any combat/loot rule, run `node tools/simulate.js --checks` (needs only Node, takes over 5 minutes; `--runs 300` is a quick check). Runs are seeded, so a refactor that should not change the rules must give identical output. It plays the real `src/game/*.js` files with bots and compares the result to the target falloff. `simulations/index.html` charts the recorded results from `simulations/data.js`; it does not update by itself.

**Simulator traps:**
- A new file in `src/game/` goes into `index.html`, and into the file list in `tools/simulate.js` if it affects the rules (`minimap.js` is left out on purpose).
- Use `Math.random()` directly for every roll. The simulator swaps it for a seeded version, which is what makes runs repeatable.
- The bots differ in more than their name suggests. "Plain attacker" also explores less than "sensible", so the gap between them is not only doorman options. Read `STYLES` before drawing conclusions.
- `scaleEnemy` returns no picture; `spawnEnemy` adds it. A combat state built by hand without `image` breaks the combat layout.

**Naming:** players see "doorman" and "feral threat". The code still says `boss` / `isBoss` and `explore`. The two spells are "Smite" and "Invisibility"; the code calls the first one `spell`. The `weaponBuff` slot is the "belt": it takes four kinds of items (poison, dark magic, fear, masochism), so 16 instead of 4, and each item's line starts with its kind "for your belt". Players never see "weapon buff".

## Implementation Notes

- **No build tooling while developing** (the online version has a build, see below): React 18 + ReactDOM + Babel Standalone via CDN `<script>` tags; game logic in `src/game/*.js`, UI in `src/components/*.jsx`, loaded in dependency order from `index.html`. All files share one global scope, so two top-level names that match overwrite each other without an error
- All game state via `useState`/`useReducer` — no backend. `localStorage` holds four things only: `sound` (volumes and mute), `records` (statistics, highscore and achievements, `src/stats.js`; the menu can save them as a file), `run` (the current run, below), and `intro-seen`, so the intro (`Intro.jsx`) plays once. `?intro` in the address plays it again
- **The current run is saved** after every action (`src/save.js`), so a refresh goes on where the player was and cannot undo a bad roll. So the whole game state has to survive JSON: no functions, no `undefined` or `NaN` that matters, and never compare items or enemies by reference. Raise `SAVE_VERSION` when the shape of the state or of an item changes, or a picture is renamed (items carry their picture's path). A death deletes it. Tests that set their own start state must first remove `run`. The mini-map is not saved and starts blank
- **The online version** is https://dtmika2.github.io/Guts-of-Slot-Machine/. Every push to `main` puts it online (`.github/workflows/pages.yml`): `tools/build.js` makes `dist/` with all code in one file, production React, and every PNG as lossless WebP (compared pixel by pixel). `gh` (in `C:\Program Files\GitHub CLI`, not always on the PATH) is logged in; `gh run watch` shows whether a push arrived, after 3 to 4 minutes. The originals and the code keep saying `.png`; the build renames them, so a picture's name must end in `.png` inside quotes. A picture is only taken along if its file name appears in the code. Two top-level names that match stop the build. To test it, serve `dist/` (`npm ci --prefix tools` first)
- **Loading online:** the coin screen waits for the whole intro. Then `loadEverything` (`src/loading.js`) puts all pictures and music into the browser's own store, and `tools/sw.js` answers from it, so later visits download only the code. Files are versioned by content, so an update only loads what changed. None of this runs on your own computer, where `ASSETS` is missing
- **Sound effects** are made in the browser, no files: one line each in `SOUNDS` (`src/sound.js`), played with `playSound(name)`. A new one also goes into `docs/sounds.html`. Loud moments sit around -15 to -20 dB, small ones like a step around -28 dB, next to music at about -20 dB. The same sound again within 40 ms is dropped without a warning; one that has to repeat faster needs an entry in `SOUND_GAP`, like the clicks of the lever. Sounds heard all the time must not ring: the lever had a bell in it and it got annoying fast
- Everything that makes a sound must follow the player's volumes and mute (`soundSettings` / `useSoundSettings`)
- All randomness via `Math.random()`
- All enemies, items and scenes use PNG assets from `Assets/`. `EnemyPortraits.jsx` and `src/assets/portraits/` are old and not loaded
- When reducing a picture to a small palette, give strong colours their own share of it. A normal reduction to 64 colours silently turned the red in the intro pictures gray, and the average difference did not show it
- Players may be on Windows 10: emoji newer than about 2019 (such as the coin) show as an empty box there
- `src/game/bosses.js` is old design notes and is not loaded; the real logic is in `bossFight.js`

## Architecture

### State Shape

The suggested top-level state (from the GDD):

```javascript
{
  player: { hp, maxHp, mana, maxMana, shield, baseDamage, equipment, buffs, talismanProgress },
  depth: 0,
  phase: 'action_select', // action_select | combat | loot | fountain | game_over
  combatLog: [],
  currentEnemy: null,    // { name, hp, maxHp, damage, shield, debuffs, ... }
  isBoss: false,
  bossState: {},         // mechanic-specific, see initBossState in bossFight.js
  playerDebuffs: [],      // type names only; strength comes from enemyDebuffStrength(type, depth)
  enemyDebuffs: [],
  lootModifier: 0,        // chest odds shift: down per chest, up per explore fight, reset at each new depth
  peacefulWin: false      // the last doorman stepped aside instead of dying
}
```

`talismanProgress` accumulates damage dealt while a talisman is equipped; it converts to +1 mana every time it crosses the item's `manaPerDamage` threshold (see `_resolvePlayerTurn` in `combat.js`).

### Phase Flow

```
action_select → (Explore) → combat OR loot → action_select
action_select → (Open Door) → doorman introduction → combat → fountain → action_select (depth+1)
action_select → (Rest) → ambush check → [combat] → action_select
```

### Key Design Rules (non-negotiable from GDD)

- **Shield blocks debuffs:** If an attack's damage is fully absorbed by shield (zero HP damage), the debuff is not applied.
- **Poison bites** at the start of its victim's own turn. The hit that poisons an enemy only does that: the first bite comes in the next round, otherwise it would just be extra damage (David's decision).
- **Debuffs are symmetric:** All inflicted debuffs (Poison, Dark Magic, Fear) work the same way on player and enemies. On enemies the strength comes from the weaponBuff item and is stored in `currentEnemy.debuffStrengths` when it lands, because the item can break mid-fight; on the player it rises one step every 5 depths (`BALANCE.enemyDebuffs`). All clear when combat ends. Masochism is the one exception — it's a self-effect, not an inflicted debuff (see below); it's never pushed onto the other side of a hit.
- **Masochism** (weaponBuff, replaced Fire): a self-effect only. While equipped, the wearer's own outgoing damage is boosted based on the wearer's own missing HP — never inflicted on whoever they hit. No bonus above 80% HP remaining; ramps linearly to the tier ceiling (1.20/1.35/1.50/1.70) by 20% HP remaining, then flat (`_masochismMultiplier` in `combat.js`). An enemy can independently carry its own innate version via `currentEnemy.masochismStrength` — the Goat has this (`BALANCE.goatMasochism`, one step up every 5 depths, always below the player's item of the same step), assigned via `base.masochist` in `enemies.js`'s `scaleEnemy`.
- **Explore debuffs (current):** Goat = innate masochism (see above, not an inflicted debuff), Pope = fear, Worm = poison, Sergeant Major = darkMagic. Skeleton Punk/Blob have none.
- **No player leveling:** All stat progression is item-only. Base stats never change.
- **Exploration enemies outgrow boss enemies.** The GDD asks for ~30–40% more raw stats, but the tuned numbers give less: about 20% less HP at depth 0, roughly equal at depth 10, 13–17% more HP and damage from depth 20. Boss danger comes from mechanics.
- **Enemy scaling:** `hp = base * (1 + hpPerDepth*D + hpCurve*D²) * hpMult`, `dmg = (base + dmgPerDepth*D + dmgCurve*D²) * dmgMult`, with separate `BALANCE.door` and `BALANCE.explore` values (`scaleEnemy` in `enemies.js`).
- **The Thing Behind The Wall** additionally randomizes its scaled HP by ±15% per encounter.
- **Explore odds:** `getExploreOdds(state)` in `items.js`. 70% base + light source + `lootModifier`, minus cursed luck; a witness takes its 5% evenly from loot and combat. The camp shows the result under the lever while Explore is selected.
- **Durability:** every direct attack on a doorman (`ATTACK`, `opts.wear`) takes 1 durability off all worn gear except the shield; at 0 the item is destroyed. Durability is by far the strongest difficulty knob: 35% less cost the sensible player 5 points at depth 10, the random toll price next to nothing. Doorman options and exploration fights never wear gear. Items must be created with `forgeItem`, which sets durability.
- **Shield:** its points are its durability and never refill. At 0 it is `broken` and gives 1/2/3/4/5 points (by tier) at the start of each fight (`readyShield`).
- **Dexterity:** starts at 10, every worn item lowers it (`getDexterity`). It sets the hidden compartment odds (`getCompartmentChance`), 35-65%. The trap destroys the found item and at least half of that chest's coins (`BALANCE.trap`). Chest coins wait in `chestCoins` and are only paid out when the player leaves the chest; `useCount` (`Moments.jsx`) then lets them fly from the heap on the item screen to the counter.
- **Cursed luck items:** 5% of finds, 15% if the same item is worn. Stats of the tier above (tier E above D), and each one worn adds 1% to all odds against the player. Every new random roll must go through `oddsFor` / `oddsAgainst`. They are never auto-equipped.
- **Loot tiers** reach their best odds at depth 20.
- **Peaceful door exits** go through `_passDoorPeacefully`, so they give the same max HP, coins and fountain as a kill.
- **Mini-map** (`minimap.js`, `MiniMap.jsx`) is cosmetic and lives outside the reducer. `minimap.js` adds a whole corridor or room to `trail` at once, and `MiniMap` walks along it; `seen` stores from which trail position a tile is visible, so nothing ahead shows early. The next two stretches (`legs`) are dug before they are walked and their end stays dark, so the way on never shows a wall. On the first corridor screen the player stands still; the first pull is the first move. A room's mark waits until the picture reveals it (`shows`, timed to `EFFECTS` in `PictureEffects.jsx`). The look changes every 5 depths (`MAP_LOOKS`). Without a light source it is black and white and its outer quarter is black; what each light source adds is in `MAP_LAMPS`, in steps that grow with the tier (small even steps looked the same on screen). The player's helmet shows the best tier carried (`_mapHelmet`). The zoom button switches to `drawMapOverview`: everything revealed at this depth, sampled per screen pixel so its cost does not grow with the map, and not darkened by a missing light source.
- **Player max HP per depth crossing (boss kill):** diminishing step, not flat — `step = max(1, 5 - floor(newDepth / 5))`; `newMaxHp = prevMaxHp + step`. Keeps late-game HP from snowballing past boss damage (`_advanceDepth` in `combat.js`).
- **Fountain heal %** decreases with depth: `max(0.12, 0.20 - 0.02 * floor(depth / 5))` of max HP, instead of a flat 20% (`FOUNTAIN_DRINK` in `state.js`).
- **Talisman:** converts damage dealt into mana — +1 mana every `manaPerDamage` points of damage dealt while equipped, tracked via `player.talismanProgress`.
- **Rest mana gain:** weighted random 0–3 instead of a flat amount (0=25%, 1=40%, 2=25%, 3=10%) via `_rollRestMana()` in `exploration.js`.
- **Rest ambush chance** grows 10% per rest in a row and resets on every Explore. That reset, plus extra loot, is why heavy exploring is the strongest playstyle (see Known gaps in `balancing_guide.md`).

### Boss Mechanics Summary

| Boss | Mechanic |
|------|----------|
| Dead Metalhead Skeleton | Pre-combat gamble: let him play (80% full mana restore / 20% Fear) or skip |
| Demonic Bureaucrat | Per-round: sign doc (+30% of his base damage each, he does not attack) vs fight now. Starts at 80% to pass; the 1st and 2nd signature each move that by 10%, up or down; the 3rd decides: free pass or fight buffed demon. Attacking in between does not end the papers, only his refusal does |
| Imp Casino Owner | Per-round coin flip: win = 2x damage and he loses his turn, loss = he deals 2x damage. Counted in any order, a normal attack resets nothing: 3 wins = instant surrender; only 2 losses = Imp fully heals, +2 damage, his count restarts, the player's stays |
| The Wailing Moose | 4 limbs (20% miss each); each one destroyed takes 25% off its damage; it attacks either way; destroy all = Moose can't attack but retains body HP |
| The Thing Behind The Wall | Hidden HP bar; damage ramps 60% of its first value every round; "Observe it" (`BOSS_THING_LOOK`) = the player does not attack but the Thing does, ramp resets and stays frozen for 2 rounds; 3 looks reveals bar |
| The Toll Collector | Plain hits (they used to drain mana, which made paying always right); pay instead of fighting, 3 payments = free pass. Each costs 10-40% of max mana, rolled when paying: the player only sees the range, and if it is more than they have, he takes it all and it does not count. The last price is rolled after the 2nd payment, shown, and stays (`lastPrice`) |
| The Repossessor | Each attack goes either for the player (50%) or for two random items at once (-3 durability each, no HP lost, never the shield); he demands your best item, hand it over = free pass |

**Doormen are gatekeepers, not bosses.** They guard the stronger zones; few deaths at them (about 5% with the bots, most die to ambushes while resting) is intended, so judge them by the decision they offer, not by how often they kill.

**Every doorman needs a real decision.** His offer must be better in some situations and worse in others, and `rule` in `DOORMEN` (`FightScreens.jsx`) has to say both before the fight, so a first-time player can plan. The intent of the first five is in `Inside of a Slot Machine.md` ("Boss Encounters"): read it before changing one. Losing the price of an offer breaks it: for a while the Thing did not attack while watched, so looking three times at the start was always right, and no wording could fix that. When changing an offer, compare it with plain attacks at high and low HP and at several depths. The cards explain a mechanic the way a person would, in David's words, with numbers only where they have a reason; not a list of odds. All texts and rules are in `docs/doorman-texts.md`; keep it up to date.

**Trying a doorman:** `tools/doormen-demo.html` (through a server) runs the real `index.html` in a frame and starts at any doorman, depth and gear, without touching the saved statistics. It puts its start state in after `src/coin.js`, so that script tag has to stay in `index.html`.

### UI Structure

- Style "Crypt Tarot" (`docs/ui-styles/7-crypt-tarot.html`), the CSS for computers and tablets is `src/style.css`: a fixed 1280 x 720 stage, scaled to the window. Phones get their own layout, see below.
- One permanent `Stage` (picture, HP and mana orbs, depth, coins, lever). Each phase only returns a scene object (`campScene`, `fightScene`, ...), so the picture can move between the wide layout and the card. Don't mount a separate screen per phase; that would break the transition. The scene fields are listed at the top of `Stage.jsx`.
- The camp is alone in `CampScreen.jsx`. Explore / Rest / Open the door sit at the bottom of the lever column and only select; the action's name is repeated right under the lever, and pulling the lever does the selected one (Explore by default, and again after leaving the camp). Spells work on click, the backpack is a button in the picture's bottom left corner.
- Every decision between equal options goes through `makeChoice` (`Stage.jsx`): camp, chest, found items, fountain, witnesses, and a doorman's offer. The player picks an option (on its card or below the lever; both only set the lever), and pulling the lever does it. In a fight the pick stays from round to round (except an offer with `once`, the Thing's, which goes back to Attack), and clicking the doorman's card again goes back to Attack. The lever starts on something the player can't regret: Take it and go, Decline, Keep the pact, Attack, and for a find that is worse than what is worn, Leave (any other find starts on taking it, the fountain on Drink).
- The lever is dragged past the middle, never clicked. Keyboard Enter and `element.click()` also pull it (useful in tests). The action follows 120 ms after the lever hits the bottom, so that its sound stands alone. Where there is nothing to decide it is simply the next step.
- Colours: gold filter = doormen and items, purple = cursed luck, no filter = camp, exploring, feral threats, and a find that is worse than what is worn. Gold text is always clickable (except the title in the intro, the two big numbers on the death screen, achievements that are won, and the fight log, where the underline marks what can be clicked).
- **Fight log shades:** every line gets one shade of gold for what it means to the player: dealt, taken, missed, outcome, lore (`LOG_TONES` in `Stage.jsx`, colours in `style.css`). A new `logEntry` type has to be added there, or it silently looks like lore. Older rounds are dimmed; keep the darkest shade at 4.5:1 contrast there too. Red and blue only for HP and mana (blood has the red of the HP orb).
- Every enemy, feral ones too, first fills the wide picture. Doormen wait for the lever, feral threats move on by themselves.
- Terms: `src/glossary.js` underlines its `words` in any text shown through `<Txt>`; `{id|word}` marks one by hand. New rules need a glossary entry. Wording rule: say what happens, when, and to whom.
- New pictures whose subject is off-centre need an entry in `FOCUS` (`PictureEffects.jsx`).
- **Item pictures** are square, 1024 x 1024, black and white (the game adds the gold or purple), without frame or text, named after the item without apostrophes. The large card cuts about 6% off the left and right, so keep the item clear of the sides. If a picture is too narrow, let its sides fade to black: background made up from copied texture leaves visible broken blocks. A weapon buff must not look like a weapon (the first Soul Crusher was a hammer and got replaced).
- `requestAnimationFrame` can pass a time slightly before `performance.now()` at the start of an animation; clamp progress to 0.
- **Intro** (`Intro.jsx`, storyboard in `docs/intro.md`): pictures, timing, story lines and voice all sit in `INTRO_SHOTS`. A line stores its start and end in `Voice.mp3`, so nothing has to be cut or encoded again. It opens with a coin to insert (`src/coin.js`) because browsers block all sound before the first click.
- **Moments** (`Moments.jsx`): `act(type, extra)` from `useGame` is the only way to change the game. The reducer decides a whole round at once; `framesOf` splits it into two beats for showing, so what is on screen can lag behind the real state for up to about a second. `CUES` gives each kind of log entry its sound and effect, so a new log type that should be heard needs a line there. The rules in `src/game/` know nothing about any of this.
- A pause before a result (hidden compartment, fountain, falling asleep) goes through `suspense` in `App.jsx`; the action is sent only when it ends. The lever or a click on the picture skips it. With reduced motion there is no pause, shake or splatter, only sound.
- **Next to the lever:** Options (icons only: SFX, music, mute, full screen; a volume's scale opens on hover or click) and Menu (stats, highscore, achievements, replay intro, basic info), both in `SystemButtons.jsx`. The intro has the full screen button next to the gear instead. `countStep` in `stats.js` sees every change of the game and does the counting; only lever pulls (`lever.js`) and meters walked (`useMiniMap`, one tile is a meter) are counted where they happen. While the intro plays again, the game stays mounted but hidden (`Game` in `App.jsx`) and its music is held; both then have the same button ids, so tests must look inside `#intro`.
- **Achievements** are one entry each in `src/achievements.js`; the page and the notice need nothing else. `won` is asked after every change of the game. The notice waits for the last frame of a round, so it never gives the result away. What a goal needs to remember within a run is in `_feats`. Nothing about witnesses is shown before the player has met one, and the number of feral threats stays a "?" until all are met (both also in the stats). Before adding a goal, check with the bots of `tools/simulate.js` that it can be reached; depth 33 is won in about 1 of 4000 runs, on purpose.
- **An item that breaks** is shown by `BreakLayer`: any `CUES` line with `breaks: true` whose log text contains the item's name.
- `{worn_slot|name}` (`wornTerm(item)`) makes the item in that slot clickable, with its numbers right now.
- `.frame` cuts its corners out with `clip-path`, so anything that sticks out of a frame disappears. The lever column switches it off because of its windows. Its two lines and the 60% black between them are one SVG, `--rim` in `style.css` (`--rim-curse`, `--rim-low`, `--rim-on` are the other colours).
- **Samsung's browser** (and the game installed from it) can force its own dark mode onto the page: the bands of the frames turn gray, gold and the orbs get darker. Chrome on the same phone is fine. `color-scheme: dark` (`index.html`, `style.css`) asks it to leave the page alone; whether every version listens is not proven, so check there on a real phone. Chrome's own forced dark mode does not show the fault.
- Animations in the game itself stay subtle and oldschool. The intro is the only place that may be intense, but keep its flashes below .35 and at least half a second apart.
- Text at 17px or more; only the fight log and the doorman's card are 16px, on purpose. In a fight and on the item card the right column has to end above the mana orb (y 580; longest item case: a cursed dark magic find while wearing another cursed dark magic item). In a fight, check a longer card together with status effects on both sides, because each adds up to two lines. Damage shown on screen comes from `getAttackDamage` / `getEnemyDamage` in `combat.js`, the same functions the fight uses.

### Phones

- `src/phone.js` decides (`screenFit`): a touch screen or a low window on which the normal stage would shrink below 70% is a phone, and `<html>` gets the class `phone` (plus `narrow` below 740 units). The phone stage is 360 units high and 620 to 1040 wide, so it fills the screen from 16:9 up. `src/phone.css` holds the whole layout and only rules under these classes, so nothing in it can change the computer version.
- **Every UI change needs a look at both layouts.** Good sizes: 667 x 331 (small iPhone with the browser's bars, the hardest), 844 x 340, 960 x 355 and 640 x 360, with touch switched on. On a phone: text at least 13 px, buttons at least 40 px high, nothing important under the notch (the body has the safe area as padding).
- Components are shared. Wrappers that only the phone needs (`.foot`, `.mid`, `.page-body`) are `display: contents` on a computer. Use `screenFit.phone` in a component only where the content itself differs, and `.only-phone` / `.not-phone` for small bits. A box that scrolls calls `markMore`, which fades its last line while there is more.
- HP and mana sit in the two bottom corners, as on a computer, with the text and choices between them. Only in a fight and on the item card, where they lie on the picture, do they stand next to each other.
- No text box over a face: names of enemies and the pact of a witness go to the foot of the picture (`cap`), not into the plate.
- Texts must not say "above" or "below": things stand elsewhere on a phone.
- In a fight, one box in the middle (`PhoneSpace`) shows the offer before the first round and while the offer is picked, otherwise the log. A tap on the log opens it large.
- The lever: a swipe down anywhere in its column pulls it, a tap never does.
- Held upright, the game shows "Turn your phone" and keeps the run. While that shows or the page is in the background, `isAway()` is true and the intro, music and sounds wait. Anything new that runs by itself has to respect it.
- iPhones ignore `audio.volume`, so there the music's volume goes through Web Audio (`_mix` in `Music.jsx`). They also have no full screen for pages; there the way is the home screen (`manifest.webmanifest`, icons in `src/icon/`, drawn by `coin.js`). Other phones go full screen and lock sideways with the first touch, unless the player switched it off.
- Phones load their own pictures: `tools/build.js` also makes `dist/phone/` (same size in pixels, WebP quality 60, about 21 MB instead of 146). `pic(file)` in `loading.js` picks the right one, so **every picture shown by a component must go through `pic()`**, or phones load the large one. Music loads only when it is played.
- Test with real touches (`Input.dispatchTouchEvent` in Chrome) and once in WebKit (Playwright), which is close to Safari but is not an iPhone.

### Balance Constraint: Boss Survivability

**Rule:** Up to depth 5, a player with no equipment (5 base damage, full HP) must be able to beat every boss. The simulator's fight checks only attack, so they show about 40% for the Thing at depth 5; with a look every two or three rounds it is 100%, which is the point of that fight. From depth 6 on, gear is expected: the question for the player should be "am I strong enough to pass, or should I explore once more?"

**Target falloff** for a sensible player: 50% of runs reach depth 10, 25% reach 15, 10% reach 20, 5% reach 25, 1% reach 35. Since the durability cut the game sits below that on purpose (41 / 19 / 8 / 2 / 0%, David's decision on 30 December 2026; 37 / 17 / 7 / 2 / 0% since the changes to the Imp, the Repossessor and poison), so compare new changes with those numbers and do not tune back up. There should be no sudden wall and no point after which the player is safe.

Both are checked by `node tools/simulate.js --checks`. Tolerance: 5 points up to depth 15, 3 points after that. High-HP enemies (Moose, Goat) are the first to break when HP scaling goes up.

### Suggested Build Order

1. **Phase 1:** Layout + stat bars + action buttons + basic combat loop + one enemy + death screen
2. **Phase 2:** All 5 regular enemies + Explore (combat/loot) + item system + chest mechanic + Rest
3. **Phase 3:** Door action + boss variants with overlays + fountain + mana spells (Cast Spell, Invisibility)
4. **Phase 4:** SVG portraits + combat log flavor text + visual polish
