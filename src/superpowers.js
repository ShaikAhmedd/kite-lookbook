const img = (name) => `${import.meta.env.BASE_URL}superpower/${name}`

// Prices, sizes and descriptions are placeholders.
export const SUPERPOWERS = [
  {
    id: 'doomdays',
    name: 'Doomdays',
    tag: 'Graphic Edition',
    price: 2199,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'A statement piece from the Superpowers capsule, cut with an easy everyday fit.',
    image: img('doomdays-Photoroom.png'),
  },
  {
    id: 'got-hoodie',
    name: 'GOT Hoodie',
    tag: 'Graphic Edition',
    price: 2999,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'A relaxed hoodie from the Superpowers capsule, made for layering and late nights.',
    image: img('gothoddie-Photoroom.png'),
  },
  {
    id: 'harry-potter',
    name: 'Harry Potter',
    tag: 'Graphic Edition',
    price: 2499,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'A bold graphic layer from the Superpowers capsule with a comfortable street fit.',
    image: img('harrypotter-Photoroom.png'),
  },
  {
    id: 'harry-potter-ii',
    name: 'Harry Potter II',
    tag: 'Graphic Edition',
    price: 2499,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'The second edition from the Superpowers capsule — an easy, wear-everywhere silhouette.',
    image: img('harrypotter2jpeg-Photoroom.png'),
  },
  {
    id: 'spiderman',
    name: 'Spiderman',
    tag: 'Graphic Edition',
    price: 2699,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'A graphic standout from the Superpowers capsule, cut for an effortless drape.',
    image: img('spiderman-Photoroom.png'),
  },
]
