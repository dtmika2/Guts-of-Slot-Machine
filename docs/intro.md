# Intro: storyboard and pictures

About 40 seconds, plays once per browser (`src/components/Intro.jsx`). Add `?intro` to the address to see it again.

## The story

An ancient deity made you gamble for your life on a slot machine. You played and played until you fell asleep, and woke up inside it.
The dungeon is the inside of that machine, a metaphor for hell. People outside cannot see it.
When you die decides how much the person at the machine wins.
He sends the coins to his niece. She thanks him, and never learns that you existed (the lines on the death screen).

## Slides

All pictures are in `Assets/Intro/`, in the order and timing of `INTRO_SHOTS`.

1. **The offer:** a giant bleeding hand offers a poker chip to a small person with a striped scarf.
2. **Playing:** five pictures of the person at the machine, cut faster and faster and closer to the light.
3. **Tired, then asleep** in front of the machine.
4. **The castle** from far away, then lit up as a casino.
5. **Exploring against playing:** the hero in the crypt, with the slot machine shining through. Uneven on purpose, faster and closer until it breaks, with soft flashes. The scarf shows that it is the same person.
6. **Dying**, twice, and the rolls stop on three skulls.
7. **The title**, then one line of text on its own.

The story lines at the bottom are the `lines` of `INTRO_SHOTS`, together with their place in `Voice.mp3` (one file for all lines).
The voice also reads the title, but that part is left out: the title gets a drum, made in code.
`Background.aac` lies under everything. It is very quiet by itself, `INTRO_MUSIC_LOUD` raises it.

Browsers block sound until the first click, so the intro starts with a coin that has to go into a slot (`src/coin.js`, drawn like the lever). Drag it, or just click.

The new pictures are reduced to 64 or 256 colours to load faster (11 MB instead of 33). The originals are not in the repository.
