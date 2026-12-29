const img = (name) => `${import.meta.env.BASE_URL}jackets/pants/${encodeURI(name)}`

// Pants for the Layer Up (Outerwear) section. Prices and notes are placeholders.
// Sizes are waist/bottom sizes.
export const PANTS = [
  {
    id: 'pant-1',
    type: 'pants',
    name: 'Straight Leg Pant',
    tag: 'Everyday',
    price: 799,
    sizes: ['28', '30', '32', '34', '36'],
    note: 'A clean straight-leg pant with a mid-rise that layers under the Layer Up jackets.',
    image: img('pant1-Photoroom.png'),
  },
  {
    id: 'pant-2',
    type: 'pants',
    name: 'Relaxed Trouser',
    tag: 'Casual',
    price: 899,
    sizes: ['28', '30', '32', '34', '36'],
    note: 'A relaxed trouser with a comfortable waist and an easy drape.',
    image: img('pant2-Photoroom.png'),
  },
  {
    id: 'pant-3',
    type: 'pants',
    name: 'Cuffed Pant',
    tag: 'Street',
    price: 849,
    sizes: ['28', '30', '32', '34', '36'],
    note: 'A cuffed pant with a clean break and a modern street fit.',
    image: img('pant3-Photoroom.png'),
  },
  {
    id: 'pant-4',
    type: 'pants',
    name: 'Wide Leg Pant',
    tag: 'Oversized',
    price: 949,
    sizes: ['28', '30', '32', '34', '36'],
    note: 'A wide-leg pant with a relaxed silhouette that pairs with boxy layers.',
    image: img('pant4-Photoroom.png'),
  },
]
