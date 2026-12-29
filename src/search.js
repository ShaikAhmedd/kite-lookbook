import { buildSearchIndex } from './catalog.js'

const SEARCH_INDEX = buildSearchIndex()

// Filters a list of product-like objects by a free-text search query.
// Matches name, brand, tag, note, word, and look item names/tones (case-insensitive).
export function filterBySearch(list, search) {
  const q = (search || '').trim().toLowerCase()
  if (!q) return list
  return list.filter((item) => {
    const text = [
      item.name,
      item.brand,
      item.tag,
      item.categoryLabel,
      item.note,
      item.word,
      ...(item.items || []).flatMap((i) => [i.name, i.tone]),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return text.includes(q)
  })
}

// Searches across all sections (looks, kicks, jackets, hoodies) for live navbar results.
export function searchCatalog(query) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return []
  const tokens = q.split(/\s+/).filter(Boolean)
  return SEARCH_INDEX.filter((entry) =>
    tokens.every((token) => entry.searchText.includes(token))
  )
}
