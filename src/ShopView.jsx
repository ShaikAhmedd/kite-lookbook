import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { formatRupees, lookItemKey, lookItemToCartEntry, lookThumbStyle } from './catalog.js'
import { matchesPrice } from './filters.js'

const ZOOM = 2.2
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export default function ShopView({ look, index, open, bagQtyByKey, onAdd, onOpenCart, onClose, priceRange }) {
  const card = useRef(null)
  const zoom = useRef(null)
  const panel = useRef(null)
  const closeButton = useRef(null)
  const [hover, setHover] = useState(null)
  const [pinned, setPinned] = useState(null)
  const focus = hover ?? pinned
  const visibleItems = look.items
    .map((item, i) => ({ item, i }))
    .filter(({ item }) => matchesPrice(item.price, priceRange))
  const entries = visibleItems.map(({ item, i }) => lookItemToCartEntry(look, index, item, i))
  const total = visibleItems.reduce((sum, { item }) => sum + item.price, 0)
  const allAdded = entries.every((e) => (bagQtyByKey[e.baseKey] ?? 0) > 0)

  useEffect(() => {
    const mobile = window.innerWidth < 768
    const hidden = { autoAlpha: 0, xPercent: mobile ? 0 : 100, yPercent: mobile ? 100 : 0 }
    const shown = { autoAlpha: 1, xPercent: 0, yPercent: 0 }
    gsap.to(panel.current, { ...(open ? shown : hidden), duration: 0.7, ease: 'power3.inOut', overwrite: true })
    gsap.to(card.current, { autoAlpha: open ? 1 : 0, scale: open ? 1 : 0.92, duration: 0.6, delay: open ? 0.2 : 0, ease: 'power3.out' })
    if (open) gsap.delayedCall(0.05, () => closeButton.current?.focus({ preventScroll: true }))
    else {
      setHover(null)
      setPinned(null)
    }
  }, [open])

  useEffect(() => {
    setHover(null)
    setPinned(null)
  }, [index])

  useEffect(() => {
    const item = focus === null ? null : look.items[focus]
    const s = item ? ZOOM : 1
    // Centre the garment, without panning past the edges of the photo
    const move = (p) => (item ? clamp(50 - p * s, 100 - 100 * s, 0) : 0)
    gsap.to(zoom.current, { scale: s, xPercent: move(item?.x), yPercent: move(item?.y), duration: 0.8, ease: 'power3.inOut', overwrite: true })
    gsap.to(zoom.current.querySelectorAll('[data-spot]'), { scale: 1 / s, duration: 0.8, ease: 'power3.inOut' })
  }, [focus, look])

  const toggle = (i) => setPinned((p) => (p === i ? null : i))
  const hoverProps = (i) => ({
    onPointerEnter: (e) => e.pointerType === 'mouse' && setHover(i),
    onPointerLeave: () => setHover(null),
  })

  return (
    <div inert={!open} className={`absolute inset-0 z-40 overflow-hidden ${open ? '' : 'pointer-events-none'}`}>
      <div className="absolute inset-x-0 top-0 bottom-[52%] flex items-center justify-center p-3 md:right-[360px] md:bottom-0 md:p-6 [container-type:size]">
        <div ref={card} className="invisible relative aspect-[3/4] w-[min(100cqw,75cqh)] overflow-hidden rounded-2xl bg-[#FFF6DA] shadow-2xl">
          <div ref={zoom} className="absolute inset-0 origin-top-left">
            <img src={look.shot} alt={`${look.word} outfit`} className="h-full w-full object-contain" />
            {visibleItems.map(({ item, i }) => (
              <div key={`${index}-${i}`} className="absolute h-0 w-0" style={{ left: `${item.x}%`, top: `${item.y}%` }}>
                <div data-spot className="relative h-0 w-0">
                  <button
                    type="button"
                    {...hoverProps(i)}
                    onClick={() => toggle(i)}
                    aria-label={item.name}
                    className={`absolute -top-4 -left-4 h-8 w-8 rounded-full border-2 border-[#303C6C] font-mono text-xs text-[#FBE8A6] shadow-lg md:-top-3.5 md:-left-3.5 md:h-7 md:w-7 ${focus === i ? 'bg-[#F4976C] text-[#303C6C]' : 'bg-[#303C6C]'}`}
                  >
                    {i + 1}
                  </button>
                  {focus === i && (
                    <span className={`absolute -top-3 max-w-[160px] truncate rounded-full bg-[#FBE8A6] px-3 py-1 text-xs font-medium whitespace-nowrap text-[#303C6C] shadow sm:max-w-none ${item.x > 60 ? 'right-5' : 'left-5'}`}>
                      {item.name}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside
        ref={panel}
        aria-label="In this look"
        className="invisible absolute inset-x-0 bottom-0 flex h-[52%] flex-col rounded-t-2xl bg-[#1C2444] text-[#FBE8A6] md:inset-y-0 md:right-0 md:left-auto md:h-auto md:w-[360px] md:rounded-none"
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2.5 sm:px-5 sm:pt-5 sm:pb-3">
          <h2 className="font-wide text-base font-semibold sm:text-lg">
            In this look <span className="font-mono text-[10px] font-normal text-[#B4DFE5]">{visibleItems.length} PIECES</span>
          </h2>
          <button ref={closeButton} type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-[#FBE8A6]/10">✕</button>
        </div>

        <ul className="min-h-0 flex-1 overflow-y-auto px-3">
          {visibleItems.map(({ item, i }) => {
            const qty = bagQtyByKey[lookItemKey(index, i)] ?? 0
            return (
              <li key={`${index}-${i}`} {...hoverProps(i)} className={`flex items-center gap-3 rounded-xl p-2 ${focus === i ? 'bg-[#F4976C]/25' : ''}`}>
                <button type="button" onClick={() => toggle(i)} aria-pressed={pinned === i} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className="h-14 w-14 shrink-0 rounded-lg bg-[#FBE8A6]" style={lookThumbStyle({ shot: look.shot, x: item.x, y: item.y })} />
                  <span className="min-w-0">
                    <span className="block font-mono text-[10px] text-[#B4DFE5]">{i + 1} · {item.tone.toUpperCase()}</span>
                    <span className="block truncate text-sm font-semibold">{item.name}</span>
                    <span className="block font-mono text-xs text-[#D2FDFF]">{formatRupees(item.price)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onAdd(entries[i])}
                  aria-label={`Add ${item.name} to bag`}
                  className={`flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full border px-2 font-mono text-xs transition-colors ${
                    qty > 0
                      ? 'border-[#F4976C] bg-[#F4976C] font-bold text-[#1C2444]'
                      : 'border-[#B4DFE5]/50 text-[#B4DFE5] hover:border-[#F4976C] hover:text-[#F4976C]'
                  }`}
                >
                  {qty > 0 ? `${qty}+` : '+'}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="space-y-2 border-t border-[#FBE8A6]/15 px-4 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-4">
          <button
            type="button"
            onClick={() => onAdd(entries)}
            className="flex w-full justify-between rounded-full bg-[#F4976C] px-5 py-3 text-sm font-semibold text-[#303C6C] transition-colors hover:bg-[#FBE8A6]"
          >
            <span>{allAdded ? 'Add full look again' : 'Add full look'}</span>
            <span className="font-mono">{formatRupees(total)}</span>
          </button>
          {allAdded && onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              className="w-full rounded-full border border-[#B4DFE5]/40 py-2 font-mono text-[10px] tracking-[0.2em] text-[#D2FDFF] uppercase hover:border-[#B4DFE5]"
            >
              View bag ↗
            </button>
          )}
        </div>
      </aside>
    </div>
  )
}
