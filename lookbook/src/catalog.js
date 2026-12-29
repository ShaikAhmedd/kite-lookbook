import { LOOKS } from './looks.js'
import { KICKS } from './kicks.js'
import { JACKETS } from './jackets.js'
import { HOODIES } from './hoodies.js'
import { PANTS } from './pants.js'

export const formatRupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`

export const lookItemKey = (lookIndex, itemIndex) => `look-${lookIndex}-${itemIndex}`
export const kickKey = (kick) => `kick-${kick.id}`
export const jacketKey = (jacket) => `jacket-${jacket.id}`
export const hoodieKey = (item) => `hoodie-${item.id}`
export const pantsKey = (pant) => `pants-${pant.id}`

export function makeCartEntry({
  baseKey,
  category,
  name,
  subtitle,
  price,
  image,
  thumb = null,
  size = null,
  qty = 1,
}) {
  return {
    cartId: `${baseKey}::${size ?? 'std'}`,
    baseKey,
    category,
    name,
    subtitle,
    price,
    image,
    thumb,
    size,
    qty,
  }
}

export function lookItemToCartEntry(look, lookIndex, item, itemIndex) {
  return makeCartEntry({
    baseKey: lookItemKey(lookIndex, itemIndex),
    category: 'Look Piece',
    name: item.name,
    subtitle: `${look.word} · ${item.tone}`,
    price: item.price,
    image: look.shot,
    thumb: { shot: look.shot, x: item.x, y: item.y },
    size: null,
  })
}

export function kickToCartEntry(kick, size) {
  const chosen = size ?? kick.sizes[2] ?? kick.sizes[0]
  return makeCartEntry({
    baseKey: kickKey(kick),
    category: kick.categoryLabel,
    name: kick.name,
    subtitle: kick.tag,
    price: kick.price,
    image: kick.image,
    size: `UK ${chosen}`,
  })
}

export function jacketToCartEntry(jacket, size) {
  const chosen = size ?? jacket.sizes[2] ?? jacket.sizes[0]
  return makeCartEntry({
    baseKey: jacketKey(jacket),
    category: 'Outerwear',
    name: jacket.name,
    subtitle: jacket.tag,
    price: jacket.price,
    image: jacket.image,
    size: chosen,
  })
}

export function hoodieToCartEntry(item, size) {
  const chosen = size ?? item.sizes[2] ?? item.sizes[0]
  return makeCartEntry({
    baseKey: hoodieKey(item),
    category: 'Hoodies',
    name: item.name,
    subtitle: item.tag,
    price: item.price,
    image: item.image,
    size: chosen,
  })
}

export function pantsToCartEntry(pant, size) {
  const chosen = size ?? pant.sizes[2] ?? pant.sizes[0]
  return makeCartEntry({
    baseKey: pantsKey(pant),
    category: 'Pants',
    name: pant.name,
    subtitle: pant.tag,
    price: pant.price,
    image: pant.image,
    size: chosen,
  })
}

// Crops a square thumbnail around a hotspot on a 3:4 look shot.
export function lookThumbStyle(thumb) {
  if (!thumb) return undefined
  const s = 2.6
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
  const posX = clamp(((thumb.x / 100) * s - 0.5) / (s - 1), 0, 1)
  const h = s * (4 / 3)
  const posY = clamp(((thumb.y / 100) * h - 0.5) / (h - 1), 0, 1)
  return {
    backgroundImage: `url(${thumb.shot})`,
    backgroundSize: `${s * 100}%`,
    backgroundPosition: `${posX * 100}% ${posY * 100}%`,
  }
}

export function buildSearchIndex() {
  const results = []

  LOOKS.forEach((look, lookIndex) => {
    look.items.forEach((item, itemIndex) => {
      results.push({
        id: `look-${lookIndex}-${itemIndex}`,
        type: 'look-item',
        sectionId: 'looks',
        category: 'Look',
        name: item.name,
        subtitle: `${look.word} · ${item.tone}`,
        price: item.price,
        image: look.shot,
        thumb: { shot: look.shot, x: item.x, y: item.y },
        lookIndex,
        itemIndex,
        searchText: `${look.word} ${item.name} ${item.tone} look outfit`.toLowerCase(),
        toCartEntry: () => lookItemToCartEntry(look, lookIndex, item, itemIndex),
      })
    })
  })

  KICKS.forEach((kick) => {
    results.push({
      id: kickKey(kick),
      type: 'kick',
      sectionId: 'kicks',
      category: kick.categoryLabel,
      kickCategory: kick.category,
      name: kick.name,
      subtitle: kick.tag,
      price: kick.price,
      image: kick.image,
      kick,
      searchText: `${kick.brand} ${kick.name} ${kick.tag} ${kick.categoryLabel} ${kick.note} kick running shoes footwear`.toLowerCase(),
      toCartEntry: () => kickToCartEntry(kick),
    })
  })

  JACKETS.forEach((jacket) => {
    results.push({
      id: jacketKey(jacket),
      type: 'jacket',
      sectionId: 'jackets',
      category: 'Outerwear',
      name: jacket.name,
      subtitle: jacket.tag,
      price: jacket.price,
      image: jacket.image,
      jacket,
      searchText: `${jacket.name} ${jacket.tag} ${jacket.note} jacket jackets coat layer outerwear`.toLowerCase(),
      toCartEntry: () => jacketToCartEntry(jacket),
    })
  })

  HOODIES.forEach((item) => {
    results.push({
      id: hoodieKey(item),
      type: 'hoodie',
      sectionId: 'hoodies',
      category: 'Hoodies',
      name: item.name,
      subtitle: item.tag,
      price: item.price,
      image: item.image,
      item,
      searchText: `${item.name} ${item.tag} ${item.note} hoodie hoodies graphic`.toLowerCase(),
      toCartEntry: () => hoodieToCartEntry(item),
    })
  })

  PANTS.forEach((pant) => {
    results.push({
      id: pantsKey(pant),
      type: 'pants',
      sectionId: 'jackets',
      category: 'Pants',
      name: pant.name,
      subtitle: pant.tag,
      price: pant.price,
      image: pant.image,
      pant,
      searchText: `${pant.name} ${pant.tag} ${pant.note} pants trousers`.toLowerCase(),
      toCartEntry: () => pantsToCartEntry(pant),
    })
  })

  return results
}
