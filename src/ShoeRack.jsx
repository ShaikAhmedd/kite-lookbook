import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { SHOES } from './shoes.js'
import { filterBySearch } from './search.js'
import { formatRupees, shoeKey, shoeToCartEntry } from './catalog.js'
import ShoeProductPage from './ShoeProductPage.jsx'

const TICKER = 'DROP 01 // 07 PAIRS ON THE RACK // NO RESTOCKS // PAN INDIA DELIVERY // WEAR THEM OUT // '
const pad = (n) => String(n).padStart(2, '0')

export default function ShoeRack({
  bagQtyByKey,
  onAdd,
  search,
  onClearSearch,
  requestedShoe,
  onClearRequestedShoe,
}) {
  const root = useRef(null)
  const leaveTimer = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [keyboard, setKeyboard] = useState(null)
  const [activeShoeId, setActiveShoeId] = useState(null)
  const [sizeChoice, setSizeChoice] = useState({})
  const [cols, setCols] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches ? 4 : 2
  )

  const visibleShoes = useMemo(() => filterBySearch(SHOES, search || ''), [search])
  const activeIndex = hovered ?? keyboard
  const shoe = activeIndex === null ? null : visibleShoes[activeIndex] ?? null
  const activeShoe = activeShoeId ? SHOES.find((s) => s.id === activeShoeId) ?? null : null
  const activeShoeIndex = activeShoe ? SHOES.findIndex((s) => s.id === activeShoe.id) : -1

  useEffect(() => {
    setHovered(null)
    setKeyboard(null)
  }, [search])

  useEffect(() => {
    if (requestedShoe) {
      setActiveShoeId(requestedShoe.id)
      onClearRequestedShoe?.()
    }
  }, [requestedShoe, onClearRequestedShoe])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const onChange = (e) => setCols(e.matches ? 4 : 2)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const shelves = []
  for (let i = 0; i < visibleShoes.length; i += cols) shelves.push(visibleShoes.slice(i, i + cols))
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
      if (e.key === 'Escape') setActiveShoeId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!activeShoeId) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [activeShoeId])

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
      setActiveShoeId(item.id)
    },
  })

  return (
    <section id="shoes" ref={root} aria-label="Shoe rack" className="relative flex flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6] md:min-h-[max(100dvh,780px)]">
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
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5] sm:text-[10px] sm:tracking-[0.28em]">KITE // FOOTWEAR ARCHIVE · {pad(visibleShoes.length)} PAIRS</p>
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
        {visibleShoes.length === 0 ? (
          <div className="relative z-10 max-w-md rounded-sm border border-[#FBE8A6]/20 bg-[#1C2444]/85 px-8 py-10 text-center">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">FOOTWEAR // 0 MATCHES</p>
            <p className="mt-2 font-wide text-lg font-semibold uppercase">No shoes match “{search.trim()}”</p>
            <p className="mt-1 text-xs text-[#B4DFE5]">Try “adidas”, “nike”, “boot”, or “oxford”.</p>
            {onClearSearch && (
              <button
                type="button"
                onClick={onClearSearch}
                className="mt-5 bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444]"
              >
                Show all pairs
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
                        type="button"
                        aria-label={`${item.brand} ${item.name}, ${formatRupees(item.price)}`}
                        {...bind(idx, item)}
                        className={`relative flex h-[clamp(112px,17vh,175px)] flex-col items-center justify-end pt-8 transition-[opacity,filter] duration-300 md:h-[clamp(140px,23vh,240px)] ${isActive ? 'z-30' : 'z-10'} ${dimmed ? 'opacity-40 saturate-50' : 'opacity-100'}`}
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
                          className={`rack-shoe h-full w-full object-contain object-bottom ${isActive ? 'rack-shoe-active' : ''}`}
                        />
                      </button>
                    )
                  })}
                </div>

                <div aria-hidden className="rack-plank relative h-5 md:h-6" />
                <div className={`grid gap-x-2 ${gridCols}`}>
                  {shelf.map((item, col) => (
                    <div key={item.id} className="rack-plaque flex items-center justify-between gap-2 px-2 py-1.5 font-mono text-[9px] tracking-[0.16em] uppercase">
                      <span className="truncate">{item.brand}</span>
                      <span className="text-[#B4DFE5]">{pad(row * cols + col + 1)}</span>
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
        <div key={shoe?.id ?? 'idle'} className="rack-detail mx-auto grid max-w-[1320px] gap-3 md:grid-cols-[1fr_auto_auto] md:items-center md:gap-8">
          {shoe ? (
            <>
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#B4DFE5]">
                  {shoe.brand.toUpperCase()} · {shoe.tag.toUpperCase()} · {pad(activeIndex + 1)}/{pad(visibleShoes.length)}
                </p>
                <h3 className="font-wide text-xl font-semibold tracking-tight uppercase md:text-2xl">{shoe.name}</h3>
                <p className="mt-1 max-w-xl text-xs text-[#B4DFE5]">{shoe.note}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5]">UK</span>
                {shoe.sizes.map((s) => {
                  const selected = sizeChoice[shoe.id] ?? shoe.sizes[2]
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-label={`UK size ${s}`}
                      aria-pressed={selected === s}
                      onClick={() => setSizeChoice((old) => ({ ...old, [shoe.id]: s }))}
                      className={`h-9 w-9 border-2 font-mono text-xs font-bold transition-colors ${selected === s ? 'border-[#B4DFE5] bg-[#F4976C] text-[#303C6C]' : 'border-[#FBE8A6]/25 bg-[#FBE8A6]/5 text-[#FBE8A6] hover:border-[#B4DFE5]'}`}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-between gap-4 md:justify-end">
                <span className="font-wide text-xl font-semibold text-[#D2FDFF] md:text-2xl">{formatRupees(shoe.price)}</span>
                <button
                  type="button"
                  onClick={() => onAdd(shoeToCartEntry(shoe, sizeChoice[shoe.id]))}
                  className="border-2 border-[#303C6C]/40 bg-[#F4976C] px-5 py-3 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#303C6C] shadow-[3px_3px_0_#B4DFE5] transition-transform hover:-translate-y-0.5"
                >
                  {(bagQtyByKey[shoeKey(shoe)] ?? 0) > 0
                    ? `In Bag (${bagQtyByKey[shoeKey(shoe)]}) · +1`
                    : 'Add to Bag 🛒'}
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#B4DFE5]">SHOE RACK // {pad(visibleShoes.length)} PAIRS</p>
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
        {activeShoe && (
          <ShoeProductPage
            shoe={activeShoe}
            index={activeShoeIndex}
            bagQtyByKey={bagQtyByKey}
            sizeChoice={sizeChoice}
            onSize={(id, size) => setSizeChoice((old) => ({ ...old, [id]: size }))}
            onAdd={onAdd}
            onSelect={(selected) => setActiveShoeId(selected.id)}
            onClose={() => setActiveShoeId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
