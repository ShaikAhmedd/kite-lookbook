import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { JACKETS } from './jackets.js'
import { PANTS } from './pants.js'
import { applyFilters } from './filters.js'
import { formatRupees, jacketKey, jacketToCartEntry, pantsKey, pantsToCartEntry } from './catalog.js'
import { wishlistKey } from './wishlist.js'
import QuickAddButton from './QuickAddButton.jsx'
import WishlistButton from './WishlistButton.jsx'
import JacketCarousel from './JacketCarousel.jsx'
import { useIsomorphicLayoutEffect } from './JacketCarousel.jsx'

const pad = (n) => String(n).padStart(2, '0')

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
  const [active, setActive] = useState(null)
  const didDrag = useRef(false)
  const animRef = useRef(null)
  const rotation = useMotionValue(0)

  const visibleItems = useMemo(() => {
    if (subset === 'all') return [...JACKETS, ...PANTS]
    if (subset === 'jackets') return JACKETS
    return PANTS
  }, [subset, search, size, priceRange])

  const useCylinder = visibleItems.length >= 3
  const step = 360 / Math.max(1, visibleItems.length)
  const snapAngle = (deg) => Math.round(deg / step) * step
  const faceWidth = useCylinder ? (window.innerWidth < 640 ? 1050 : window.innerWidth < 1024 ? 1450 : 1900) / visibleItems.length : 0
  const radius = useCylinder ? faceWidth / (2 * Math.PI) : 0

  useEffect(() => {
    animRef.current?.stop()
    rotation.set(0)
  }, [search, size, priceRange, rotation])

  useEffect(() => () => animRef.current?.stop(), [])

  const handleClick = (item) => {
    animRef.current?.stop()
    window.location.hash = `#/product/${item.slug}`
  }

  const handleSize = (id, s) => {
    // size choice handling
  }

  const spin = (dir) => {
    if (!useCylinder) return
    const target = snapAngle(rotation.get()) + dir * step
    animRef.current?.stop()
    animRef.current = animationFrame ? animationFrame.cancel() : null
    // Simple cylinder spin
    rotation.set(target)
  }

  return (
    <section
      id="outerwear"
      aria-label="Outerwear Layer Up"
      className="relative flex min-h-[580px] scroll-mt-12 flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6] md:min-h-[max(100dvh,760px)]"
    >
      <div aria-hidden className="jacket-wall pointer-events-none absolute inset-0" />
      <div aria-hidden className="rack-ghost pointer-events-none absolute inset-x-0 top-[18%] select-none text-center">LAYERS</div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-2 px-4 pt-5 sm:gap-3 sm:px-5 md:px-10">
        <div>
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.28em]">
            KITE // OUTERWEAR // DROP 02 // {pad(visibleItems.length)} PIECES
          </p>
          <h2 className="font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">
            Layer up<span className="text-[#B4DFE5]">.</span>
          </h2>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {['all', 'jackets', 'pants'].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={subset === s}
              onClick={() => {
                setSubset(s)
                setActive(null)
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 font-wide text-[10px] font-semibold tracking-wider uppercase transition-colors ${subset === s ? 'bg-[#303C6C] text-[#FBE8A6]' : 'border border-[#303C6C]/20 bg-[#FFF6DA] hover:border-[#F4976C]'}`}
            >
              {s === 'all' ? 'ALL' : s === 'jackets' ? 'JACKETS' : 'PANTS'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex min-h-[400px] flex-1 items-center justify-center overflow-hidden px-4 py-6 sm:px-5 sm:py-8 md:min-h-[500px]">
        {visibleItems.length === 0 ? (
          <div className="relative z-10 max-w-md rounded-sm border border-[#FBE8A6]/20 bg-[#1C2444]/85 px-8 py-10 text-center">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">OUTERWEAR // 0 MATCHES</p>
            <p className="mt-2 font-wide text-lg font-semibold uppercase">
              {search.trim() ? `No items match "${search.trim()}"` : 'No items match your filters'}
            </p>
            <p className="mt-1 text-xs text-[#B4DFE5]">Try another size or price range, or search "bomber", "parka", "puffer", or "denim".</p>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-5 bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444]"
              >
                Show all outerwear
              </button>
            )}
          </div>
        ) : useCylinder ? (
          <div className="absolute inset-0">
            <JacketCarousel
              visibleItems={visibleItems}
              handleClick={handleClick}
              rotation={rotation}
              animRef={animRef}
              isCarouselActive={!active}
              didDrag={didDrag}
              wishlistKeys={wishlistKeys}
              bagQtyByKey={bagQtyByKey}
              onQuickAdd={(item) => onAdd(itemType(item) === 'pants' ? pantsToCartEntry(item) : jacketToCartEntry(item))}
              onToggleWishlist={(item) => onToggleWishlist(itemType(item), item)}
            />
          </div>
        ) : (
          <div className="relative z-10 flex w-full max-w-3xl flex-wrap items-center justify-center gap-6">
            {visibleItems.map((item, i) => (
              <div
                key={item.id}
                className="relative flex h-[340px] w-full max-w-[260px] flex-col sm:h-[380px]"
              >
                <button
                  type="button"
                  onClick={() => handleClick(item)}
                  className="jacket-card relative flex h-full w-full flex-col overflow-hidden rounded-sm border border-[#FBE8A6]/20 bg-[#3B487E] text-left transition-transform hover:-translate-y-1"
                >
                  <span className="absolute top-2.5 left-3 z-10 font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5]">
                    {pad(i + 1)} / {pad(visibleItems.length)}
                  </span>
                  <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-6 pb-2">
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable="false"
                      className="jacket-img h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-[#FBE8A6]/15 px-3 py-2.5">
                    <span className="truncate font-wide text-[10px] font-semibold tracking-tight uppercase">
                      {item.name}
                    </span>
                    <span className="font-mono text-[9px] text-[#D2FDFF]">{formatRupees(item.price)}</span>
                  </div>
                </button>
                <QuickAddButton
                  onClick={() => onAdd(itemType(item) === 'pants' ? pantsToCartEntry(item) : jacketToCartEntry(item))}
                  label={item.name}
                  inBag={(bagQtyByKey[itemType(item) === 'pants' ? pantsKey(item) : jacketKey(item)] ?? 0) > 0}
                  className="absolute top-2 right-10 z-20 h-7 w-7 text-sm"
                />
                <WishlistButton
                  saved={wishlistKeys.has(wishlistKey(itemType(item), item.id))}
                  onToggle={() => onToggleWishlist(itemType(item), item)}
                  label={item.name}
                  className="absolute top-2 right-2 z-20 h-7 w-7 text-xs"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="relative z-20 border-t-2 border-[#FBE8A6] bg-[#1C2444] px-4 py-3 sm:px-5 md:px-10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.2em]">
          <span>{useCylinder ? '360° VIEW' : 'FILTERED VIEW'} // {pad(visibleItems.length)} PIECES</span>
          <span className="text-[#D2FDFF]">
            <span className="md:hidden">SWIPE TO SPIN — TAP FOR DETAILS ↗</span>
            <span className="hidden md:inline">CLICK A LAYER FOR DETAILS ↗</span>
          </span>
        </div>
      </div>
    </section>
  )
}

 // Helper to determine item type
 const isPant = (item) => item.type === 'pants'
 const itemType = (item) => (isPant(item) ? 'pants' : 'jacket')
