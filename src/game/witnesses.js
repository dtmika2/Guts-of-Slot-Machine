// Depends on: nothing

var WITNESSES = [
  {
    id: 'ironGiant',
    name: 'The Iron Giant',
    image: 'Assets/Witnesses/The Iron Gian.png',
    offer: 'Will grant you +2 damage if any weapon is carried — even one found later. But all enemies will have a 20% chance to apply Fear on their attacks.',
    upside: '+2 damage (requires weapon equipped)',
    downside: 'All enemies: 20% Fear on hit',
  },
  {
    id: 'slimyLawyer',
    name: 'Slimy Perverted Lawyer',
    image: 'Assets/Witnesses/Slimy Perverted Lawyer.png',
    offer: 'Will provide you with a disarm kit, making the odds of a chest\'s hidden compartment 10% more likely to pay off. All exploration creatures will have +1 base health.',
    upside: '+10% compartment success chance',
    downside: 'Exploration enemies +1 HP',
  },
  {
    id: 'knowableLich',
    name: 'The Knowlagable Lich',
    image: 'Assets/Witnesses/The Knowlagable Lich.png',
    offer: 'Will teach you to move in silence — resting grows your ambush chance by 8% per rest instead of 10%. The fountain, however, will drain one extra mana if it turns on you.',
    upside: 'Ambush growth 8%/rest (was 10%)',
    downside: 'Fountain drains 6 mana instead of 5 on bad outcome',
  },
  {
    id: 'terribleBodybuilder',
    name: 'The Terrible Body-builder',
    image: 'Assets/Witnesses/The Terrible Body-builder.png',
    offer: 'Walking away from the fountain without drinking grants +2 armor — discipline builds muscle. Drinking from the fountain, however, raises your next rest\'s ambush rate by 10%.',
    upside: '+2 armor when skipping the fountain',
    downside: 'Drinking fountain: next rest +10% ambush chance',
  },
  {
    id: 'bigHeadedBoy',
    name: 'Big Headed Boy No One Likes',
    image: 'Assets/Witnesses/Big Headed boy no one likes.png',
    offer: 'The invisibility spell will cost only 1 mana. In exchange, the normal spell will only multiply your damage by 120% instead of 150%.',
    upside: 'Invisibility costs 1 mana',
    downside: 'Cast Spell: 1.2× damage instead of 1.5×',
  },
];

function pickWitness() {
  return WITNESSES[Math.floor(Math.random() * WITNESSES.length)];
}
