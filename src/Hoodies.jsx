import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { HOODIES } from './hoodies.js'
import { applyFilters } from './filters.js'
import { formatRupees, hoodieKey, hoodieToCartEntry } from './catalog.js'
import { wishlistKey } from './wishlist.js'
import WishlistButton from './WishlistButton.jsx'
import HoodieProductPage from './HoodieProductPage.jsx'

const pad = (n) => String(n).padStart(2, '0')
const TICKER = 'HOODIES · KITE STUDIO · FIVE EDITIONS · '

export default function Hoodies({
  bagQtyByKey,
  wishlistKeys,
  onToggleWishlist,
  onAdd,
  search,
  size,
  priceRange,
  onClearFilters,
  requestedHoodie,
  onClearRequestedHoodie,
}) {
  const [active, setActive] = useState(null)
  const [sizeChoice, setSizeChoice] = useState({})
  const visibleHoodies = useMemo(() => applyFilters(HOODIES, { search, size, priceRange }), [search, size, priceRange])
  const count = visibleHoodies.length

  useEffect(() => {
    if (requestedHoodie) {
      setActive(requestedHoodie)
      onClearRequestedHoodie?.()
    }
  }, [requestedHoodie, onClearRequestedHoodie])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setActive(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!active) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [active])

  const activeIndex = active ? HOODIES.findIndex((p) => p.id === active.id) : -1

  return (
    <section
      id="hoodies"
      aria-label="Hoodies"
      className="relative flex scroll-mt-12 flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6] md:min-h-[max(100dvh,760px)]"
    >
      <div aria-hidden className="rack-wall pointer-events-none absolute inset-0" />
      <div aria-hidden className="rack-ghost pointer-events-none absolute inset-x-0 top-[16%] select-none text-center">HOODIES</div>

      <div aria-hidden className="relative z-20 flex overflow-hidden border-b-2 border-[#1C2444] bg-[#F4976C] py-1.5 text-[#1C2444]">
        <div className="rack-marquee flex w-max font-mono text-[10px] font-bold tracking-[0.22em] whitespace-nowrap">
          <span>{TICKER.repeat(2)}</span>
          <span>{TICKER.repeat(2)}</span>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-2 px-4 pt-5 sm:gap-3 sm:px-5 sm:pt-6 md:px-10">
        <div>
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.28em]">KITE // HOODIES · {pad(count)} EDITIONS</p>
          <h2 className="font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">
            Hoodies<span className="text-[#B4DFE5]">.</span>
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="rack-sticker hidden font-wide text-[10px] font-semibold tracking-wider uppercase sm:inline-block">Limited</span>
          <p className="font-mono text-[9px] tracking-[0.16em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.18em]">
            <span className="md:hidden">TAP AN EDITION FOR DETAILS</span>
            <span className="hidden md:inline">CLICK AN EDITION FOR DETAILS</span>
          </p>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-3 py-5 sm:px-4 sm:py-6 md:min-h-[500px] md:px-10 md:py-8">
        {visibleHoodies.length === 0 ? (
          <div className="max-w-md rounded-sm border border-[#FBE8A6]/20 bg-[#1C2444]/85 px-8 py-10 text-center">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">HOODIES // 0 MATCHES</p>
            <p className="mt-2 font-wide text-lg font-semibold uppercase">
              {search.trim() ? `No editions match “${search.trim()}”` : 'No editions match your filters'}
            </p>
            <p className="mt-1 text-xs text-[#B4DFE5]">Try another size or price range, or search “hoodie”, “harry potter”, “spiderman”, or “doomdays”.</p>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-5 bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444]"
              >
                Show all editions
              </button>
            )}
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-[1320px] grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
            {visibleHoodies.map((item, i) => {
              const qty = bagQtyByKey[hoodieKey(item)] ?? 0
              return (
                <div
                  key={item.id}
                  className="group relative flex flex-col overflow-hidden border border-[#FBE8A6]/20 bg-[#1C2444] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#F4976C] hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                >
                  <button
                    type="button"
                    onClick={() => setActive(item)}
                    aria-label={`${item.name} product page`}
                    className="flex flex-1 flex-col text-left"
                  >
                    <span className="absolute top-2 left-2 z-10 border border-[#1C2444] bg-[#B4DFE5] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1C2444]">
                      {pad(i + 1)}
                    </span>
                    <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#435292,#1C2444_75%)] p-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[#FBE8A6]/15 px-2.5 py-2.5 sm:px-3">
                      <span className="min-w-0 truncate font-wide text-[9px] font-semibold uppercase tracking-wide text-[#FBE8A6] sm:text-[10px]">
                        {item.name}
                      </span>
                      <span className="shrink-0 font-mono text-[9px] text-[#D2FDFF] sm:text-[10px]">{formatRupees(item.price)}</span>
                    </div>
                  </button>
                  <WishlistButton
                    saved={wishlistKeys.has(wishlistKey('hoodie', item.id))}
                    onToggle={() => onToggleWishlist('hoodie', item)}
                    label={item.name}
                    className="absolute top-2 right-2 z-20 h-7 w-7 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onAdd(hoodieToCartEntry(item, sizeChoice[item.id]))}
                    aria-label={`Quick add ${item.name} to bag`}
                    className={`border-t border-[#FBE8A6]/15 px-3 py-2.5 font-mono text-[9px] font-bold tracking-[0.18em] uppercase transition-colors md:py-2 ${
                      qty > 0
                        ? 'bg-[#B4DFE5] text-[#1C2444] hover:bg-[#F4976C]'
                        : 'bg-[#303C6C]/70 text-[#FBE8A6] hover:bg-[#F4976C] hover:text-[#1C2444]'
                    }`}
                  >
                    {qty > 0 ? `In Bag (${qty}) · + Add` : 'Quick Add +'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="relative z-20 border-t-2 border-[#FBE8A6] bg-[#1C2444] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 md:px-10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.2em]">
          <span>HOODIES // {pad(count)} EDITIONS</span>
          <span className="text-[#D2FDFF]">
            <span className="md:hidden">TAP A CARD FOR DETAILS ↗</span>
            <span className="hidden md:inline">CLICK A CARD FOR THE FULL PRODUCT PAGE ↗</span>
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {active && (
          <HoodieProductPage
            item={active}
            index={activeIndex}
            bagQtyByKey={bagQtyByKey}
            wishlistKeys={wishlistKeys}
            onToggleWishlist={onToggleWishlist}
            sizeChoice={sizeChoice}
            onSize={(id, size) => setSizeChoice((old) => ({ ...old, [id]: size }))}
            onAdd={onAdd}
            onSelect={setActive}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
