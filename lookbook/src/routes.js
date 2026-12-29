import { isKickCategory, sectionForCategory } from './filters.js'
import { getProductBySlug } from './products.js'

export const PRODUCT_ROUTE_PREFIX = '#/product/'
export const CHECKOUT_ROUTE = '#/checkout'
export const CATEGORY_ROUTE_PREFIX = '#/'

// Legacy section/category hashes (#kicks, #jackets-running-shoes, #looks...)
// continue to drive the storefront filter and scroll position.
export function categoryFromHash(hash = window.location.hash) {
  const raw = (hash || '').replace(/^#/, '')
  if (raw === 'looks' || raw === 'kicks' || raw === 'jackets' || raw === 'hoodies') return raw
  const kickId = raw.startsWith('kicks-') ? raw.slice('kicks-'.length) : raw
  if (isKickCategory(kickId)) return kickId
  return 'all'
}

export function hashForCategory(category) {
  if (category === 'kicks' || category === 'jackets' || category === 'hoodies') return `#${category}`
  if (isKickCategory(category)) return `#kicks-${category}`
  return '#looks'
}

export function sectionHashForType(type) {
  if (type === 'kick') return '#kicks'
  if (type === 'jacket') return '#jackets'
  if (type === 'hoodie') return '#hoodies'
  return '#looks'
}

// Resolves the current URL hash into either a dedicated product route or a
// storefront section/category route. Unknown product slugs fall back to Looks.
export function parseRoute(hash = window.location.hash) {
  const raw = (hash || '').replace(/^#/, '')
  if (raw === '/checkout' || raw === 'checkout') {
    return { type: 'checkout' }
  }
  if (raw.startsWith('/product/')) {
    const slug = decodeURIComponent(raw.slice('/product/'.length))
    const entry = getProductBySlug(slug)
    if (entry) return { type: 'product', slug: entry.slug, entry }
    return { type: 'section', category: 'all', sectionId: 'looks' }
  }
  if (raw === '/kicks' || raw === 'kicks' || raw === '/outerwear' || raw === 'outerwear') {
    return { type: 'category', category: raw.replace(/^\//, '') }
  }
  if (raw === 'hoodies-catalog' || raw === '/hoodies') {
    return { type: 'category', category: 'hoodies' }
  }

  const category = categoryFromHash(hash)
  return { type: 'section', category, sectionId: sectionForCategory(category) ?? 'looks' }
}

