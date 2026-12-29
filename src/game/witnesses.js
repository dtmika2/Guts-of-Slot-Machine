// Depends on: nothing
// good / bad: what the pact does for and against the player. {term|shown} is explained in src/glossary.js.

var WITNESSES = [
  {
    id: 'ironGiant',
    name: 'The Iron Giant',
    image: 'Assets/Witnesses/The Iron Gian.png',
    good: '+2 {damage|damage} with every attack while you carry a weapon, even one you find later.',
    bad: 'Every enemy hit that costs you HP has a 20% chance to {fear|frighten} you.',
  },
  {
    id: 'slimyLawyer',
    name: 'Slimy Perverted Lawyer',
    image: 'Assets/Witnesses/Slimy Perverted Lawyer.png',
    good: '+10% chance to open the {compartment|hidden compartment} of a chest safely.',
    bad: 'Every {feral|feral threat} has 1 more HP.',
  },
  {
    id: 'knowableLich',
    name: 'The Knowlagable Lich',
    image: 'Assets/Witnesses/The Knowlagable Lich.png',
    good: 'Your {ambush|ambush} risk grows by 8% per rest instead of 10%.',
    bad: 'When a {fountain|fountain} turns on you, it takes 6 mana instead of 5.',
  },
  {
    id: 'terribleBodybuilder',
    name: 'The Terrible Body-builder',
    image: 'Assets/Witnesses/The Terrible Body-builder.png',
    good: '+2 shield every time you walk away from a {fountain|fountain} without drinking.',
    bad: 'After drinking from a fountain, your next rest has +10% {ambush|ambush} risk.',
  },
  {
    id: 'bigHeadedBoy',
    name: 'Big Headed Boy No One Likes',
    image: 'Assets/Witnesses/Big Headed boy no one likes.png',
    good: '{invisibility|Invisibility} costs 1 mana instead of 3.',
    bad: 'Your {spell|spell} makes an attack deal 120% damage instead of 150%.',
  },
];

function pickWitness() {
  return WITNESSES[Math.floor(Math.random() * WITNESSES.length)];
}
