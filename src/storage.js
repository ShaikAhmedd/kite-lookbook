// Safe localStorage persistence for the storefront's bag, wishlist and
// recently viewed products. All are stored as small JSON arrays; malformed or
// unavailable storage (private browsing, quota errors, old data) falls back
// to empty state.

export const CART_STORAGE_KEY = 'kite-lookbook-bag'
export const WISHLIST_STORAGE_KEY = 'kite-lookbook-wishlist'
export const RECENT_STORAGE_KEY = 'kite-lookbook-recent'

function readArray(key) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeArray(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-browsing errors.
  }
}

// Cart entries are full snapshots ({ cartId, baseKey, name, price, size, qty, ... })
// so a saved bag can be restored without re-resolving catalog items.
export function loadCart() {
  return readArray(CART_STORAGE_KEY).filter(
    (item) =>
      item &&
      typeof item.cartId === 'string' &&
      typeof item.name === 'string' &&
      typeof item.price === 'number' &&
      typeof item.qty === 'number' &&
      item.qty > 0
  )
}

export function saveCart(cart) {
  writeArray(CART_STORAGE_KEY, cart)
}

// Wishlist entries are lightweight references ({ type, id }) resolved against
// the product catalogs at render time, so prices and images never go stale.
export function loadWishlist() {
  return readArray(WISHLIST_STORAGE_KEY).filter(
    (entry) =>
      entry &&
      (entry.type === 'kick' || entry.type === 'jacket' || entry.type === 'hoodie') &&
      typeof entry.id === 'string'
  )
}

export function saveWishlist(wishlist) {
  writeArray(WISHLIST_STORAGE_KEY, wishlist)
}

// Recently viewed products are stored as product slugs, most recent first.
export const MAX_RECENT_PRODUCTS = 6

export function loadRecent() {
  return readArray(RECENT_STORAGE_KEY)
    .filter((slug) => typeof slug === 'string')
    .slice(0, MAX_RECENT_PRODUCTS)
}

export function saveRecent(recent) {
  writeArray(RECENT_STORAGE_KEY, recent.slice(0, MAX_RECENT_PRODUCTS))
}
