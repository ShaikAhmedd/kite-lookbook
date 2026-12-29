import { KICKS } from './kicks.js'
import { JACKETS } from './jackets.js'
import { HOODIES } from './hoodies.js'
import { PANTS } from './pants.js'
import {
  hoodieKey,
  hoodieToCartEntry,
  jacketKey,
  jacketToCartEntry,
  kickKey,
  kickToCartEntry,
  pantsKey,
  pantsToCartEntry,
} from './catalog.js'

const CATALOGS = { kick: KICKS, jacket: JACKETS, hoodie: HOODIES, pants: PANTS }

// Stable identifier used by heart buttons and the wishlist Set.
export const wishlistKey = (type, id) => `${type}:${id}`

export function findProduct(type, id) {
  return (CATALOGS[type] ?? []).find((product) => product.id === id) ?? null
}

// Builds a cart entry for a wishlisted item, using the default size when none is chosen.
export function wishlistToCartEntry(type, product, size = undefined) {
  if (type === 'kick') return kickToCartEntry(product, size)
  if (type === 'jacket') return jacketToCartEntry(product, size)
  if (type === 'hoodie') return hoodieToCartEntry(product, size)
  if (type === 'pants') return pantsToCartEntry(product, size)
  return null
}

// Resolves persisted { type, id } references into renderable items with cart helpers.
export function resolveWishlist(entries) {
  return entries
    .map((entry) => {
      const product = findProduct(entry.type, entry.id)
      if (!product) return null
      return {
        ...entry,
        key: wishlistKey(entry.type, entry.id),
        slug: `${entry.type}-${entry.id}`,
        name: product.name,
        price: product.price,
        image: product.image,
        subtitle: product.tag,
        category:
          entry.type === 'kick'
            ? product.categoryLabel
            : entry.type === 'jacket'
              ? 'Outerwear'
              : entry.type === 'hoodie'
                ? 'Hoodies'
                : 'Pants',
        toCartEntry: (size) => wishlistToCartEntry(entry.type, product, size),
        cartKey:
          entry.type === 'kick'
            ? kickKey(product)
            : entry.type === 'jacket'
              ? jacketKey(product)
              : entry.type === 'hoodie'
                ? hoodieKey(product)
                : pantsKey(product),
      }
    })
    .filter(Boolean)
}
