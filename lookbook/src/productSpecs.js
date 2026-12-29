// Category-specific product specs used by the dedicated Outerwear and
// Hoodies product pages. Values are placeholders, in keeping with the
// rest of the catalog data.

const JACKET_DEFAULTS = {
  drop: 'Relaxed',
  fabric: 'Soft shell fabric',
  weather: 'Indoor to outdoor',
  layering: ['Layer over a tee for a clean street look.'],
  fit: {
    relaxed:
      'Relaxed fit. Take your usual size for an easy layered fit, or size down for a closer cut.',
    trueToSize:
      'True-to-size cut. The regular fit with room for a mid-layer underneath.',
  },
}

const JACKET_SPECS = {
  'jacket-1': {
    drop: 'Boxy',
    fabric: 'Nylon ripstop shell with a soft fleece lining',
    weather: 'Wind and water resistant',
    layering: [
      'Wear as the mid layer over a tee or long-sleeve base.',
      'Add a heavier knit or pack below for cold mornings.',
    ],
  },
  'jacket-2': {
    drop: 'Relaxed',
    fabric: 'Recycled polyester shell',
    weather: 'Indoor to outdoor',
    layering: [
      'Use as a mid layer over a hoodie or tee.',
      'Swap for a puffer on cold days.',
    ],
  },
  'jacket-3': {
    drop: 'Relaxed',
    fabric: 'Wool-blend twill',
    weather: 'Water resistant',
    layering: [
      'Layer a knit or hoodie underneath.',
      'Works best as an outer layer for cold days.',
    ],
  },
  'jacket-4': {
    drop: 'Relaxed',
    fabric: 'Cordura shell with a fleece lining',
    weather: 'Windproof and water resistant',
    layering: [
      'Layer a hoodie or mid-layer underneath.',
      'Built for cold, wet commutes.',
    ],
  },
  'jacket-5': {
    drop: 'Cropped',
    fabric: 'Cotton-poly shell',
    weather: 'Indoor to outdoor',
    layering: [
      'Layer over a tee for a casual street look.',
      'Pair with straight-leg pants for the varsity feel.',
    ],
  },
  'jacket-6': {
    drop: 'Oversized',
    fabric: 'Polyester batting with a smooth shell',
    weather: 'Cold weather',
    layering: [
      'Layer a hoodie or knit underneath.',
      'Best as the outer layer on cold days.',
    ],
  },
  'jacket-7': {
    drop: 'Relaxed',
    fabric: 'Denim shell with a chambray collar',
    weather: 'Indoor to outdoor',
    layering: [
      'Layer over a tee for a classic street look.',
      'Pair with jeans for the everyday feel.',
    ],
  },
}

const HOODIE_DEFAULTS = {
  gsm: '--',
  fabric: 'Fleece',
  material: 'Ribbed cuffs and hem',
  drop: 'Relaxed',
  silhouette: 'Relaxed cut',
  care:
    'Machine wash cold inside out. Tumble dry low. Do not bleach or iron directly.',
}

const HOODIE_SPECS = {
  doomdays: {
    gsm: '300 GSM',
    fabric: 'Heavyweight brushed fleece',
    material: 'Ribbed cuffs and hem with a kangaroo pocket',
    drop: 'Oversized',
    silhouette: 'Oversized / boxy',
    care:
      'Machine wash cold inside out. Tumble dry low. Do not bleach or iron directly.',
  },
  'got-hoodie': {
    gsm: '320 GSM',
    fabric: 'Ribbed fleece',
    material: 'Clean ribbed cuffs and hem',
    drop: 'Oversized',
    silhouette: 'Oversized / boxy',
  },
  'harry-potter': {
    gsm: '280 GSM',
    fabric: 'Lightweight fleece',
    material: 'Classic ribbed cuffs and hem',
    drop: 'Boxy',
    silhouette: 'Boxy cut',
  },
  'harry-potter-ii': {
    gsm: '280 GSM',
    fabric: 'Lightweight fleece',
    material: 'Classic ribbed cuffs and hem',
    drop: 'Boxy',
    silhouette: 'Boxy cut',
  },
  spiderman: {
    gsm: '300 GSM',
    fabric: 'Heavyweight brushed fleece',
    material: 'Ribbed cuffs and hem with a kangaroo pocket',
    drop: 'Oversized',
    silhouette: 'Oversized / boxy',
  },
}

export function getJacketSpec(id) {
  return { ...JACKET_DEFAULTS, ...(JACKET_SPECS[id] ?? {}) }
}

export function getHoodieSpec(id) {
  return { ...HOODIE_DEFAULTS, ...(HOODIE_SPECS[id] ?? {}) }
}
