/**
 * Product Data, Hero Hotspots, 7-Step Tear-Down Sequence, and Specs
 * Strict BIG TRUCK Pro 12 Specification (Zero TM symbols)
 */

export const WEBHOOK_URL = ''; // Set Formspree, Make/Zapier, or Google Apps Script URL here
export const GAME_EMBED_URL = 'https://holdensykora.github.io/big-truck-pro12/?embed=true';

/**
 * 6 interactive numbered hotspots calibrated to public/assets/hero.jpg (1:1 square render)
 * Coordinates are percentages (x = left %, y = top %) on the hero image container.
 */
export const HERO_HOTSPOTS = [
  {
    id: 1,
    key: 'hood',
    label: 'Snap-Off Hood',
    badge: 'No tools needed',
    color: '#F5B81C',
    x: 78,
    y: 45,
    summary: 'Lifts straight off with a satisfying click so little mechanics can reach the V8 engine first.',
  },
  {
    id: 2,
    key: 'v8-engine',
    label: 'Removable V8 Engine',
    badge: '2 captive screws',
    color: '#F26A1B',
    x: 61,
    y: 39,
    summary: 'Bright red V8 block sits right under the yellow hood with 2 captive green screws and a removable transmission behind it.',
  },
  {
    id: 3,
    key: 'captive-screws',
    label: 'Captive Green Screws',
    badge: '9 screws • Never lost',
    color: '#35A557',
    x: 89,
    y: 55,
    summary: 'Each chunky green screw pops up 13mm and stops on an internal collar—lift the part off and the screws come with it.',
  },
  {
    id: 4,
    key: 'lug-nuts',
    label: 'Orange 16mm Lug Nuts',
    badge: '4 wheels + 1 rear spare',
    color: '#F26A1B',
    x: 67,
    y: 66,
    summary: 'Chunky 16mm hex lug nuts match the orange lug wrench, with a 5th spare nut threaded onto the rear chassis stud.',
  },
  {
    id: 5,
    key: 'dump-bed',
    label: 'Working Dump Bed',
    badge: 'Tilts & removes',
    color: '#2468B0',
    x: 37,
    y: 35,
    summary: 'Deep Workshop Blue dump bed tilts to haul blocks or sand, and lifts completely off with 2 captive screws.',
  },
  {
    id: 6,
    key: 'front-plow',
    label: 'Heavy-Duty Front Plow',
    badge: '2 captive screws',
    color: '#33383D',
    x: 90,
    y: 71,
    summary: 'Wide charcoal snow & gravel plow bolts to the front frame with two captive green screws and pushes real loads.',
  },
];

/**
 * Exact 7-step real-world Pro 12 tear-down sequence
 */
export const TEARDOWN_STEPS = [
  {
    step: 1,
    part: 'Hood',
    tool: 'Hands Only',
    toolColor: '#F5B81C',
    toolTextColor: '#33383D',
    fasteners: 'Friction snap fit',
    description: 'Grip the Sunflower Yellow hood and pull up to reveal the red V8 engine bay—instant win for 3-year-old hands.',
    image: './assets/hero.jpg',
    fallbackLabel: 'Step 1: Snap-Off Yellow Hood',
  },
  {
    step: 2,
    part: 'V8 Engine',
    tool: 'Green Screwdriver',
    toolColor: '#35A557',
    toolTextColor: '#FFFFFF',
    fasteners: '2 captive green screws',
    description: 'Use the green screwdriver until both screws pop up 13mm and stop, then lift the entire red V8 engine straight out.',
    image: './assets/engine-and-transmission.jpg',
    fallbackLabel: 'Step 2: Red V8 Engine Block',
  },
  {
    step: 3,
    part: 'Cab',
    tool: 'Green Screwdriver',
    toolColor: '#35A557',
    toolTextColor: '#FFFFFF',
    fasteners: '1 captive green screw',
    description: 'Reach through the open cab roof to loosen the single centered green screw and lift the BIG TRUCK cab clean off the chassis.',
    image: './assets/engine-and-transmission.jpg',
    fallbackLabel: 'Step 3: Yellow Cab',
  },
  {
    step: 4,
    part: 'Transmission',
    tool: 'Green Screwdriver',
    toolColor: '#35A557',
    toolTextColor: '#FFFFFF',
    fasteners: '2 captive green screws',
    description: 'With the cab clear, unbolt the silver transmission housing tucked behind the engine—a real drivetrain lesson in miniature.',
    image: './assets/engine-and-transmission.jpg',
    fallbackLabel: 'Step 4: Drivetrain Transmission',
  },
  {
    step: 5,
    part: 'Front Plow',
    tool: 'Green Screwdriver',
    toolColor: '#35A557',
    toolTextColor: '#FFFFFF',
    fasteners: '2 captive green screws',
    description: 'Pop up the twin green screws on the front bumper bracket to detach the wide charcoal plow blade.',
    image: './assets/hero.jpg',
    fallbackLabel: 'Step 5: Front Plow Blade',
  },
  {
    step: 6,
    part: '4 Wheels',
    tool: 'Orange Lug Wrench',
    toolColor: '#F26A1B',
    toolTextColor: '#FFFFFF',
    fasteners: '4 orange lug nuts (+1 spare)',
    description: 'Fit the 16mm orange socket wrench over each orange lug nut to spin off all four 80mm elastomer-tread wheels.',
    image: './assets/axle-and-wheel-cutaways.jpg',
    fallbackLabel: 'Step 6: 80mm Wheels & Lug Nuts',
  },
  {
    step: 7,
    part: 'Dump Bed & Tailgate',
    tool: 'Green Screwdriver',
    toolColor: '#35A557',
    toolTextColor: '#FFFFFF',
    fasteners: '2 captive green screws',
    description: 'Unscrew the final two green fasteners inside the blue dump bed to strip Pro 12 all the way down to the bare chassis—then build it back!',
    image: './assets/back-panel-art.jpg',
    fallbackLabel: 'Step 7: Full 18-Piece Teardown',
  },
];

export const PRO12_SPECS = [
  { label: 'Dimensions', value: '12.4" × 6.3" × 6.2"', note: 'Big, toddler-friendly scale' },
  { label: 'Weight', value: '2.3 lb', note: 'Solid feel, includes both tools' },
  { label: 'Tires', value: '80 mm', note: 'Soft elastomer tread, indoor-safe' },
  { label: 'Total Pieces', value: '18 big pieces', note: 'Zero small loose parts' },
  { label: 'Captive Screws', value: '9 green screws', note: '13mm pop-up, locked in factory' },
  { label: 'Lug Nuts', value: '5 orange nuts', note: '4 on axles + 1 on rear spare stud' },
  { label: 'Real Tools', value: '2 color-coded', note: 'Green screwdriver + Orange 16mm wrench' },
  { label: 'Power & Age', value: 'Ages 3+ • 0 Batteries', note: '100% kid-powered mechanical play' },
];
