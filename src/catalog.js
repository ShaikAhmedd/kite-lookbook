import { LOOKS } from './looks.js'
import { SHOES } from './shoes.js'
import { JACKETS } from './jackets.js'
import { SUPERPOWERS } from './superpowers.js'

export const formatRupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`

export const lookItemKey = (lookIndex, itemIndex) => `look-${lookIndex}-${itemIndex}`
export const shoeKey = (shoe) => `shoe-${shoe.id}`
export const jacketKey = (jacket) => `jacket-${jacket.id}`
export const superpowerKey = (item) => `superpower-${item.id}`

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

export function shoeToCartEntry(shoe, size) {
  const chosen = size ?? shoe.sizes[2] ?? shoe.sizes[0]
  return makeCartEntry({
    baseKey: shoeKey(shoe),
    category: 'Footwear',
    name: shoe.name,
    subtitle: `${shoe.brand} · ${shoe.tag}`,
    price: shoe.price,
    image: shoe.image,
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

export function superpowerToCartEntry(item, size) {
  const chosen = size ?? item.sizes[2] ?? item.sizes[0]
  return makeCartEntry({
    baseKey: superpowerKey(item),
    category: 'Superpowers',
    name: item.name,
    subtitle: item.tag,
    price: item.price,
    image: item.image,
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

  SHOES.forEach((shoe) => {
    results.push({
      id: shoeKey(shoe),
      type: 'shoe',
      sectionId: 'shoes',
      category: 'Footwear',
      name: shoe.name,
      subtitle: `${shoe.brand} · ${shoe.tag}`,
      price: shoe.price,
      image: shoe.image,
      shoe,
      searchText: `${shoe.brand} ${shoe.name} ${shoe.tag} ${shoe.note} shoe shoes sneaker sneakers kick kicks footwear`.toLowerCase(),
      toCartEntry: () => shoeToCartEntry(shoe),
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

  SUPERPOWERS.forEach((item) => {
    results.push({
      id: superpowerKey(item),
      type: 'superpower',
      sectionId: 'superpowers',
      category: 'Superpowers',
      name: item.name,
      subtitle: item.tag,
      price: item.price,
      image: item.image,
      item,
      searchText: `${item.name} ${item.tag} ${item.note} superpower superpowers hoodie tee graphic`.toLowerCase(),
      toCartEntry: () => superpowerToCartEntry(item),
    })
  })

  return results
}
