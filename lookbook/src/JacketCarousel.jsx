import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { JACKETS } from './jackets.js'
import { PANTS } from './pants.js'
import { applyFilters } from './filters.js'
import { formatRupees, jacketKey, jacketToCartEntry, pantsKey, pantsToCartEntry } from './catalog.js'
import { wishlistKey } from './wishlist.js'
import QuickAddButton from './QuickAddButton.jsx'
import WishlistButton from './WishlistButton.jsx'

export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect

const IS_SERVER = typeof window === 'undefined'

export function useMediaQuery(
  query,
  { defaultValue = false, initializeWithValue = true } = {}
) {
  const getMatches = () => (IS_SERVER ? defaultValue : window.matchMedia(query).matches)
  const [matches, setMatches] = useState(() =>
    initializeWithValue ? getMatches() : defaultValue
  )

  useIsomorphicLayoutEffect(() => {
    const mq = window.matchMedia(query)
    const handleChange = () => setMatches(getMatches())
    handleChange()
    mq.addEventListener('change', handleChange)
    return () => mq.removeEventListener('change', handleChange)
  }, [query])

  return matches
}

const glide = { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
const pad = (n) => String(n).padStart(2, '0')

// Pants and jackets live in the same Layer Up carousel; these helpers pick
// the right cart/wishlist keys per item type.
const isPant = (item) => item.type === 'pants'
const itemType = (item) => (isPant(item) ? 'pants' : 'jacket')
const itemBaseKey = (item) => (isPant(item) ? pantsKey(item) : jacketKey(item))
const itemToCartEntry = (item) => (isPant(item) ? pantsToCartEntry(item) : jacketToCartEntry(item))

const JacketFace = memo(function JacketFace({
  jacket,
  index,
  total,
  baseAngle,
  faceWidth,
  radius,
  rotation,
  isCarouselActive,
  didDrag,
  onSelect,
  saved,
  inBag,
  onQuickAdd,
  onToggleWishlist,
}) {
  const transform = useTransform(
    rotation,
    (r) => `rotateY(${r + baseAngle}deg) translateZ(${radius}px)`
  )

  return (
    <motion.div
      className="absolute top-0 flex h-full items-center justify-center p-2"
      style={{
        left: `${-faceWidth / 2}px`,
        width: `${faceWidth}px`,
        transformOrigin: '50% 50%',
        transform,
        willChange: 'transform',
      }}
    >
      <div className="relative flex h-[min(78%,310px)] w-full flex-col sm:h-[min(76%,380px)]">
        <button
          type="button"
          onClick={() => {
            if (isCarouselActive && !didDrag.current) onSelect(jacket)
          }}
          className="jacket-card relative flex h-full w-full flex-col overflow-hidden rounded-sm border border-[#FBE8A6]/15 bg-[#3B487E] text-left transition-colors hover:border-[#B4DFE5]/60"
        >
          <span className="absolute top-2.5 left-3 z-10 font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5]">
            {pad(index + 1)} / {pad(total)}
          </span>
          <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-6 pb-2">
            <img
              src={jacket.image}
              alt={jacket.name}
              draggable="false"
              className="jacket-img pointer-events-none h-full w-full object-contain"
            />
          </div>
          <div className="flex w-full items-center justify-between gap-2 border-t border-[#FBE8A6]/15 px-3 py-2.5">
            <span className="truncate font-wide text-[10px] font-semibold tracking-tight uppercase">
              {jacket.name}
            </span>
            <span className="shrink-0 font-mono text-[9px] text-[#D2FDFF]">{formatRupees(jacket.price)}</span>
          </div>
        </button>
        <QuickAddButton
          onClick={() => onQuickAdd(jacket)}
          label={jacket.name}
          inBag={inBag}
          className="absolute top-2 right-10 z-20 h-7 w-7 text-sm"
        />
        <WishlistButton
          saved={saved}
          onToggle={() => onToggleWishlist(jacket)}
          label={jacket.name}
          className="absolute top-2 right-2 z-20 h-7 w-7 text-xs"
        />
      </div>
    </motion.div>
  )
})

const Carousel = memo(function Carousel({
  visibleJackets,
  handleClick,
  rotation,
  animRef,
  isCarouselActive,
  didDrag,
  wishlistKeys,
  bagQtyByKey,
  onQuickAdd,
  onToggleWishlist,
}) {
  const isScreenSizeSm = useMediaQuery('(max-width: 640px)')
  const isScreenSizeMd = useMediaQuery('(max-width: 1024px)')
  const cylinderWidth = isScreenSizeSm ? 1050 : isScreenSizeMd ? 1450 : 1900
  const faceCount = visibleJackets.length
  const step = 360 / Math.max(1, faceCount)
  const snapAngle = (deg) => Math.round(deg / step) * step
  const faceWidth = cylinderWidth / Math.max(1, faceCount)
  const radius = cylinderWidth / (2 * Math.PI)
  const dragState = useRef(null)

  const handlePointerDown = (e) => {
    if (!isCarouselActive) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    animRef.current?.stop()
    didDrag.current = false
    dragState.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      captured: false,
    }
  }

  const handlePointerMove = (e) => {
    const state = dragState.current
    if (!state || state.pointerId !== e.pointerId) return
    const totalDx = e.clientX - state.startX
    const totalDy = e.clientY - state.startY
    const dx = e.clientX - state.lastX

    if (!state.captured && Math.hypot(totalDx, totalDy) > 6) {
      didDrag.current = true
      state.captured = true
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // Ignore if pointer capture is unavailable.
      }
    }

    if (didDrag.current) {
      const now = performance.now()
      const dt = Math.max(1, now - state.lastTime)
      const instantVelocity = (dx / dt) * 1000
      state.velocity = state.velocity * 0.4 + instantVelocity * 0.6
      state.lastTime = now
      rotation.set(rotation.get() + dx * 0.22)
    }

    state.lastX = e.clientX
  }

  const finishDrag = (e) => {
    const state = dragState.current
    if (!state || state.pointerId !== e.pointerId) return
    dragState.current = null

    if (state.captured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {
        // Ignore if already released.
      }
    }

    if (!didDrag.current) return

    const current = rotation.get()
    const projected = current + state.velocity * 0.12
    let target = snapAngle(projected)
    if (Math.abs(state.velocity) > 380 && target === snapAngle(current)) {
      target += Math.sign(state.velocity) * step
    }
    animRef.current?.stop()
    animRef.current = animate(rotation, target, glide)
  }

  return (
    <div
      className="relative flex h-full w-full cursor-grab items-center justify-center select-none active:cursor-grabbing"
      style={{
        perspective: '1200px',
        perspectiveOrigin: '50% 50%',
        touchAction: 'pan-y',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      {/* Fixed zero-width center pivot: never translates or shifts; only the cards revolve around it */}
      <div
        className="relative h-full w-0 shrink-0"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {visibleJackets.map((item, i) => (
          <JacketFace
            key={item.id}
            jacket={item}
            index={i}
            total={faceCount}
            baseAngle={i * step}
            faceWidth={faceWidth}
            radius={radius}
            rotation={rotation}
            isCarouselActive={isCarouselActive}
            didDrag={didDrag}
            onSelect={handleClick}
            saved={wishlistKeys.has(wishlistKey(itemType(item), item.id))}
            inBag={(bagQtyByKey[itemBaseKey(item)] ?? 0) > 0}
            onQuickAdd={onQuickAdd}
            onToggleWishlist={onToggleWishlist}
          />
        ))}
      </div>
    </div>
  )
})

export default function JacketCarousel({
  bagQtyByKey,
  wishlistKeys,
  onToggleWishlist,
  onAdd,
  search,
  size,
  priceRange,
  onClearFilters,
  onOpenProduct,
}) {
  const [active, setActive] = useState(null)
  const [subset, setSubset] = useState('all')
  const [sizeChoice, setSizeChoice] = useState({})
  const didDrag = useRef(false)
  const animRef = useRef(null)
  const rotation = useMotionValue(0)
  const isCarouselActive = !active

  const visibleJackets = useMemo(() => {
    const base = subset === 'all' ? [...JACKETS, ...PANTS] : subset === 'jackets' ? JACKETS : PANTS
    return applyFilters(base, { search, size, priceRange })
  }, [subset, search, size, priceRange])
  const useCylinder = visibleJackets.length >= 3
  const step = 360 / Math.max(1, visibleJackets.length)
  const snapAngle = (deg) => Math.round(deg / step) * step

  useEffect(() => {
    animRef.current?.stop()
    rotation.set(0)
  }, [subset, search, size, priceRange, rotation])

  useEffect(() => () => animRef.current?.stop(), [])


  const handleClick = (item) => {
    animRef.current?.stop()
    onOpenProduct?.(itemType(item), item)
  }

  const handleClose = () => setActive(null)

  const spin = (dir) => {
    if (!useCylinder) return
    const target = snapAngle(rotation.get()) + dir * step
    animRef.current?.stop()
    animRef.current = animate(rotation, target, glide)
  }



  return (
    <section
      id="jackets"
      aria-label="Jacket carousel"
      className="relative flex min-h-[580px] scroll-mt-12 flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6] md:min-h-[max(100dvh,760px)]"
    >
      <div aria-hidden className="jacket-wall pointer-events-none absolute inset-0" />
      <div aria-hidden className="rack-ghost pointer-events-none absolute inset-x-0 top-[18%] select-none text-center">
        LAYERS
      </div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-2 px-4 pt-5 sm:gap-3 sm:px-5 md:px-10">
        <div>
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.28em]">
            KITE // OUTERWEAR · DROP 02 · {pad(visibleJackets.length)} PIECES
          </p>
          <h2 className="font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">
            Layer up<span className="text-[#B4DFE5]">.</span>
          </h2>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          {['all', 'jackets', 'pants'].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={subset === s}
              onClick={() => {
                setSubset(s)
                setActive(null)
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 font-wide text-[10px] font-semibold tracking-wider uppercase transition-colors ${
                subset === s
                  ? 'bg-[#303C6C] text-[#FBE8A6]'
                  : 'border border-[#303C6C]/20 bg-[#FFF6DA] hover:border-[#F4976C]'
              }`}
            >
              {s === 'all' ? 'ALL' : s === 'jackets' ? 'JACKETS' : 'PANTS'}
            </button>
          ))}
          {useCylinder && (
            <>
              <p className="hidden font-mono text-[10px] tracking-[0.18em] text-[#B4DFE5] md:block">
                DRAG TO SPIN · CLICK TO INSPECT
              </p>
              <button
                type="button"
                aria-label="Previous jacket"
                onClick={() => spin(1)}
                className="h-10 w-10 border-2 border-[#FBE8A6]/25 font-mono text-lg hover:border-[#B4DFE5] hover:text-[#B4DFE5] md:h-9 md:w-9"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next jacket"
                onClick={() => spin(-1)}
                className="h-10 w-10 border-2 border-[#FBE8A6]/25 font-mono text-lg hover:border-[#B4DFE5] hover:text-[#B4DFE5] md:h-9 md:w-9"
              >
                ›
              </button>
            </>
          )}
        </div>
      </div>

      <div className="relative flex min-h-[400px] flex-1 items-center justify-center overflow-hidden px-4 py-6 sm:px-5 sm:py-8 md:min-h-[500px]">
        {visibleJackets.length === 0 ? (
          <div className="relative z-10 max-w-md rounded-sm border border-[#FBE8A6]/20 bg-[#1C2444]/85 px-8 py-10 text-center">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">OUTERWEAR // 0 MATCHES</p>
            <p className="mt-2 font-wide text-lg font-semibold uppercase">
              {search.trim() ? `No jackets match “${search.trim()}”` : 'No jackets match your filters'}
            </p>
            <p className="mt-1 text-xs text-[#B4DFE5]">Try another size or price range, or search “bomber”, “parka”, “puffer”, or “denim”.</p>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-5 bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444]"
              >
                Show all jackets
              </button>
            )}
          </div>
        ) : useCylinder ? (
          <div className="absolute inset-0">
            <Carousel
              visibleJackets={visibleJackets}
              handleClick={handleClick}
              rotation={rotation}
              animRef={animRef}
              isCarouselActive={isCarouselActive}
              didDrag={didDrag}
              wishlistKeys={wishlistKeys}
              bagQtyByKey={bagQtyByKey}
              onQuickAdd={(item) => onAdd(itemToCartEntry(item))}
              onToggleWishlist={(item) => onToggleWishlist(itemType(item), item)}
            />
          </div>
        ) : (
          <div className="relative z-10 flex w-full max-w-3xl flex-wrap items-center justify-center gap-6">
            {visibleJackets.map((jacket, i) => (
              <div
                key={jacket.id}
                className="relative flex h-[340px] w-full max-w-[260px] flex-col sm:h-[380px]"
              >
                <button
                  type="button"
                  onClick={() => handleClick(jacket)}
                  className="jacket-card relative flex h-full w-full flex-col overflow-hidden rounded-sm border border-[#FBE8A6]/20 bg-[#3B487E] text-left transition-transform hover:-translate-y-1"
                >
                  <span className="absolute top-2.5 left-3 z-10 font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5]">
                    {pad(i + 1)} / {pad(visibleJackets.length)}
                  </span>
                  <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-6 pb-2">
                    <img
                      src={jacket.image}
                      alt={jacket.name}
                      draggable="false"
                      className="jacket-img h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-[#FBE8A6]/15 px-3 py-2.5">
                    <span className="truncate font-wide text-[10px] font-semibold tracking-tight uppercase">
                      {jacket.name}
                    </span>
                    <span className="font-mono text-[9px] text-[#D2FDFF]">{formatRupees(jacket.price)}</span>
                  </div>
                </button>
                <QuickAddButton
                  onClick={() => onAdd(itemToCartEntry(jacket))}
                  label={jacket.name}
                  inBag={(bagQtyByKey[itemBaseKey(jacket)] ?? 0) > 0}
                  className="absolute top-2 right-10 z-20 h-7 w-7 text-sm"
                />
                <WishlistButton
                  saved={wishlistKeys.has(wishlistKey(itemType(jacket), jacket.id))}
                  onToggle={() => onToggleWishlist(itemType(jacket), jacket)}
                  label={jacket.name}
                  className="absolute top-2 right-2 z-20 h-7 w-7 text-xs"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="relative z-20 border-t-2 border-[#FBE8A6] bg-[#1C2444] px-4 py-3 sm:px-5 md:px-10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.2em]">
          <span>{useCylinder ? '360° VIEW' : 'FILTERED VIEW'} // {pad(visibleJackets.length)} PIECES</span>
          <span className="text-[#D2FDFF]">
            <span className="md:hidden">SWIPE TO SPIN · TAP FOR DETAILS ↗</span>
            <span className="hidden md:inline">CLICK A LAYER FOR DETAILS ↗</span>
          </span>
        </div>
      </div>


    </section>
  )
}
