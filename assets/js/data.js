/* All page data in one place: edit here, not in main.js. Numbers are from the paper (Tab. 1-3, Fig. real). */
window.N2M = {
  chapters: [
    [6.6, 'VLNM task'], [34.6, 'Method'], [77.6, 'Real world'],
    [90.1, 'Three tasks in a row'], [171.9, 'Long-horizon'], [218.4, 'Moving target'],
    [246.6, 'Instructions'], [281.6, 'Tight spaces'], [313.2, 'Obstacles']
  ],

  // Nav2Manip-Bench, violation-free SR (%). [fine, coarse] per split.
  methods: [
    { name: 'π0.5',          html: 'π<sub>0.5</sub>',          ss: [34.2, 25.5], sl: [25.2, 20.2], us: [31.2, 23.5], ul: [12.5, 13.2], avg: [25.8, 20.6] },
    { name: 'GR00T N1.6',    html: 'GR00T N1.6',               ss: [4.8, 1.8],   sl: [3.2, 0.8],   us: [3.2, 2.8],   ul: [1.5, 0.5],   avg: [3.2, 1.4] },
    { name: 'OpenWAM',       html: 'OpenWAM',                  ss: [13.8, 7.5],  sl: [4.2, 1.8],   us: [10.5, 4.5],  ul: [2.5, 1.2],   avg: [7.8, 3.8] },
    { name: 'NavFoM',        html: 'NavFoM',                   ss: [3.2, 2.0],   sl: [0.2, 0.2],   us: [3.0, 0.2],   ul: [0.5, 0.5],   avg: [1.8, 0.8] },
    { name: 'MemoryVLA',     html: 'MemoryVLA',                ss: [1.2, 0.8],   sl: [0.0, 0.0],   us: [0.8, 0.8],   ul: [0.2, 0.0],   avg: [0.6, 0.4] },
    { name: 'NavFoM + π0.5†', html: 'NavFoM + π<sub>0.5</sub>†', ss: [16.5, 13.2], sl: [14.5, 7.5],  us: [12.0, 6.2],  ul: [4.8, 2.8],   avg: [11.9, 7.4] },
    { name: 'Nav2Manip',     html: 'Nav2Manip', ours: true,    ss: [59.8, 49.2], sl: [46.5, 37.0], us: [49.8, 43.0], ul: [26.5, 24.8], avg: [45.6, 38.5] }
  ],

  // Ablation on Unseen-Long (avg of Fine / Coarse)
  ablation: [
    { label: 'π0.5 base', html: 'π<sub>0.5</sub> base', v: 12.9 },
    { label: '+ CANF', v: 16.8 },
    { label: '+ temporal memory', v: 18.6 },
    { label: 'CANF diagonal only (Diag)', v: 20.4, alt: true },
    { label: '+ asymmetric attention (full)', v: 25.6, ours: true }
  ],

  scenes: [
    { name: 'FamilyMart', v: 48 }, { name: 'Bedroom', v: 68 }, { name: 'Living Room', v: 56 }, { name: 'Rest Area', v: 60 }
  ],

  categories: [
    { id: 'all', label: 'All' },
    { id: 'seq', label: 'Tasks in a row' },
    { id: 'long', label: 'Long-horizon' },
    { id: 'move', label: 'Moving target' },
    { id: 'instr', label: 'Instruction following' },
    { id: 'tight', label: 'Tight spaces' },
    { id: 'obst', label: 'Around obstacles' }
  ],

  // Real-robot cases. file -> assets/videos/cases/<id>.mp4 / .jpg. `extra: true` = not in the supplementary video at all.
  // Cases c01/02/04/05/07/10/11/12 appeared there only as sped-up 2x2 tiles; here they are full-length.
  cases: [
    { id: 'c13', cat: 'long', title: 'Down the corridor to the far table',
      instr: 'Follow the corridor past the curved sofa to the long white table. Pick up the clear green-labeled bottle at the edge of the table.' },
    { id: 'c06', cat: 'seq', title: 'Three instructions, one after another',
      instr: '(1) Drive forward to the round brown coffee table in front of the wooden shelving unit. Pick up the bottle with the red-and-white label. (2) Turn left to face the round brown coffee table beside the TV stand. Drive up to the table and pick up the bottle with the red-and-white label. (3) Starting beside the TV stand, drive forward toward the tall cabinet by the white wall. Stop on the right side of the round brown coffee table and pick up the bottle with the red-and-white label.' },
    { id: 'hl2', cat: 'move', title: 'The bottle keeps moving (I)',
      instr: 'Pick up the red-and-white bottle on the long white table.', note: 'A person repeatedly moves the bottle; the policy re-plans and follows it.' },
    { id: 'hl3', cat: 'move', title: 'The bottle keeps moving (II)',
      instr: 'Pick up the red-and-white bottle on the long white table.', note: 'A person repeatedly moves the bottle; the policy re-plans and follows it.' },
    { id: 'c08', cat: 'instr', title: 'Same start, green-label bottle',
      instr: 'Drive from beside the bed to the black vanity beneath the round mirror. Pick up the clear bottle with the green label.' },
    { id: 'c09', cat: 'instr', title: 'Same start, red-cap bottle',
      instr: 'Drive from beside the bed to the black vanity beneath the round mirror. Pick up the clear bottle with the red cap.' },
    { id: 'c11', cat: 'tight', title: 'Wardrobe, right of the white bottle',
      instr: 'Drive from beside the bed to the dark wardrobe. Facing the open compartment, take out the yellow pump bottle to the right of the tall white bottle.' },
    { id: 'c12', cat: 'tight', title: 'Wardrobe, left of the white bottle',
      instr: 'Drive from beside the bed to the dark wardrobe. Facing the open compartment, take out the yellow pump bottle to the left of the tall white bottle.' },
    { id: 'c01', cat: 'tight', title: 'Top of a narrow shelf',
      instr: 'Drive from beside the white sofa to the narrow black shelf beside the tall cabinet. Pick up the green-and-white bottle on the top shelf.' },
    { id: 'c07', cat: 'tight', title: 'Middle shelf of a shelving unit',
      instr: 'Approach the light wooden shelving unit beside the TV stand and take the rectangular brown box from the middle shelf.' },
    { id: 'c03', cat: 'obst', title: 'Coffee table by the TV stand', extra: true,
      instr: 'Approach the round brown coffee table in front of the TV stand. Pick up the bottle with the red cap and red-and-white label.' },
    { id: 'c04', cat: 'obst', title: 'Around the sofa to the long table',
      instr: 'Drive from beside the white sofa to the long table and pick up the bottle with the red-and-white label.' },
    { id: 'c05', cat: 'obst', title: 'Small box next to a pink box',
      instr: 'Drive from beside the white sofa to the low round coffee table beside the tall cabinet. Pick up the small blue-and-white box next to the long pink box.' },
    { id: 'c02', cat: 'obst', title: 'Edge of the long wooden table',
      instr: 'Drive from beside the white sofa to the long wooden table next to the tall cabinet. Pick up the green-and-white bottle at the edge of the table.' },
    { id: 'c10', cat: 'obst', title: 'Bedroom desk with a flower vase',
      instr: 'Drive from beside the bed to the wooden desk with the flower vase. Pick up the clear red-capped bottle on the desk.' },
    // Not in the supplementary video. Instructions transcribed from the recordings.
    { id: 'c14', cat: 'long', title: 'Down the corridor, another run',
      instr: 'Follow the corridor past the curved sofa to the long white table. Pick up the clear green-labeled bottle at the edge of the table.',
      note: 'Near the end a team member photographs the robot; nothing on the table is moved.' },
    { id: 'x1', cat: 'instr', title: 'Red-and-white label, white cap', instr: 'Drive forward to the round brown coffee table in front of the wooden shelving unit. Pick up the clear bottle with the white cap and red-and-white label.' },
    { id: 'x2', cat: 'instr', title: 'Red label, white cap', instr: 'Drive forward to the round brown coffee table in front of the wooden shelving unit. Pick up the clear bottle with the white cap and red label.' },
    { id: 'x3', cat: 'instr', title: 'Red-and-white label, red cap', instr: 'Drive forward to the round brown coffee table in front of the wooden shelving unit. Pick up the clear bottle with the red cap and red-and-white label.' },
    { id: 'x4', cat: 'instr', title: 'Blue-and-white label, red cap', instr: 'Drive forward to the round brown coffee table in front of the wooden shelving unit. Pick up the clear bottle with the red cap and blue-and-white label.' },
    { id: 'x6', cat: 'instr', title: 'Red label, red cap', instr: 'Drive forward to the round brown coffee table in front of the wooden shelving unit. Pick up the clear bottle with the red cap and red label.' },
    { id: 'x5', cat: 'obst', title: 'Small table beside the TV stand',
      instr: 'Drive from beside the white sofa to the small round wooden table beside the TV stand. Pick up the clear bottle with the red cap and red label.' },
    { id: 'x7', cat: 'long', title: 'Back across the room to the coffee table',
      instr: 'Starting beside the TV stand, drive toward the white wardrobe and stop at the round brown coffee table beside the white sofa. Pick up the clear bottle with the red cap and red label.' },
    { id: 'd1', cat: 'obst', title: 'Bedside table, red-cap bottle',
      instr: 'Drive from beside the dark wardrobe to the bedside table on the right of the bed. Pick up the clear bottle with the red cap.' },
    { id: 'd2', cat: 'tight', title: 'Wardrobe, yellow pump bottle',
      instr: 'Drive to the dark wardrobe. Facing the open compartment, take out the yellow pump bottle next to the white pump bottle.' },
    { id: 'd3', cat: 'long', title: 'Desk by the window',
      instr: 'Drive to the wooden desk with the flower vase beside the window. Pick up the clear red-capped bottle.' },
    { id: 'd4', cat: 'tight', title: 'Nightstand between the bin and the plant',
      description: 'The robot drives around the bed and reaches for an object on the black nightstand between the bin and the plant.' },
    { id: 'd5', cat: 'instr', title: 'Checked cloth on the bed',
      instr: 'Drive from beside the dark wardrobe to the foot of the bed. Pick up the black-and-white checked cloth on the bed.' }
  ]
};
