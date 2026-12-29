import { KICK_CATEGORIES } from './kicks.js'
import { filterBySearch } from './search.js'

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'looks', label: 'Looks', sectionId: 'looks' },
  { id: 'kicks', label: 'Kicks', sectionId: 'kicks' },
  { id: 'jackets', label: 'Outerwear', sectionId: 'jackets' },
  { id: 'hoodies', label: 'Hoodies', sectionId: 'hoodies' },
]

export const KICK_CATEGORY_IDS = KICK_CATEGORIES.map((c) => c.id)

export function isKickCategory(id) {
  return KICK_CATEGORY_IDS.includes(id)
}

export function sectionForCategory(id) {
  if (id === 'looks') return 'looks'
  if (id === 'jackets') return 'jackets'
  if (id === 'hoodies') return 'hoodies'
  if (id === 'kicks' || isKickCategory(id)) return 'kicks'
  return null
}

export const PRICE_RANGES = [
  { id: 'all', label: 'All prices', min: 0, max: Infinity },
  { id: 'under-3000', label: 'Under ₹3,000', min: 0, max: 2999 },
  { id: '3000-5000', label: '₹3,000 – ₹5,000', min: 3000, max: 5000 },
  { id: 'over-5000', label: 'Above ₹5,000', min: 5001, max: Infinity },
]

export const APPAREL_SIZES = ['S', 'M', 'L', 'XL']
export const FOOTWEAR_SIZES = ['5', '6', '7', '8', '9', '10', '11']

export const DEFAULT_FILTERS = { search: '', size: 'all', priceRange: 'all' }

export function matchesPrice(price, priceRange = 'all') {
  const range = PRICE_RANGES.find((r) => r.id === priceRange) ?? PRICE_RANGES[0]
  return price >= range.min && price <= range.max
}

export function matchesSize(item, size = 'all') {
  if (size === 'all' || !item.sizes) return true
  const label = size.startsWith('UK ') ? size.slice(3) : size
  return item.sizes.includes(label)
}

export function applyFilters(list, { search = '', size = 'all', priceRange = 'all' } = {}) {
  return list.filter(
    (item) =>
      matchesPrice(item.price, priceRange) &&
      matchesSize(item, size) &&
      filterBySearch([item], search).length > 0
  )
}

// Look pieces have no size data, so size filtering applies only to product sections.
export function filterLooks(looks, { search = '', priceRange = 'all' } = {}) {
  return looks.filter(
    (look) =>
      filterBySearch([look], search).length > 0 &&
      look.items.some((item) => matchesPrice(item.price, priceRange))
  )
}
