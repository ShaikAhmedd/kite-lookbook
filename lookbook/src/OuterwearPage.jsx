import { useMemo, useState } from 'react'
import { JACKETS } from './jackets.js'
import { PANTS } from './pants.js'
import { applyFilters } from './filters.js'
import { formatRupees, jacketKey, jacketToCartEntry, pantsKey, pantsToCartEntry } from './catalog.js'
import { wishlistKey } from './wishlist.js'
import WishlistButton from './WishlistButton.jsx'

const pad = (n) => String(n).padStart(2, '0')
const itemType = (item) => item.type === 'pants' ? 'pants' : 'jacket'

export default function OuterwearPage({
  bagQtyByKey,
  wishlistKeys,
  onToggleWishlist,
  onAdd,
  search,
  size,
  priceRange,
  onClearFilters,
}) {
  const [subset, setSubset] = useState('all')

  const visibleItems = useMemo(() => {
    const items = subset === 'all' ? [...JACKETS, ...PANTS] : subset === 'jackets' ? JACKETS : PANTS
    return applyFilters(items, { search, size, priceRange })
  }, [subset, search, size, priceRange])

  return (
    <section
      id="outerwear"
      aria-label="Outerwear"
      className="relative flex min-h-dvh flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6]"
    >
      <div aria-hidden className="jacket-wall pointer-events-none absolute inset-0" />
      <div aria-hidden className="rack-ghost pointer-events-none absolute inset-x-0 top-[16%] select-none text-center">LAYERS</div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 border-b border-[#FBE8A6]/15 px-4 py-6 sm:px-6 md:px-10 md:py-8">
        <div>
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5] sm:text-[10px]">KITE // OUTERWEAR // {pad(visibleItems.length)} PIECES</p>
          <h1 className="mt-1 font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">
            Layer up<span className="text-[#B4DFE5]">.</span>
          </h1>
        </div>
        <div className="flex gap-2" aria-label="Filter outerwear type">
          {['all', 'jackets', 'pants'].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={subset === option}
              onClick={() => setSubset(option)}
              className={`rounded-full px-3 py-1.5 font-wide text-[10px] font-semibold tracking-wider uppercase transition-colors ${subset === option ? 'bg-[#F4976C] text-[#1C2444]' : 'border border-[#FBE8A6]/25 bg-[#1C2444]/60 text-[#FBE8A6] hover:border-[#B4DFE5]'}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 md:px-10 md:py-9">
        {visibleItems.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md border border-[#FBE8A6]/20 bg-[#1C2444]/85 px-8 py-10 text-center">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">OUTERWEAR // 0 MATCHES</p>
            <p className="mt-2 font-wide text-lg font-semibold uppercase">
              {search.trim() ? `No items match “${search.trim()}”` : 'No items match your filters'}
            </p>
            <p className="mt-1 text-xs text-[#B4DFE5]">Try another size or price range, or show all outerwear.</p>
            {onClearFilters && (
              <button
                type="button"
                onClick={() => {
                  setSubset('all')
                  onClearFilters()
                }}
                className="mt-5 bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444]"
              >
                Show all outerwear
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {visibleItems.map((item, index) => {
              const type = itemType(item)
              const key = type === 'pants' ? pantsKey(item) : jacketKey(item)
              const cartEntry = type === 'pants' ? pantsToCartEntry(item) : jacketToCartEntry(item)
              return (
                <article
                  key={item.id}
                  className="group relative flex min-w-0 flex-col overflow-hidden border border-[#FBE8A6]/20 bg-[#1C2444] transition-transform duration-300 hover:-translate-y-1 hover:border-[#F4976C]"
                >
                  <button
                    type="button"
                    onClick={() => { window.location.hash = `#/product/${item.slug}` }}
                    aria-label={`${item.name} product page`}
                    className="flex min-h-0 flex-1 flex-col text-left"
                  >
                    <span className="absolute top-2 left-2 z-10 border border-[#1C2444] bg-[#B4DFE5] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1C2444]">
                      {pad(index + 1)}
                    </span>
                    <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#435292,#1C2444_75%)] p-3 sm:p-5">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[#FBE8A6]/15 px-2.5 py-2.5 sm:px-3">
                      <span className="min-w-0 truncate font-wide text-[9px] font-semibold uppercase tracking-wide sm:text-[10px]">{item.name}</span>
                      <span className="shrink-0 font-mono text-[9px] text-[#D2FDFF] sm:text-[10px]">{formatRupees(item.price)}</span>
                    </div>
                  </button>
                  <WishlistButton
                    saved={wishlistKeys.has(wishlistKey(type, item.id))}
                    onToggle={() => onToggleWishlist(type, item)}
                    label={item.name}
                    className="absolute top-2 right-2 z-20 h-7 w-7 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onAdd(cartEntry)}
                    aria-label={`Quick add ${item.name} to bag`}
                    className="border-t border-[#FBE8A6]/15 bg-[#303C6C]/70 px-3 py-2.5 font-mono text-[9px] font-bold tracking-[0.18em] uppercase transition-colors hover:bg-[#F4976C] hover:text-[#1C2444]"
                  >
                    {(bagQtyByKey[key] ?? 0) > 0 ? `In Bag (${bagQtyByKey[key]}) · + Add` : 'Quick Add +'}
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
