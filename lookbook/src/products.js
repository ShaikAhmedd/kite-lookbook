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
import { wishlistKey } from './wishlist.js'

// Unified catalog for the dedicated product pages. Every product across Kicks,
// Outerwear and Hoodies gets a stable slug of the form "<type>-<id>" so it can
// be addressed directly by a URL hash like #/product/kick-running-shoes-alt-1.
export const productSlug = (type, id) => `${type}-${id}`

const APPAREL_ACCORDIONS = [
  ['Fit & Sizing', 'Relaxed streetwear silhouette. Take your usual size for an easy layered fit, or size down for a closer cut.'],
  ['Care', 'Check the garment label before washing. Cool wash inside out, dry flat, and avoid bleach to keep the shape and finish.'],
  ['Delivery & Returns', 'Pan India delivery and international shipping. Easy 7-day exchange on unworn pieces with tags intact.'],
]

const GROUPS = {
  kick: {
    list: KICKS,
    sectionId: 'kicks',
    dropLabel: 'DROP 01 · KICKS ARCHIVE',
    eyebrow: (p) => `KITE STUDIO · ${p.categoryLabel.toUpperCase()} · ${p.tag.toUpperCase()}`,
    breadcrumb: (p) => `KITE / KICKS / ${p.categoryLabel.toUpperCase()} / ${p.name.toUpperCase()}`,
    sizeLabel: 'SELECT SIZE (UK)',
    sizeNote: (p) => `${String(p.sizes.length).padStart(2, '0')} SIZES AVAILABLE`,
    addLabel: (selected, qty) =>
      qty > 0 ? `In Bag (${qty}) · Add UK ${selected}` : `Add UK ${selected} to Bag 🛒`,
    cartKey: kickKey,
    toCartEntry: kickToCartEntry,
    accordions: [
      ['Fit & Sizing', 'True to UK sizing. If you are between sizes or wear thicker socks, go up half a size for a roomier fit.'],
      ['Care', 'Wipe clean with a soft, damp cloth. Air dry away from direct heat and use a neutral cleaner to protect the finish.'],
      ['Delivery & Returns', 'Pan India delivery and international shipping. Easy 7-day exchange on unworn pairs with original packaging intact.'],
    ],
  },
  jacket: {
    list: JACKETS,
    sectionId: 'jackets',
    dropLabel: 'DROP 02 · OUTERWEAR',
    eyebrow: (p) => `KITE STUDIO · ${p.tag.toUpperCase()}`,
    breadcrumb: (p) => `KITE / OUTERWEAR / ${p.name.toUpperCase()}`,
    sizeLabel: 'SELECT SIZE',
    sizeNote: () => 'TRUE TO SIZE · RELAXED FIT',
    addLabel: (selected, qty) =>
      qty > 0 ? `In Bag (${qty}) · Add ${selected}` : `Add ${selected} to Bag 🛒`,
    cartKey: jacketKey,
    toCartEntry: jacketToCartEntry,
    accordions: APPAREL_ACCORDIONS,
  },
  pants: {
    list: PANTS,
    sectionId: 'jackets',
    dropLabel: 'DROP 02 · OUTERWEAR',
    eyebrow: (p) => `KITE STUDIO · ${p.tag.toUpperCase()}`,
    breadcrumb: (p) => `KITE / OUTERWEAR / ${p.name.toUpperCase()}`,
    sizeLabel: 'SELECT SIZE',
    sizeNote: () => 'WAIST / BOTTOM SIZES',
    addLabel: (selected, qty) =>
      qty > 0 ? `In Bag (${qty}) · Add ${selected}` : `Add ${selected} to Bag ??`,
    cartKey: pantsKey,
    toCartEntry: pantsToCartEntry,
    accordions: APPAREL_ACCORDIONS,
  },
  hoodie: {
    list: HOODIES,
    sectionId: 'hoodies',
    dropLabel: 'DROP 04 · HOODIES',
    eyebrow: (p) => `KITE STUDIO · ${p.tag.toUpperCase()}`,
    breadcrumb: (p) => `KITE / HOODIES / ${p.name.toUpperCase()}`,
    sizeLabel: 'SELECT SIZE',
    sizeNote: () => 'TRUE TO SIZE · RELAXED FIT',
    addLabel: (selected, qty) =>
      qty > 0 ? `In Bag (${qty}) · Add ${selected}` : `Add ${selected} to Bag 🛒`,
    cartKey: hoodieKey,
    toCartEntry: hoodieToCartEntry,
    accordions: APPAREL_ACCORDIONS,
  },
}

export const PRODUCTS = Object.entries(GROUPS).flatMap(([type, group]) =>
  group.list.map((product, index) => ({
    type,
    id: product.id,
    slug: productSlug(type, product.id),
    index,
    total: group.list.length,
    sectionId: group.sectionId,
    product,
    name: product.name,
    brand: product.brand ?? null,
    price: product.price,
    image: product.image,
    tag: product.tag,
    note: product.note,
    sizes: product.sizes,
    categoryLabel:
      type === 'kick'
        ? product.categoryLabel
        : type === 'jacket'
          ? 'Outerwear'
          : type === 'hoodie'
            ? 'Hoodies'
            : 'Pants',
    eyebrow: group.eyebrow(product),
    breadcrumb: group.breadcrumb(product),
    dropLabel: group.dropLabel,
    sizeLabel: group.sizeLabel,
    sizeNote: group.sizeNote(product),
    accordions: group.accordions,
    wishlistKey: wishlistKey(type, product.id),
    cartKey: group.cartKey(product),
    toCartEntry: (size) => group.toCartEntry(product, size),
    addLabel: (selected, qtyInBag) => group.addLabel(selected, qtyInBag),
  }))
)

const BY_SLUG = new Map(PRODUCTS.map((entry) => [entry.slug, entry]))
const BY_CART_KEY = new Map(PRODUCTS.map((entry) => [entry.cartKey, entry]))

export const getProductBySlug = (slug) => BY_SLUG.get(slug) ?? null
export const productRef = (type, product) =>
  product && product.id ? BY_SLUG.get(productSlug(type, product.id)) ?? null : null
export const productFromBaseKey = (baseKey) => BY_CART_KEY.get(baseKey) ?? null
export const productsBySlugs = (slugs) => slugs.map(getProductBySlug).filter(Boolean)

// Similar items come from the same department (Kicks / Outerwear / Hoodies);
// for kicks, same-category pairs are listed first before filling the row.
export function similarProducts(entry, limit = 4) {
  if (!entry) return []
  const sameType = PRODUCTS.filter((p) => p.type === entry.type && p.slug !== entry.slug)
  const sameCategory =
    entry.type === 'kick'
      ? sameType.filter((p) => p.product.category === entry.product.category)
      : []
  const rest = sameType.filter((p) => !sameCategory.includes(p))
  return [...sameCategory, ...rest].slice(0, limit)
}
