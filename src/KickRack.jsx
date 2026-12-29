import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { KICKS } from './kicks.js'
import { applyFilters } from './filters.js'
import { formatRupees, kickKey, kickToCartEntry } from './catalog.js'
import { wishlistKey } from './wishlist.js'
import QuickAddButton from './QuickAddButton.jsx'
import WishlistButton from './WishlistButton.jsx'
import KickProductPage from './KickProductPage.jsx'

const pad = (n) => String(n).padStart(2, '0')
const TICKER = `DROP 01 // ${pad(KICKS.length)} KICKS ON THE RACK // NO RESTOCKS // PAN INDIA DELIVERY // WEAR THEM OUT // `

export default function KickRack({
  category,
  bagQtyByKey,
  wishlistKeys,
  onToggleWishlist,
  onAdd,
  search,
  size,
  priceRange,
  onClearFilters,
  requestedKick,
  onClearRequestedKick,
}) {
  const root = useRef(null)
  const leaveTimer = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [keyboard, setKeyboard] = useState(null)
  const [activeKickId, setActiveKickId] = useState(null)
  const [sizeChoice, setSizeChoice] = useState({})
  const [cols, setCols] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches ? 4 : 2
  )

  const visibleKicks = useMemo(() => {
    const baseFiltered = applyFilters(KICKS, { search, size, priceRange })

    let filtered
    if (category === 'running-shoes') {
      // When Running Shoes category is selected, show all running shoes
      filtered = baseFiltered.filter((k) => k.category === 'running-shoes')
    } else if (category === 'converse') {
      // When Converse category is selected, show all converse products
      filtered = baseFiltered.filter((k) => k.category === 'converse')
    } else if (category === 'kicks' || category === 'all') {
      // When searching or filtering, show every matching kick. Only the unfiltered
      // default rack trims running shoes and converse to one featured pair each.
      const isFiltering = Boolean(search.trim()) || size !== 'all' || priceRange !== 'all'
      if (isFiltering) {
        filtered = baseFiltered
      } else {
        const runningShoes = baseFiltered.filter((k) => k.category === 'running-shoes')
        const converseItems = baseFiltered.filter((k) => k.category === 'converse')
        if (runningShoes.length > 0 && converseItems.length > 0) {
          filtered = [runningShoes[0], converseItems[0], ...baseFiltered.filter((k) => k.category !== 'running-shoes' && k.category !== 'converse')]
        } else if (runningShoes.length > 0) {
          filtered = [runningShoes[0], ...baseFiltered.filter((k) => k.category !== 'running-shoes')]
        } else if (converseItems.length > 0) {
          filtered = [converseItems[0], ...baseFiltered.filter((k) => k.category !== 'converse')]
        } else {
          filtered = baseFiltered
        }
      }
    } else {
      // For other specific categories (nike, puma, etc.), filter normally
      filtered = baseFiltered.filter((k) => k.category === category)
    }

    return filtered
  }, [category, search, size, priceRange])
  const activeIndex = hovered ?? keyboard
  const kick = activeIndex === null ? null : visibleKicks[activeIndex] ?? null
  const activeKick = activeKickId ? KICKS.find((k) => k.id === activeKickId) ?? null : null
  const activeKickIndex = activeKick ? KICKS.findIndex((k) => k.id === activeKick.id) : -1

  useEffect(() => {
    setHovered(null)
    setKeyboard(null)
  }, [category, search, size, priceRange])

  useEffect(() => {
    if (requestedKick) {
      setActiveKickId(requestedKick.id)
      onClearRequestedKick?.()
    }
  }, [requestedKick, onClearRequestedKick])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const onChange = (e) => setCols(e.matches ? 4 : 2)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const shelves = []
  for (let i = 0; i < visibleKicks.length; i += cols) shelves.push(visibleKicks.slice(i, i + cols))
  const gridCols = cols === 4 ? 'grid-cols-4 md:gap-x-8' : 'grid-cols-2 gap-x-2'

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('.rack-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, root)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveKickId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!activeKickId) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [activeKickId])

  const cancelLeave = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current)
    leaveTimer.current = null
  }

  useEffect(() => cancelLeave, [])

  const bind = (idx, item) => ({
    onPointerEnter: (e) => {
      if (e.pointerType !== 'mouse') return
      cancelLeave()
      setHovered(idx)
    },
    onPointerLeave: (e) => {
      if (e.pointerType !== 'mouse') return
      cancelLeave()
      leaveTimer.current = setTimeout(() => setHovered(null), 320)
    },
    onFocus: (e) => e.target.matches(':focus-visible') && setKeyboard(idx),
    onBlur: () => setKeyboard(null),
    onClick: () => {
      cancelLeave()
      setHovered(idx)
      setActiveKickId(item.id)
    },
  })

  return (
    <section id="kicks" ref={root} aria-label="Kick rack" className="relative flex min-h-[100dvh] scroll-mt-24 flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6] md:min-h-[max(100dvh,780px)]">
      <div aria-hidden className="rack-wall pointer-events-none absolute inset-0" />
      <div aria-hidden className="rack-ghost pointer-events-none absolute inset-x-0 top-[24%] select-none text-center">KICKS</div>

      <div aria-hidden className="relative z-20 flex overflow-hidden border-b-2 border-[#1C2444] bg-[#FBE8A6] py-1.5 text-[#1C2444]">
        <div className="rack-marquee flex w-max font-mono text-[10px] font-bold tracking-[0.22em] whitespace-nowrap">
          <span>{TICKER.repeat(2)}</span>
          <span>{TICKER.repeat(2)}</span>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-2 px-4 pt-5 sm:gap-3 sm:px-5 md:px-10">
        <div>
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.28em]">KITE // KICKS ARCHIVE · {pad(visibleKicks.length)} PAIRS</p>
          <h2 className="font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">The kick rack<span className="text-[#B4DFE5]">.</span></h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="rack-sticker hidden font-wide text-[10px] font-semibold tracking-wider uppercase sm:inline-block">New Drop</span>
          <p className="font-mono text-[9px] tracking-[0.16em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.18em]">
            <span className="md:hidden">TAP A PAIR FOR DETAILS</span>
            <span className="hidden md:inline">HOVER TO INSPECT · CLICK FOR DETAILS</span>
          </p>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-2.5 pt-8 pb-8 sm:px-4 md:min-h-[540px] md:px-8 md:pt-3">
        {visibleKicks.length === 0 ? (
          <div className="relative z-10 max-w-md rounded-sm border border-[#FBE8A6]/20 bg-[#1C2444]/85 px-8 py-10 text-center">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">KICKS // 0 MATCHES</p>
            <p className="mt-2 font-wide text-lg font-semibold uppercase">
              {search.trim() ? `No kicks match “${search.trim()}”` : 'No kicks match your filters'}
            </p>
            <p className="mt-1 text-xs text-[#B4DFE5]">Try another size or price range, or search “running shoes”, “nike”, “boot”, “crocs”, or “oxford”.</p>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-5 bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444]"
              >
                Show all kicks
              </button>
            )}
          </div>
        ) : (
          <div className="rack-reveal relative flex w-full max-w-[1320px] flex-col gap-[clamp(12px,3vh,36px)]">
            <span aria-hidden className="rack-post absolute -top-5 -bottom-4 left-0" />
            <span aria-hidden className="rack-post absolute -top-5 -bottom-4 right-0" />
            <span aria-hidden className="rack-beam absolute inset-x-0 -top-5 h-4" />
            <span aria-hidden className="rack-floor absolute -bottom-6 inset-x-4 h-8" />

            {shelves.map((shelf, row) => (
              <div key={row} className="rack-reveal relative px-3 md:px-10">
                <div className={`grid items-end gap-x-2 ${gridCols}`}>
                  {shelf.map((item, col) => {
                    const idx = row * cols + col
                    const isActive = activeIndex === idx
                    const dimmed = activeIndex !== null && !isActive
                    return (
                      <button
                        key={item.id}
                        id={`kicks-${item.category}`}
                        type="button"
                        aria-label={`${item.brand} ${item.name}, ${formatRupees(item.price)}`}
                        {...bind(idx, item)}
                        className={`relative flex h-[clamp(112px,17vh,175px)] scroll-mt-24 flex-col items-center justify-end pt-8 transition-[opacity,filter] duration-300 md:h-[clamp(140px,23vh,240px)] ${isActive ? 'z-30' : 'z-10'} ${dimmed ? 'opacity-40 saturate-50' : 'opacity-100'}`}
                      >
                        {isActive && (
                          <span className="rack-tag absolute top-0 left-1/2 z-30 rounded-sm px-3 py-1 font-wide text-[10px] font-semibold uppercase whitespace-nowrap">
                            {item.name} <span className="font-mono text-[9px]">{formatRupees(item.price)}</span>
                          </span>
                        )}
                        <img
                          src={item.image}
                          alt={`${item.brand} ${item.name}`}
                          draggable="false"
                          className={`rack-kick h-full w-full object-contain object-bottom ${isActive ? 'rack-kick-active' : ''}`}
                        />
                      </button>
                    )
                  })}
                </div>

                <div aria-hidden className="rack-plank relative h-5 md:h-6" />
                <div className={`grid gap-x-2 ${gridCols}`}>
                  {shelf.map((item, col) => (
                    <div key={item.id} className="rack-plaque flex items-center justify-between gap-1.5 px-2 py-1.5 font-mono text-[9px] tracking-[0.16em] uppercase">
                      <span className="truncate">{item.categoryLabel}</span>
                      <div className="flex shrink-0 items-center gap-1">
                        <QuickAddButton
                          onClick={() => onAdd(kickToCartEntry(item))}
                          label={`${item.brand} ${item.name}`}
                          inBag={(bagQtyByKey[kickKey(item)] ?? 0) > 0}
                          className="h-6 w-6 text-xs"
                        />
                        <WishlistButton
                          saved={wishlistKeys.has(wishlistKey('kick', item.id))}
                          onToggle={() => onToggleWishlist('kick', item)}
                          label={`${item.brand} ${item.name}`}
                          className="h-6 w-6 text-xs"
                        />
                        <span className="hidden text-[#B4DFE5] sm:inline">{pad(row * cols + col + 1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        onPointerEnter={cancelLeave}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(null)}
        className="relative z-30 border-t-2 border-[#FBE8A6] bg-[#1C2444] px-4 py-3.5 sm:px-5 sm:py-4 md:px-10"
      >
        <div key={kick?.id ?? 'idle'} className="rack-detail mx-auto grid max-w-[1320px] gap-3 md:grid-cols-[1fr_auto_auto] md:items-center md:gap-8">
          {kick ? (
            <>
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#B4DFE5]">
                  {kick.categoryLabel.toUpperCase()} · {kick.tag.toUpperCase()} · {pad(activeIndex + 1)}/{pad(visibleKicks.length)}
                </p>
                <h3 className="font-wide text-xl font-semibold tracking-tight uppercase md:text-2xl">{kick.name}</h3>
                <p className="mt-1 max-w-xl text-xs text-[#B4DFE5]">{kick.note}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5]">UK</span>
                {kick.sizes.map((s) => {
                  const selected = sizeChoice[kick.id] ?? kick.sizes[2]
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-label={`UK size ${s}`}
                      aria-pressed={selected === s}
                      onClick={() => setSizeChoice((old) => ({ ...old, [kick.id]: s }))}
                      className={`h-9 w-9 border-2 font-mono text-xs font-bold transition-colors ${selected === s ? 'border-[#B4DFE5] bg-[#F4976C] text-[#303C6C]' : 'border-[#FBE8A6]/25 bg-[#FBE8A6]/5 text-[#FBE8A6] hover:border-[#B4DFE5]'}`}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-between gap-4 md:justify-end">
                <span className="font-wide text-xl font-semibold text-[#D2FDFF] md:text-2xl">{formatRupees(kick.price)}</span>
                <button
                  type="button"
                  onClick={() => onAdd(kickToCartEntry(kick, sizeChoice[kick.id]))}
                  className="border-2 border-[#303C6C]/40 bg-[#F4976C] px-5 py-3 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#303C6C] shadow-[3px_3px_0_#B4DFE5] transition-transform hover:-translate-y-0.5"
                >
                  {(bagQtyByKey[kickKey(kick)] ?? 0) > 0
                    ? `In Bag (${bagQtyByKey[kickKey(kick)]}) · +1`
                    : 'Add to Bag 🛒'}
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#B4DFE5]">KICK RACK // {pad(visibleKicks.length)} PAIRS</p>
              <p className="font-wide text-xs font-semibold tracking-tight uppercase sm:text-sm md:text-base">
                <span className="md:hidden">Tap any pair for sizes &amp; details</span>
                <span className="hidden md:inline">Hover to inspect · click a pair for the full product page</span>{' '}
                <span className="text-[#B4DFE5]">↗</span>
              </p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeKick && (
          <KickProductPage
            kick={activeKick}
            index={activeKickIndex}
            bagQtyByKey={bagQtyByKey}
            wishlistKeys={wishlistKeys}
            onToggleWishlist={onToggleWishlist}
            sizeChoice={sizeChoice}
            onSize={(id, size) => setSizeChoice((old) => ({ ...old, [id]: size }))}
            onAdd={onAdd}
            onSelect={(selected) => setActiveKickId(selected.id)}
            onClose={() => setActiveKickId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
