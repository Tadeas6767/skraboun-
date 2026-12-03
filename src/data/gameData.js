export function formatNumber(num) {
  if (num < 1000) return Math.floor(num).toLocaleString('cs-CZ');
  const suffixes = [
    '', ' tis.', ' mil.', ' mld.', ' bil.', ' bld.', ' tril.', ' kvadr.', ' kvint.'
  ];
  const tier = Math.floor(Math.log10(Math.abs(num)) / 3);
  if (tier <= 0) return Math.floor(num).toLocaleString('cs-CZ');
  const suffix = suffixes[tier] || `e${tier * 3}`;
  const scale = Math.pow(10, tier * 3);
  const scaled = num / scale;
  return scaled.toFixed(scaled < 10 ? 2 : 1).replace('.', ',') + suffix;
}

export const BUILDINGS = [
  {
    id: 'cursor',
    name: 'Kurzor (Prstík)',
    icon: '👆',
    baseCost: 15,
    cps: 0.2,
    desc: 'Obíhá kolem obličeje a automaticky škrábe.',
  },
  {
    id: 'scratcher',
    name: 'Dřevěné škrabátko',
    icon: '🪵',
    baseCost: 100,
    cps: 1.5,
    desc: 'Klasické drbátko, které se nezastaví.',
  },
  {
    id: 'grandma',
    name: 'Babička Škrabalka',
    icon: '👵',
    baseCost: 1100,
    cps: 10,
    desc: 'Milá babička s dlouhými nehty a nekonečnou trpělivostí.',
  },
  {
    id: 'cat',
    name: 'Kočičí drápky',
    icon: '🐱',
    baseCost: 12000,
    cps: 55,
    desc: 'Mňau! Škrábe s láskou i bez varování.',
  },
  {
    id: 'robot',
    name: 'Škrabací robot',
    icon: '🤖',
    baseCost: 130000,
    cps: 310,
    desc: 'Přesný mechanický škrabák s turbo pohonem.',
  },
  {
    id: 'salon',
    name: 'Škrabací salón',
    icon: '💆',
    baseCost: 1400000,
    cps: 1700,
    desc: 'Profesionální tým škrabačů na plný úvazek.',
  },
  {
    id: 'factory',
    name: 'Továrna na svědění',
    icon: '🏭',
    baseCost: 20000000,
    cps: 9500,
    desc: 'Průmyslová výroba svědivých podnětů.',
  },
  {
    id: 'portal',
    name: 'Dimenzionální svědění',
    icon: '🌀',
    baseCost: 330000000,
    cps: 52000,
    desc: 'Ruce z jiné dimenze škrábou nonstop.',
  },
  {
    id: 'quantum',
    name: 'Kvantový škrabák',
    icon: '⚛️',
    baseCost: 5100000000,
    cps: 300000,
    desc: 'Škrábe na všech místech obličeje zároveň.',
  },
];

// Purchasable & equippable cursor styles
export const CURSOR_SKINS = [
  {
    id: 'classic',
    name: 'Klasický prst',
    icon: '👆',
    cost: 0,
    clickMult: 1,
    color: '#fde047',
    desc: 'Obyčejný spolehlivý prst.',
  },
  {
    id: 'wood',
    name: 'Dřevěný nehet',
    icon: '🪵',
    cost: 250,
    clickMult: 1.5,
    color: '#d97706',
    desc: '+50 % síla kliknutí.',
  },
  {
    id: 'paw',
    name: 'Kočičí tlapka',
    icon: '🐾',
    cost: 2500,
    clickMult: 2.2,
    color: '#f472b6',
    desc: '+120 % síla kliknutí.',
  },
  {
    id: 'gold',
    name: 'Zlatý prst',
    icon: '✨',
    cost: 25000,
    clickMult: 4,
    color: '#facc15',
    desc: '4× síla kliknutí a luxusní lesk.',
  },
  {
    id: 'diamond',
    name: 'Diamantový dráp',
    icon: '💎',
    cost: 350000,
    clickMult: 8,
    color: '#38bdf8',
    desc: '8× síla kliknutí. Nezničitelný.',
  },
  {
    id: 'laser',
    name: 'Laserový škrabák',
    icon: '⚡',
    cost: 5000000,
    clickMult: 16,
    color: '#c084fc',
    desc: '16× síla kliknutí. Čistá energie.',
  },
];

export const UPGRADES = [
  // Click upgrades
  {
    id: 'click_1',
    name: 'Zesílené nehty',
    icon: '💅',
    cost: 100,
    type: 'click',
    mult: 2,
    desc: 'Klikání je 2× silnější.',
    reqTotal: 25,
  },
  {
    id: 'click_2',
    name: 'Dvojitý škrab',
    icon: '✌️',
    cost: 750,
    type: 'click',
    mult: 2,
    desc: 'Klikání je 2× silnější.',
    reqTotal: 250,
  },
  {
    id: 'click_3',
    name: 'Kofeinové prsty',
    icon: '☕',
    cost: 8000,
    type: 'click',
    mult: 2.5,
    desc: 'Klikání je 2,5× silnější.',
    reqTotal: 2500,
  },
  {
    id: 'click_4',
    name: 'Ultrazvukové škrábání',
    icon: '🔊',
    cost: 120000,
    type: 'click',
    mult: 3,
    desc: 'Klikání je 3× silnější.',
    reqTotal: 40000,
  },
  {
    id: 'click_5',
    name: 'Kosmický dráp',
    icon: '🌌',
    cost: 2500000,
    type: 'click',
    mult: 4,
    desc: 'Klikání je 4× silnější.',
    reqTotal: 800000,
  },

  // Cursor building upgrades
  {
    id: 'cursor_1',
    name: 'Mastný krém',
    icon: '🧴',
    cost: 200,
    type: 'building',
    target: 'cursor',
    mult: 2,
    desc: 'Kurzory jsou 2× efektivnější.',
    reqBuilding: { id: 'cursor', count: 1 },
  },
  {
    id: 'cursor_2',
    name: 'Rychlé prstíky',
    icon: '⚡',
    cost: 1500,
    type: 'building',
    target: 'cursor',
    mult: 2,
    desc: 'Kurzory jsou 2× efektivnější.',
    reqBuilding: { id: 'cursor', count: 10 },
  },
  {
    id: 'scratcher_1',
    name: 'Dubové dřevo',
    icon: '🪵',
    cost: 1200,
    type: 'building',
    target: 'scratcher',
    mult: 2,
    desc: 'Dřevěná škrabátka jsou 2× efektivnější.',
    reqBuilding: { id: 'scratcher', count: 5 },
  },
  {
    id: 'grandma_1',
    name: 'Pletací jehlice',
    icon: '🧶',
    cost: 11000,
    type: 'building',
    target: 'grandma',
    mult: 2,
    desc: 'Babičky Škrabalky jsou 2× efektivnější.',
    reqBuilding: { id: 'grandma', count: 5 },
  },
  {
    id: 'cat_1',
    name: 'Šanta kočičí',
    icon: '🌿',
    cost: 120000,
    type: 'building',
    target: 'cat',
    mult: 2,
    desc: 'Kočičí drápky jsou 2× efektivnější.',
    reqBuilding: { id: 'cat', count: 5 },
  },
  {
    id: 'robot_1',
    name: 'Přetaktované servo',
    icon: '⚙️',
    cost: 1300000,
    type: 'building',
    target: 'robot',
    mult: 2,
    desc: 'Škrabací roboti jsou 2× efektivnější.',
    reqBuilding: { id: 'robot', count: 5 },
  },
];

export const REBIRTH_UPGRADES = [
  {
    id: 'rebirth_starter',
    name: 'Startovní balíček',
    icon: '🎁',
    cost: 1,
    desc: 'Začneš každé znovuzrození s 500 škrábanci a 5 kurzory.',
  },
  {
    id: 'rebirth_frenzy',
    name: 'Rychlejší zlaté svědění',
    icon: '🌟',
    cost: 3,
    desc: 'Zlaté svědění se objevuje 2× častěji.',
  },
  {
    id: 'rebirth_fingers',
    name: 'Nebeské prsty',
    icon: '👼',
    cost: 5,
    desc: 'Trvalý 3× bonus k síle kliknutí.',
  },
  {
    id: 'rebirth_aura',
    name: 'Aura věčného svědění',
    icon: '🔥',
    cost: 12,
    desc: 'Všechny budovy produkují 2× více škrábanců.',
  },
];

export const ACHIEVEMENTS = [
  { id: 'ach_1', name: 'První škrábanec', desc: 'Škrábni kluka poprvé.', icon: '👆', check: (s) => s.totalClicks >= 1 },
  { id: 'ach_100', name: 'Svědí to!', desc: 'Nasbírej 100 škrábanců.', icon: '✨', check: (s) => s.totalScratches >= 100 },
  { id: 'ach_10k', name: 'Závislost na škrábání', desc: 'Nasbírej 10 000 škrábanců.', icon: '🔥', check: (s) => s.totalScratches >= 10000 },
  { id: 'ach_1m', name: 'Milionový škrab', desc: 'Nasbírej 1 000 000 škrábanců.', icon: '💎', check: (s) => s.totalScratches >= 1000000 },
  { id: 'ach_fast', name: 'Rychlé prsty', desc: 'Dosáhni rychlosti 8 kliků za sekundu.', icon: '⚡', check: (s) => s.maxCps >= 8 },
  { id: 'ach_cursors', name: 'Armáda prstů', desc: 'Vlastni 15 kurzorů.', icon: '🖐️', check: (s) => (s.buildings.cursor || 0) >= 15 },
  { id: 'ach_rebirth', name: 'Znovuzrozený', desc: 'Proveď první Rebirth.', icon: '🔄', check: (s) => s.rebirthCount >= 1 },
];
