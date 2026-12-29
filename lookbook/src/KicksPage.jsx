import { useMemo, useState } from 'react'
import { KICKS, KICK_CATEGORIES } from './kicks.js'
import { applyFilters } from './filters.js'
import { formatRupees, kickKey, kickToCartEntry } from './catalog.js'
import { productSlug } from './products.js'
import { wishlistKey } from './wishlist.js'
import WishlistButton from './WishlistButton.jsx'

const pad = (n) => String(n).padStart(2, '0')

export default function KicksPage({
  bagQtyByKey,
  wishlistKeys,
  onToggleWishlist,
  onAdd,
  search,
  size,
  priceRange,
  onClearFilters,
}) {
  const [category, setCategory] = useState('all')
  const categoryItems = useMemo(
    () => category === 'all' ? KICKS : KICKS.filter((item) => item.category === category),
    [category]
  )
  const visibleKicks = useMemo(
    () => applyFilters(categoryItems, { search, size, priceRange }),
    [categoryItems, search, size, priceRange]
  )

  return (
    <section
      id="kicks"
      aria-label="Kicks products"
      className="relative flex min-h-dvh flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6]"
    >
      <div aria-hidden className="rack-wall pointer-events-none absolute inset-0" />
      <div aria-hidden className="rack-ghost pointer-events-none absolute inset-x-0 top-[16%] select-none text-center">KICKS</div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 border-b border-[#FBE8A6]/15 px-4 py-6 sm:px-6 md:px-10 md:py-8">
        <div>
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5] sm:text-[10px]">KITE // KICKS ARCHIVE // {pad(visibleKicks.length)} PAIRS</p>
          <h1 className="mt-1 font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">
            The kick rack<span className="text-[#B4DFE5]">.</span>
          </h1>
        </div>
        <label className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-[#B4DFE5] uppercase">
          <span>Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="border border-[#FBE8A6]/25 bg-[#1C2444] px-3 py-2 text-[#FBE8A6] outline-none focus:border-[#B4DFE5]"
          >
            <option value="all">All kicks</option>
            {KICK_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 md:px-10 md:py-9">
        {visibleKicks.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md border border-[#FBE8A6]/20 bg-[#1C2444]/85 px-8 py-10 text-center">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">KICKS // 0 MATCHES</p>
            <p className="mt-2 font-wide text-lg font-semibold uppercase">
              {search.trim() ? `No kicks match “${search.trim()}”` : 'No kicks match your filters'}
            </p>
            <p className="mt-1 text-xs text-[#B4DFE5]">Try another category, size, or price range.</p>
            {onClearFilters && (
              <button
                type="button"
                onClick={() => {
                  setCategory('all')
                  onClearFilters()
                }}
                className="mt-5 bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444]"
              >
                Show all kicks
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {visibleKicks.map((item, index) => {
              const key = kickKey(item)
              const qty = bagQtyByKey[key] ?? 0
              return (
                <article
                  key={item.id}
                  className="group relative flex min-w-0 flex-col overflow-hidden border border-[#FBE8A6]/20 bg-[#1C2444] transition-transform duration-300 hover:-translate-y-1 hover:border-[#F4976C]"
                >
                  <button
                    type="button"
                    onClick={() => { window.location.hash = `#/product/${productSlug('kick', item.id)}` }}
                    aria-label={`${item.name} product page`}
                    className="flex min-h-0 flex-1 flex-col text-left"
                  >
                    <span className="absolute top-2 left-2 z-10 border border-[#1C2444] bg-[#B4DFE5] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1C2444]">
                      {pad(index + 1)}
                    </span>
                    <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#435292,#1C2444_75%)] p-3 sm:p-5">
                      <img
                        src={item.image}
                        alt={`${item.brand} ${item.name}`}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="border-t border-[#FBE8A6]/15 px-2.5 py-2.5 sm:px-3">
                      <p className="truncate font-mono text-[8px] tracking-[0.14em] text-[#B4DFE5] uppercase">{item.categoryLabel}</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate font-wide text-[9px] font-semibold uppercase tracking-wide sm:text-[10px]">{item.name}</span>
                        <span className="shrink-0 font-mono text-[9px] text-[#D2FDFF] sm:text-[10px]">{formatRupees(item.price)}</span>
                      </div>
                    </div>
                  </button>
                  <WishlistButton
                    saved={wishlistKeys.has(wishlistKey('kick', item.id))}
                    onToggle={() => onToggleWishlist('kick', item)}
                    label={item.name}
                    className="absolute top-2 right-2 z-20 h-7 w-7 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onAdd(kickToCartEntry(item))}
                    aria-label={`Quick add ${item.name} to bag`}
                    className="border-t border-[#FBE8A6]/15 bg-[#303C6C]/70 px-3 py-2.5 font-mono text-[9px] font-bold tracking-[0.18em] uppercase transition-colors hover:bg-[#F4976C] hover:text-[#1C2444]"
                  >
                    {qty > 0 ? `In Bag (${qty}) · + Add` : 'Quick Add +'}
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
