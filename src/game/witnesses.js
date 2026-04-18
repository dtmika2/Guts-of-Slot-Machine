// Depends on: nothing

var WITNESSES = [
  {
    id: 'ironGiant',
    name: 'The Iron Giant',
    image: 'Assets/Witnesses/The Iron Gian.png',
    offer: 'Will grant you +2 damage if any weapon is carried — even one found later. But all enemies will have a 20% chance to apply Fear on their attacks.',
    upside: 'Your weapon strikes harder — +2 damage as long as you carry one.',
    downside: 'Every enemy\'s blows carry a haunting edge, with a 20% chance to inflict Fear.',
  },
  {
    id: 'slimyLawyer',
    name: 'Slimy Perverted Lawyer',
    image: 'Assets/Witnesses/Slimy Perverted Lawyer.png',
    offer: 'Will provide you with a disarm kit, making the odds of a chest\'s hidden compartment 10% more likely to pay off. All exploration creatures will have +1 base health.',
    upside: 'Hidden compartments in chests are 10% more likely to pay off.',
    downside: 'Creatures in the dungeon are hardier — each one carries 1 extra HP.',
  },
  {
    id: 'knowableLich',
    name: 'The Knowlagable Lich',
    image: 'Assets/Witnesses/The Knowlagable Lich.png',
    offer: 'Will teach you to move in silence — resting grows your ambush chance by 8% per rest instead of 10%. The fountain, however, will drain one extra mana if it turns on you.',
    upside: 'You learn to rest quieter — ambush risk grows by only 8% per rest instead of 10%.',
    downside: 'The fountain punishes you harder when it sours, draining 6 mana instead of 5.',
  },
  {
    id: 'terribleBodybuilder',
    name: 'The Terrible Body-builder',
    image: 'Assets/Witnesses/The Terrible Body-builder.png',
    offer: 'Walking away from the fountain without drinking grants +2 armor — discipline builds muscle. Drinking from the fountain, however, raises your next rest\'s ambush rate by 10%.',
    upside: 'Resisting the fountain\'s temptation builds you up — gain +2 armor each time you walk away.',
    downside: 'Drinking from it leaves you careless; your next rest\'s ambush chance rises by 10%.',
  },
  {
    id: 'bigHeadedBoy',
    name: 'Big Headed Boy No One Likes',
    image: 'Assets/Witnesses/Big Headed boy no one likes.png',
    offer: 'The invisibility spell will cost only 1 mana. In exchange, the normal spell will only multiply your damage by 120% instead of 150%.',
    upside: 'Vanishing costs almost nothing — Invisibility is reduced to 1 mana.',
    downside: 'Your attack spell loses some bite in return, hitting for 1.2× damage instead of 1.5×.',
  },
];

function pickWitness() {
  return WITNESSES[Math.floor(Math.random() * WITNESSES.length)];
}
