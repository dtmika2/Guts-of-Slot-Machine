# Doormen: what the player reads, and what really happens

Current as of 30 December 2026, evening. Only the texts about the fight, no lore. Numbers in `[brackets]` are calculated by the game.
In the code, the texts are in `DOORMEN` (`src/components/FightScreens.jsx`) and the tooltips in `src/glossary.js`.

**The same for every doorman:** a normal attack takes 1 durability off everything worn except the shield, the special options never do.
Being let through gives the same reward as a kill. Each cursed item worn makes every chance 1% worse.

---

## 1. Dead Metalhead Skeleton: "Let him play"

**Card**
> If you listen to his solo, you get all your mana back.
>
> But with a chance of [20%] your eardrums bleed instead. If that happens, you panic and get frightened: you deal [30%] less damage in the fight that follows.

**Behind the scenes**
- Once, before the first round. Nobody attacks during it, and he is fought afterwards either way.
- 80%: mana goes to its maximum. 20%: Fear, which takes off 20 / 30 / 40 / 50% of the damage from depth 0 / 5 / 10 / 15.

---

## 2. Demonic Bureaucrat: "Sign a paper"

**Card, at the start**
> Maybe some paperwork instead of a fight? Sign 3 papers. Each changes his mood and makes him hit harder.
>
> After the third, the chance that he is satisfied and lets you walk past is [80%]. If not, your request is denied and you have to fight.

**Card, after a paper**
> He liked the last one. (or: He did not like the last one.) The chance that he will be satisfied is now [90%]. If not, your request is denied and you have to fight.
>
> Two more papers. The next one changes his mood again. (or: One more paper, and he decides.)

**Behind the scenes**
- Nobody attacks while signing. Each paper adds 30% of his first strength to his hits for the rest of the fight.
- The chance starts at 80%. After the first paper it is 90 or 70%, after the second 100, 80 or 60%. Up and down are equally likely.
- The third paper decides. If he refuses, there are no more papers.
- Attacks in between are allowed. Signed papers, his mood and his strength stay as they are, and the next paper can be signed later.

**Tooltip "Papers"**
> Every signature makes the Demon hit harder for the rest of the fight. The first two also change his mood: the chance that he lets you pass goes up or down by 10%. After the third he decides. You can attack in between and sign the rest later, but he keeps the strength he has.

---

## 3. Imp Casino Owner: "Flip the coin"

**Card**
> [50%]: you deal double, and he does not attack. [50%]: you hit as usual, and he hits for [14].
>
> Feeling lucky? Win 3 flips and you may pass, no matter what. But he needs only 2 to heal completely and hit harder.
>
> A tip? Normal attacks wear your gear down. Flips do not.

**Behind the scenes**
- The player attacks in both cases. He dodges 20% of attacks, but a won flip counts even then.
- 3 for the player, 2 for him, in any order. Normal attacks in between change nothing.
- 2 for him: full HP, 2 more damage for the rest of the fight, and his count starts over. The player's count stays.

**Tooltip "The bet"** (opened by "You" and "He")
> Every flip counts for you or for him, in any order. 3 for you, and the Imp lets you pass. Only 2 for him, and he heals completely, hits harder, and his count starts over. Yours stays. Once he has 1, every flip is a risk: it may be time to stop.

---

## 4. The Wailing Moose: "Go for a limb"

**Card**
> Instead of a normal fight, you can chip away at its limbs. Each one it loses makes its hits a quarter weaker, and when there are none left, the Moose can neither defend itself nor attack.
>
> You hit a limb [80%] of the time. But the Moose keeps its HP, and it hits back until the last one is gone.

**Behind the scenes**
- 4 limbs, 80% each. Each broken limb takes a quarter of its first strength off its hits: 100%, 75%, 50%, 25%, 0%.
- It attacks in the same round, already with the weaker hit. Only when the fourth limb breaks does it not attack, and then never again.
- Its HP stays the same, so it still has to be killed, and those attacks wear gear.
- Pays off in long fights: when killing it takes many attacks, and deep down.

**Tooltip "Limbs"**
> Each limb the Moose loses takes a quarter of its first strength off its hits. Once all four are gone, it cannot attack any more, and you can finish it in peace. It keeps its HP until then.

---

## 5. The Thing Behind The Wall: "Observe it"

**Card, while it is concealed**
> The Thing feeds on shadows. While concealed, its hits grow by [60%] every round.
>
> Observe it instead of attacking: it goes back to +0% and stays visible for [2] rounds. It still hits you, though.
>
> Observe it 3 times and you see its HP.

**Card, while it is visible**
> Now you can see it, so its hits do not grow. The shadows are back in [2] rounds.
>
> Observe it 3 times and you see its HP.

**Beside its picture:** Hits for [15] damage (+[120%])

**Behind the scenes**
- After each of its attacks its hits grow by 60% of their first strength. At depth 7: 7, 11, 15, 19...
- Observing: the player does not attack, it does, but already with its first strength. That stays for 2 more rounds.
- After observing, the lever goes back to Attack by itself.
- No limit. The third time shows its HP until the end of the fight. Its HP is up to 15% higher or lower each time.

**Tooltip "Observing it"**
> You give up your attack for that round, but it still hits you. Its strength goes back to the start at once and stays there for 2 rounds. After that it is concealed again and grows. After 3 times you also see its HP.

---

## 6. The Toll Collector: "Pay him"

**Card, first two payments**
> Nobody attacks this round. He lets you pass after [2] more.
>
> The price is a surprise: [1] to [4] mana. You only find out when it is gone. He names only the last one beforehand.
>
> If he wants more than you have, he keeps it all and it does not count. (only shown when that can happen)

**Card, last payment**
> Only one payment left, and this time he names his price: [3] mana.
>
> Pay it, and he lets you pass. Nobody attacks this round. (or: You have only [2]. Until you have enough, you have to fight.)

**Behind the scenes**
- 3 payments and the player may pass. Each costs 10 to 40% of max mana, rolled at the moment of paying. Three of them cost 7 or 8 on average with 10 mana.
- If one of the first two prices is higher than the mana left, he takes all of it and the payment does not count.
- The last price is rolled right after the second payment and shown from then on. It stays the same until it is paid. Without enough mana, the option is locked, so he can no longer take mana for nothing.
- Earlier payments still count if mana comes back during the fight.
- His attacks are normal hits. They no longer take mana, so fighting him keeps the mana for spells.

**Tooltip "The toll"**
> After 3 payments the barrier lifts. He does not attack while you pay. A payment costs from 10% to 40% of your max mana, and you see how much when it is gone. If you have less than he wants, he takes it all and it does not count. Only the last price is named before you pay, and it stays the same.

---

## 7. The Repossessor: "Hand it over"

**Card**
> He thinks everything belongs to him. What he cannot have, he would rather see broken.
>
> He wants your [Weak Hammer]. Give it to him, the fight ends, and he lets you pass.
>
> If you do not, he goes not only for your health, but also for your gear, two items at once.

**Beside his picture:** Half of his attacks cost two of your items [3] durability each

**Behind the scenes**
- Each of his attacks is either normal (50%) or goes for two different random items at once: 3 durability each, and no HP lost. With only one item left, he takes that one. Never the shield. A dodge avoids both.
- If only a shield is worn, he always goes for the player.
- He wants the item that is worth the most: the tier counts most, a worn-out item counts for less. If it breaks, he wants the next one.
- Handing it over always works, at any time in the fight.

**Tooltip "His claim"** (opened by "gear" and "items")
> He wants the most valuable thing you wear. Hand it over and he lets you pass. If you fight, about half of his attacks go for you. The other half go for two of your items at once, but never the shield: each loses 3 durability, and you lose no HP.
