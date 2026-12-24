// Filters a list of product-like objects by a free-text search query.
// An item matches if any of its searchable text contains the query
// (case-insensitive). For looks, the look word and its item names are searched.
export function filterBySearch(list, search) {
  const q = search.trim().toLowerCase()
  if (!q) return list
  return list.filter((item) => {
    const text = [
      item.name,
      item.brand,
      item.tag,
      item.word,
      ...(item.items || []).map((i) => i.name),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return text.includes(q)
  })
}
