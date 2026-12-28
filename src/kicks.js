const img = (name) => `${import.meta.env.BASE_URL}rack/${encodeURI(name)}`

// Shelf order: four per shelf on desktop, two per shelf on mobile.
// Prices and sizes are placeholders.
export const KICKS = [
  {
    id: 'running-shoes',
    category: 'running-shoes',
    categoryLabel: 'Running Shoes',
    brand: 'Kite Studio',
    name: 'Running Shoes',
    tag: 'Performance',
    price: 5999,
    sizes: ['6', '7', '8', '9', '10'],
    note: 'A lightweight everyday trainer with a cushioned sole and a supportive, breathable build.',
    image: img('running shoes/runningshoes5-Photoroom.png'),
  },
  {
    id: 'running-shoes-alt-1',
    category: 'running-shoes',
    categoryLabel: 'Running Shoes',
    brand: 'Kite Studio',
    name: 'Air Zoom Trainer',
    tag: 'Performance',
    price: 7499,
    sizes: ['6', '7', '8', '9', '10'],
    note: 'Responsive cushioning and a lightweight mesh upper for speed and comfort.',
    image: img('running shoes/RunningShoes2-Photoroom.png'),
  },
  {
    id: 'running-shoes-alt-2',
    category: 'running-shoes',
    categoryLabel: 'Running Shoes',
    brand: 'Kite Studio',
    name: 'Stability Run',
    tag: 'Support',
    price: 6999,
    sizes: ['6', '7', '8', '9', '10'],
    note: 'Guided support system and durable rubber outsole for long-distance reliability.',
    image: img('running shoes/RunningShoes3.png'),
  },
  {
    id: 'converse',
    category: 'converse',
    categoryLabel: 'Converse',
    brand: 'Converse',
    name: 'Chuck Taylor All Star',
    tag: 'Canvas Classic',
    price: 3499,
    sizes: ['5', '6', '7', '8', '9'],
    note: 'The timeless court silhouette — canvas upper, vulcanised rubber sole and an easy, lived-in feel.',
    image: img('Converse/Converse2-Photoroom.png'),
  },
  {
    id: 'converse-alt-1',
    category: 'converse',
    categoryLabel: 'Converse',
    brand: 'Converse',
    name: 'Chuck Taylor All Star II',
    tag: 'Canvas Classic',
    price: 3499,
    sizes: ['5', '6', '7', '8', '9'],
    note: 'The timeless court silhouette — canvas upper, vulcanised rubber sole and an easy, lived-in feel.',
    image: img('Converse/Converse2-Photoroom.png'),
  },
  {
    id: 'converse-alt-2',
    category: 'converse',
    categoryLabel: 'Converse',
    brand: 'Converse',
    name: 'Chuck Taylor All Star III',
    tag: 'Canvas Classic',
    price: 3499,
    sizes: ['5', '6', '7', '8', '9'],
    note: 'The timeless court silhouette — canvas upper, vulcanised rubber sole and an easy, lived-in feel.',
    image: img('Converse/Converse3-Photoroom.png'),
  },
  {
    id: 'formal',
    category: 'classic-oxford',
    categoryLabel: 'Classic Oxford',
    brand: 'Kite Studio',
    name: 'Classic Oxford',
    tag: 'Formal',
    price: 4299,
    sizes: ['6', '7', '8', '9', '10'],
    note: 'A sharp dress shoe with a structured profile, made to anchor tailoring and smart separates.',
    image: img('formal shoes-Photoroom.png'),
  },
  {
    id: 'nike',
    category: 'nike',
    categoryLabel: 'Nike',
    brand: 'Nike',
    name: 'Air Cushion Sneaker',
    tag: 'Street / Sport',
    price: 7499,
    sizes: ['6', '7', '8', '9', '10', '11'],
    note: 'Bold court-ready proportions with visible cushioning and all-day underfoot comfort.',
    image: img('nikeshoewebp-Photoroom.png'),
  },
  {
    id: 'chelsea',
    category: 'chelsea-boot',
    categoryLabel: 'Chelsea Boot',
    brand: 'Kite Studio',
    name: 'Chelsea Boot',
    tag: 'Black Leather',
    price: 6499,
    sizes: ['6', '7', '8', '9', '10'],
    note: 'A sleek ankle boot with elastic side panels — clean enough for evenings, tough enough for everyday.',
    image: img('pngtree-black-leather-chelsea-boots-Photoroom.png'),
  },
  {
    id: 'puma',
    category: 'puma',
    categoryLabel: 'Puma',
    brand: 'Puma',
    name: 'Football Studs',
    tag: 'Pitch',
    price: 5199,
    sizes: ['6', '7', '8', '9', '10'],
    note: 'A low-profile football boot engineered for grip, quick turns and a locked-in fit.',
    image: img('puma football shoes-Photoroom.png'),
  },
  {
    id: 'woodland',
    category: 'woodland',
    categoryLabel: 'Woodland',
    brand: 'Woodland',
    name: 'Trail Hiking Boot',
    tag: 'Outdoor',
    price: 4999,
    sizes: ['6', '7', '8', '9', '10', '11'],
    note: 'Rugged ankle support and a grippy tread, built for uneven ground and long days outdoors.',
    image: img('woodland-Photoroom.png'),
  },
  {
    id: 'crocs',
    category: 'crocs',
    categoryLabel: 'Crocs',
    brand: 'Crocs',
    name: 'Classic Clog',
    tag: 'Casual Clog',
    price: 2999,
    sizes: ['5', '6', '7', '8', '9', '10'],
    note: 'The easy slip-on clog with a lightweight, cushioned foam build and a roomy everyday fit.',
    image: img('crocs2-Photoroom.png'),
  },
]

// One dedicated category per product, shared by navigation, filters and the search index.
// Duplicates are deduped so a single "Running Shoes" tab appears for all running-shoes items.
export const KICK_CATEGORIES = (function () {
  const seen = new Set()
  const result = []
  for (const kick of KICKS) {
    if (!seen.has(kick.category)) {
      seen.add(kick.category)
      result.push({ id: kick.category, label: kick.categoryLabel, href: `#kicks-${kick.category}` })
    }
  }
  return result
})()

