# TODO: look, sound and clarity

Written 29 December 2026. The rules backlog is in `Where to pickup from on the next session.txt`.
Lines marked *(note)* are additions from looking at the current code. David's original text is at the bottom.

**Status:** all four parts are built. Every sound can be heard one by one in `docs/sounds.html`.

**Suggested order:** 1 → 2 → 3 → 4. The chosen UI style decides how tooltips, the mini-map frame and hit effects look.

---

## 1. New UI for the whole game

**Problem:** many texts are dark gray on gray, everything is very small, and it feels like a merch shop website instead of a video game.

- [x] Design **4 different UI styles**, each shown on the same **2 screens**: combat and loot (see `docs/ui-styles/index.html`)
- [x] **David picks one**: style 7, "Crypt Tarot"
- [x] Apply the chosen style to every screen: camp, exploring, door, combat, chest, loot, backpack, fountain, witness, death
- [x] Make all text readable: bigger, with enough contrast against its background
- [x] Lever that is dragged down, not clicked
- [x] Tweak the camp screen: Explore, Rest and Open the door below the lever, the two spells in the bar, the backpack in the corner of the picture
- [x] Choices between two equal options work the same everywhere: pick one, then pull the lever (chest, found items, fountain, witnesses, doormen)
- [x] A doorman's card is a toggle: click it again to go back to Attack
- [x] Real pictures for the Toll Collector and the Repossessor
- [x] Real pictures for all 16 weapon buffs, so every item has its own (the pouch now only marks the empty slot)

*(note, before the new UI)* Most text in the code is now 9–12 px, and grays as dark as `#333` and `#444` are used on near-black.
*(note)* Suggested floor: 14 px for anything the player needs to read, and a contrast of at least 4.5 : 1. The new UI uses at least 17 px.

## 2. Explanations overhaul

### Tooltips, Baldur's Gate 3 style
- [x] Write a glossary with every term in the game
- [x] Underline every word that has a tooltip
- [x] Clicking it opens a window with what the term means and its **related terms**
- [x] Related terms are clickable too, so the player can go from one to the next
- [x] Works everywhere: buttons, items, doorman options, combat log, witnesses

*(note)* Terms to start with: HP, max HP, mana, shield, broken shield, durability, dexterity, tier, cursed luck, spell, invisibility, concentration, rest, ambush, explore, chest, hidden compartment, trap, fountain, witness, doorman, feral threat, depth, poison, dark magic, fear, masochism, double attack, dodge, coins.

### Clearer wording
Rule: a player who has never seen the game must know **what happens, when, and to whom**.

| Where | Now | Problem | Suggestion |
|---|---|---|---|
| Talisman | 1 mana per 20 dmg dealt | Gained or paid? | 1 mana gained per 20 damage dealt |
| Dark magic item | enemy skips 5% of turns on hit | When, and for how long? | Your first damaging hit curses the enemy: 5% chance to lose each of its turns until the fight ends |
| Light source | +5% loot chance | Chest, compartment or exploring? | When exploring: +5% chance to find a chest instead of an enemy |
| Poison item | enemy bleeds 1 HP/rnd on hit | Says "bleeds", but the effect is called Poison | Your first damaging hit poisons the enemy: it loses 1 HP every round until the fight ends |
| Fear item | enemy deals -25% dmg on hit | Whose hit, and for how long? | Your first damaging hit frightens the enemy: it deals 25% less damage until the fight ends |
| Gloves | 10% double attack | Two attacks or double damage? | 10% chance that your attack deals double damage |
| Shoes | 10% dodge | | 10% chance to avoid an enemy attack completely |
| Shield | +5 shield HP | Looks like it refills | Absorbs 5 damage in total. Does not refill |
| Broken shield | Broken: 1 HP per fight | It is shield, not HP | Broken: absorbs only 1 damage per fight |
| Fountain | +20% max HP | Looks like max HP goes up | Heals 20% of your max HP |
| Cursed item | +1% to all odds against you | Which odds? | Every chance roll in the game is 1% worse for you, for each cursed item you wear |

- [x] Fix the wordings above
- [x] Go through **all** other texts with the same rule (buttons, doormen, witnesses, status effects, backpack)
- [x] Use the same word for the same thing everywhere (for example "damage", never "dmg")

## 3. Mini-map with more love

- [x] Animate the walk tile by tile **while the corridor image fades**
- [x] Add lighting and shadows
- [x] More inspired tiles: floors, walls, doors, rooms
- [x] Reflect the current depth: a new look every 5 depths

*(note, before the update)* The map now jumps to the end of each corridor and uses flat coloured squares. It is only decoration and must stay that way.
*(note)* Idea: a worn light source (Matches to Lighting Orb) could make the light circle bigger. Done.

## 4. Sound and small visual effects

### Synthetic sound effects
Every action gets a sound.

- [x] Actions: explore, open door, cast spell, invisibility, rest, open backpack, equip, discard
- [x] Walking along the corridor
- [x] Enemy reveal
- [x] Meeting a hidden NPC (witness)
- [x] Attacking
- [x] Getting damaged
- [x] Drinking from the fountain
- [x] *(note)* Also: dodge, shield block, item or shield breaking, chest opening, trap, cursed item found, coins, new depth, death, each doorman's option

*(note)* The sounds can be generated in the browser, so no audio files are needed.
*(note)* They have to work next to the existing music, with their own volume and mute.

### Small visual effects
- [x] Blood splatter on attack
- [x] *(note)* Also: a light shake when hit, sparks on a shield block, pieces when an item breaks, a glow for spells and mana, drops at the fountain
- [x] Keep them short and subtle
- [x] *(note)* Respect the system setting for reduced motion

### Animations
- [x] Transition from the door to the doorman
- [x] Opening the hidden compartment: a moment of anticipation before the result shows
- [x] Drinking from the fountain

*(note, before the update)* Now the open door switches to the doorman after 2 seconds, and the compartment and the fountain show their result right away. Only a second item spins before it appears.

---

## 5. Second round, 29 December 2026

- [x] New shield icon above the HP orb
- [x] Clearer descriptions of what the doormen offer
- [x] The item in "You have" can be clicked to see its stats
- [x] The lever has its own sound: clicks, a heavy clunk, and the spring
- [x] Resting dips to black
- [x] Toll Collector: every payment is a random 10-40% of max mana, so the third one can be too much
- [x] Durability 35% lower, and a card that breaks when an item breaks in a fight
- [x] No black corners on the cards
- [x] In the chest, an item worse than yours is black and white
- [x] What an enemy can inflict on you stays on the right for the whole fight
- [x] Options and Menu next to the lever
- [x] Options are icons only, and a volume's scale opens on hover or click
- [x] Achievements in the menu: 18 of them, gray until won, then gold
- [x] The spell is called Smite, because Invisibility is a spell too
- [x] More stats: spells that helped or were wasted, meters walked, different feral threats met
- [x] Every doorman's twist is explained before the fight, with what speaks for and against it; looking at the Thing has its price again, as in the design document
- [x] The doormen's cards explain their mechanic like a person would. New rules for the Bureaucrat (his mood shifts, and you can attack between papers), the Imp (3 flips for you, 2 for him, in any order), the Toll Collector (hidden price, except for the last payment, and his hits no longer take mana) and the Repossessor (you, or two of your items at once)
- [x] A refresh goes on with the current run, and stats, highscore and achievements can be saved as a file (Menu, Keep a copy)
- [x] The game can go online: smaller pictures without any loss, the intro loads on the coin screen, everything else during the intro
- [x] The whole game can be played on a phone held sideways: own layout, swipe for the lever, full screen, home screen, smaller pictures
- [ ] Try it on real phones, an iPhone and an Android one (so far only tested in browsers that act like phones)
- [x] The coins of a chest lie next to the item and fly to the counter
- [x] The Goat's masochism also works at the first depths (it was rounded away)
- [x] Zoom out on the mini-map to see everything you have revealed
- [x] Chest coins arrive when you leave the chest, and the trap destroys at least half of them
- [x] *(decided 30 December 2026)* The game stays this hard. A sensible player now reaches depth 10 in 41% of runs instead of 47%, almost only because of the lower durability

---

## Questions for David

1. **Mini-map and depth:** show the depth number on the map, change its look the deeper you go, or both? Decided: only the changing look, no number, because the depth counter is right next to it.
2. **Tooltips:** click only, or also a short preview on hover? Decided: click only.

---

## Original text

> give a bit more love to the minimap - animate walking on the tiles during the image fade, give it some lighting and shadows, make the tiles a bit more inspired... Reflect the current depth.
>
> Better explanations overhaul - make a tooltip for every term in the game - all words with tooltips are underlined and you can click them to reveal a window explaining what the term means and related terms - like baldurs gate 3 style. But also be more clear about certain formulations - like "1 mana per 20 dmg dealt" should be more "1 mana gained per 20 dmg dealt". "enemy skips 5% of turns on hit" also sounds ambigous. "+5% loot chance" - when? On opening chest? On opening hidden compartment? On exploring instead of finding enemy? This must be more clear for a player who never played the game.
>
> better and more inspired UI for the whole game - currently, a lot of texts are dark, gray agains gray background, everything is very small and the UI feels like used from merch shop weabsite, reather than a videogame - offer me 4 different UI styles on two screens - for example combat sceen and loot screen and than we will decide which one to choose.
>
> SFX - give all actions synthetic SFX, also give SFX to moment like - enemy reveal, dirnking fountain, attacking, getting damaged, walking across the hallway, meeting a hidden npc etc. In this pass, also introduce a slight, small VFX, like blood splatter on attack etc.
>
> animation on door to boss transition, anticipation animation on opening the hidden compartment, fountain drinking.




slightly smaller texts in the fight description window - done (the log on the left)
short into animation on first game open - about 20 sec as a slide show - done (docs/intro.md)
On animation pass, also reflect the coins gained from killing an enemy and from opening a chest - also make a small image reflecting a size of coin pile on deciding wether to open the chest - done (the pile shows only the coins from this chest)
on animation pass, also make it clear who attacks first if this is set in the code - done (you do, except in an ambush)
animations must stay on the subtle side, the game still must feel oldschool, not overwhelemed by many rich animations