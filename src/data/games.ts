export type GameGenre = 'RPG' | 'Action' | 'Strategy' | 'Puzzle' | 'Narrative';

export interface GameEntry {
  id: string;
  title: string;
  developer: string;
  year: number;
  genre: GameGenre;
  platforms: string;
  medianHours: string;
  criticConsensus: string;
  playerConsensus: string;
  plateImage?: string;
  plateCaption?: string;
  featuredTier?: 'lead' | 'secondary';
  deck: string;
  whatWorks: string[];
  commonCaveats: string[];
  sampleQuestion: string;
}

export const GAME_ARCHIVE: GameEntry[] = [
  {
    id: 'outer-wilds',
    title: 'Outer Wilds',
    developer: 'Mobius Digital',
    year: 2019,
    genre: 'Puzzle',
    platforms: 'PC, PS5, Xbox, Switch',
    medianHours: '17 hrs',
    criticConsensus: 'Universal acclaim',
    playerConsensus: '95% positive',
    plateImage: '/src/assets/images/plate_outer_wilds_1797535148751.jpg',
    plateCaption: 'Plate 01. Timber Hearth campfire study, archived for the Fieldnotes index.',
    featuredTier: 'lead',
    deck: 'A compact solar system built on curiosity rather than quest markers, where every answer opens a sharper question.',
    whatWorks: [
      'Knowledge-driven progression means you can reach the ending at any point once you understand how the solar system works.',
      'Hand-built planets behave like clockwork puzzles that shift over each 22-minute loop.',
      'Zero filler combat or inventory clutter keeps attention on observation and ship log threads.'
    ],
    commonCaveats: [
      'Manual zero-gravity flight takes an hour to feel natural; autopilot helps, though crashing into the sun happens early on.',
      'Reading ship logs and translating ruins carries the entire story, which feels slow if you prefer direct cutscenes.',
      'Switch performance holds up well overall, with softer lighting and occasional frame drops in dense areas.'
    ],
    sampleQuestion: 'Is Outer Wilds frustrating if I struggle with zero-gravity flying controls?'
  },
  {
    id: 'blue-prince',
    title: 'Blue Prince',
    developer: 'Dogubomb',
    year: 2025,
    genre: 'Puzzle',
    platforms: 'PC, PS5, Xbox',
    medianHours: '24 hrs',
    criticConsensus: 'Universal acclaim',
    playerConsensus: '88% positive',
    plateImage: '/src/assets/images/plate_blue_prince_1797535150139.jpg',
    plateCaption: 'Plate 02. Mt. Holly drafting elevation, ink line study.',
    featuredTier: 'secondary',
    deck: 'Drafting a shifting manor room by room turns architectural floorplans into a layered deduction notebook.',
    whatWorks: [
      'Every doorway presents three room blueprints, blending daily spatial strategy with long-running mystery notes.',
      'Meta-puzzles span dozens of runs, rewarding players who keep physical or digital notes on paintings, dates, and memos.',
      'Quiet pacing lets you inspect details without timers or enemy pressure.'
    ],
    commonCaveats: [
      'Card-draft randomness can stall a specific late-game clue for several runs even when you already solved the riddle.',
      'Post-credits layers demand heavy backtracking and meticulous record keeping.',
      'Runs end immediately when you run out of steps, which divides players who want free exploration.'
    ],
    sampleQuestion: 'How much does RNG affect reaching the deeper secrets in Blue Prince?'
  },
  {
    id: 'disco-elysium',
    title: 'Disco Elysium: The Final Cut',
    developer: 'ZA/UM',
    year: 2021,
    genre: 'RPG',
    platforms: 'PC, PS5, Xbox, Switch, Mac',
    medianHours: '32 hrs',
    criticConsensus: 'Universal acclaim',
    playerConsensus: '93% positive',
    plateImage: '/src/assets/images/plate_disco_elysium_1797535150290.jpg',
    plateCaption: 'Plate 03. Martinaise harbor dusk study, dry pastel on warm paper.',
    featuredTier: 'secondary',
    deck: 'A detective story driven by internal arguments inside your own head, where failed dice rolls often write better scenes than successes.',
    whatWorks: [
      'Twenty-four personality skills interrupt conversations with distinct voices, biases, and bad advice.',
      'The Final Cut adds full voice acting across virtually every line without losing literary pace.',
      'Failure rarely blocks progress; embarrassing outcomes open side paths and memorable detours.'
    ],
    commonCaveats: [
      'Reads like a dense novel with very little action; dialogue makes up almost the entire game.',
      'Console controller navigation through small interactable prompts feels slower than mouse and keyboard.',
      'Save scumming removes half the comic friction that the skill system was built around.'
    ],
    sampleQuestion: 'Does Disco Elysium feel slow if I usually prefer combat-heavy RPGs?'
  },
  {
    id: 'hollow-knight',
    title: 'Hollow Knight',
    developer: 'Team Cherry',
    year: 2017,
    genre: 'Action',
    platforms: 'PC, Switch, PS4, Xbox',
    medianHours: '38 hrs',
    criticConsensus: 'Critical favorite',
    playerConsensus: '97% positive',
    plateImage: '/src/assets/images/plate_hollow_knight_1797535151194.jpg',
    plateCaption: 'Plate 04. Forgotten Crossroads archway study, botanical etching.',
    featuredTier: 'secondary',
    deck: 'An interconnected underground kingdom that withholds your map until you earn it, rewarding careful spatial memory.',
    whatWorks: [
      'Tight two-button combat and movement scale cleanly from early platforming to demanding optional bosses.',
      'Non-linear routes open dramatically once you find core movement abilities in the first four hours.',
      'Hand-drawn rooms and quiet ambient sound give each region an unmistakable mood.'
    ],
    commonCaveats: [
      'The opening two hours feel aimless until you locate the mapmaker and buy the compass charm.',
      'Late-game boss runbacks and corpse recovery require patience if you dislike punishment loops.',
      'Optional endgame pantheons spike far past the difficulty of the main ending.'
    ],
    sampleQuestion: 'How punishing are the boss runbacks in Hollow Knight for someone new to metroidvanias?'
  },
  {
    id: 'balatro',
    title: 'Balatro',
    developer: 'LocalThunk',
    year: 2024,
    genre: 'Strategy',
    platforms: 'PC, Switch, PS5, Xbox, iOS, Android',
    medianHours: '42 hrs',
    criticConsensus: 'Universal acclaim',
    playerConsensus: '98% positive',
    deck: 'Poker hands bent out of shape by 150 rule-breaking jokers, tuned for twenty-minute sessions that turn into three-hour runs.',
    whatWorks: [
      'Reads clearly at a glance even when multipliers climb into absurd exponent territory.',
      'Quick restart loops and crisp tactile card feedback make experimentation effortless.',
      'Runs smoothly on handhelds, phones, and older laptops without battery drain.'
    ],
    commonCaveats: [
      'Higher stake difficulties rely heavily on early shop luck and scaling multiplier jokers.',
      'No narrative campaign; progression is opening decks, vouchers, and higher stakes.',
      'Touch controls on small phone screens occasionally cause accidental discards if you swipe fast.'
    ],
    sampleQuestion: 'Is Balatro worth buying on mobile or Steam Deck compared to desktop?'
  },
  {
    id: 'hades-ii',
    title: 'Hades II',
    developer: 'Supergiant Games',
    year: 2025,
    genre: 'Action',
    platforms: 'PC, Mac, Switch 2',
    medianHours: '45 hrs',
    criticConsensus: 'Universal acclaim',
    playerConsensus: '95% positive',
    deck: 'Two full branching routes, measured spell-weaving combat, and a cast that reacts to dozens of small run milestones.',
    whatWorks: [
      'Omega charge moves and cast snares add deliberate spacing on top of brisk dodging.',
      'Surface and underworld paths double the biome variety compared to the first game.',
      'Arcana cards and weapon aspects give players fine control over run consistency.'
    ],
    commonCaveats: [
      'Resource gathering across multiple tools felt fiddly at launch, though post-launch patches streamlined it.',
      'Dialogue volume means minor character arcs can take dozens of runs to resolve.',
      'Players expecting pure button-mashing speed find Melinoe slightly more methodical than Zagreus.'
    ],
    sampleQuestion: 'How does Hades II combat feel compared to the original Hades?'
  },
  {
    id: 'citizen-sleeper',
    title: 'Citizen Sleeper',
    developer: 'Jump Over the Age',
    year: 2022,
    genre: 'Narrative',
    platforms: 'PC, Switch, PS5, Xbox',
    medianHours: '7 hrs',
    criticConsensus: 'Critical favorite',
    playerConsensus: '94% positive',
    deck: 'Tabletop dice management aboard a decaying orbital station, told through tight scenes about rent, work, and solidarity.',
    whatWorks: [
      'Daily dice rolls create genuine tension between paying for survival and helping neighbors.',
      'Respects a busy schedule: a complete, deeply human playthrough wraps in six to eight hours.',
      'Free post-launch episode chapters expand the outer ring without padding.'
    ],
    commonCaveats: [
      'Mid-to-late game economy becomes forgiving once you establish steady food and stabilizer sources.',
      'Zero voiced dialogue and static portraits keep presentation squarely in illustrated fiction territory.',
      'Several endings conclude abruptly right when a storyline peaks, though you can reload before the choice.'
    ],
    sampleQuestion: 'Is Citizen Sleeper mostly reading or does the dice strategy stay engaging?'
  },
  {
    id: 'return-of-the-obra-dinn',
    title: 'Return of the Obra Dinn',
    developer: 'Lucas Pope',
    year: 2018,
    genre: 'Puzzle',
    platforms: 'PC, Mac, Switch, PS4, Xbox',
    medianHours: '9 hrs',
    criticConsensus: 'Universal acclaim',
    playerConsensus: '96% positive',
    deck: 'An insurance ledger and sixty frozen moments of death onboard a ghost ship, solved strictly through observation and cross-reference.',
    whatWorks: [
      'Every crew member identity is solvable using uniforms, accents, bunk numbers, and background props.',
      'Validates fates in groups of three so lucky guesswork cannot carry you through.',
      'Monochrome 1-bit dithering keeps clues sharp without visual noise.'
    ],
    commonCaveats: [
      'Rewatching memories requires walking back to physical corpses on deck, which slows down late-game cleanup.',
      'A handful of crew identifications depend on subtle shoe or hammock details that are easy to miss.',
      'Zero replayability once the manifest is complete.'
    ],
    sampleQuestion: 'Are the late-game clues in Obra Dinn fair or do you end up guessing?'
  },
  {
    id: 'elden-ring',
    title: 'Elden Ring: Shadow of the Erdtree',
    developer: 'FromSoftware',
    year: 2024,
    genre: 'RPG',
    platforms: 'PC, PS5, Xbox',
    medianHours: '35 hrs',
    criticConsensus: 'Universal acclaim',
    playerConsensus: 'Mixed then mostly positive',
    deck: 'A dense vertical expansion whose Scadutree progression sparked fierce launch debate before balance patches settled the curve.',
    whatWorks: [
      'Stacked map verticality links hidden valleys, fortresses, and ruins more tightly than the base open world.',
      'New weapon classes like light greatswords and backhand blades refresh melee pacing.',
      'Exploration rewards curiosity directly through Scadutree Fragments scattered off the main road.'
    ],
    commonCaveats: [
      'Boss aggression leaves very short healing windows; skipping Scadutree Fragments makes early fights brutal.',
      'Post-launch patches tuned early fragment scaling and nerfed the final boss hitboxes after widespread pushback.',
      'Requires beating Mohg and Radahn in the base game before you can even enter the expansion.'
    ],
    sampleQuestion: 'Did patches fix the difficulty complaints in Elden Ring Shadow of the Erdtree?'
  },
  {
    id: 'signalis',
    title: 'Signalis',
    developer: 'rose-engine',
    year: 2022,
    genre: 'Action',
    platforms: 'PC, Switch, PS4, Xbox',
    medianHours: '10 hrs',
    criticConsensus: 'Critical favorite',
    playerConsensus: '97% positive',
    deck: 'Classic survival horror locked into fixed camera angles, six-slot inventory math, and a haunting radio-signal mystery.',
    whatWorks: [
      'Taut resource scarcity and interconnected facility puzzles echo late-90s survival horror with modern polish.',
      'Striking shifts between isometric corridors and first-person cutscenes amplify dread.',
      'Patch updates added customizable inventory size for players who dislike constant chest trips.'
    ],
    commonCaveats: [
      'Default six-slot inventory forces frequent backtracking past enemies unless you enable the expanded mode.',
      'Storytelling stays deliberately ambiguous, leaving major timeline pieces to interpretation.',
      'A false-ending transition tricks some players into closing the game hours before the actual finale.'
    ],
    sampleQuestion: 'How harsh is inventory management in Signalis after the updates?'
  }
];
