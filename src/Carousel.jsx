import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { LOOKS } from './looks.js'
import { filterLooks } from './filters.js'

// Maps a filtered index relative to the active filtered index into a centered offset.
function offsetOf(pos, activePos, count) {
  if (count <= 1) return 0
  let d = pos - activePos
  const half = Math.floor(count / 2)
  if (d > half) d -= count
  if (d < -half) d += count
  return d
}

export default function Carousel({ active, open, onSelect, onStep, onOpen, search, priceRange, onClearFilters }) {
  const visibleLooks = useMemo(() => filterLooks(LOOKS, { search, priceRange }), [search, priceRange])
  const visibleIndices = useMemo(() => visibleLooks.map((l) => LOOKS.indexOf(l)), [visibleLooks])
  const stage = useRef(null)
  const figures = useRef({})
  const words = useRef({})
  const previous = useRef({})
  const swipe = useRef(null)
  const didSwipe = useRef(false)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(stage.current)
    return () => ro.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!width) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduced ? 0 : 0.75
    const mobile = width < 768
    const gap = width * (mobile ? 0.44 : 0.19)
    const count = visibleIndices.length
    const activePos = Math.max(0, visibleIndices.indexOf(active))

    if (count === 0) {
      previous.current = {}
      return
    }

    const activeSet = new Set(visibleIndices)
    Object.keys(previous.current).forEach((k) => {
      if (!activeSet.has(Number(k))) delete previous.current[k]
    })

    visibleIndices.forEach((origIdx, pos) => {
      const el = figures.current[origIdx]
      if (!el) return
      const d = offsetOf(pos, activePos, count)
      const far = Math.abs(d)
      const tier = Math.min(far, 2)
      const hidden = far > 2
      const last = previous.current[origIdx]
      if (last !== undefined && count > 3 && Math.abs(d - last) > 2) {
        gsap.set(el, { x: Math.sign(d) * gap * 3, autoAlpha: 0 })
      }
      previous.current[origIdx] = d
      el.style.zIndex = hidden ? 0 : 10 - far
      gsap.to(el, {
        xPercent: -50,
        x: d * gap,
        scale: [1, 0.84, 0.72][tier],
        autoAlpha: hidden || open || (mobile && tier === 2) ? 0 : [1, 0.92, 0.45][tier],
        filter: `blur(${[0, 0, 6][tier]}px)`,
        duration,
        ease: 'power3.inOut',
        overwrite: true,
      })
    })

    visibleIndices.forEach((origIdx, pos) => {
      const el = words.current[origIdx]
      if (!el) return
      const isCurrent = pos === activePos
      gsap.to(el, {
        opacity: isCurrent && !open ? 0.16 : 0,
        scale: isCurrent ? 1 : 0.94,
        duration,
        overwrite: true,
      })
    })
  }, [active, open, width, visibleIndices])

  const handlePointerDown = (e) => {
    if (open || visibleIndices.length <= 1) return
    didSwipe.current = false
    swipe.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e) => {
    const start = swipe.current
    swipe.current = null
    if (!start || !onStep) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      didSwipe.current = true
      onStep(dx < 0 ? 1 : -1)
    }
  }

  return (
    <div
      ref={stage}
      inert={open}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { swipe.current = null }}
      style={{ touchAction: 'pan-y' }}
      className="absolute inset-x-0 top-0 bottom-[210px] overflow-hidden sm:bottom-[190px] md:bottom-24"
    >
      {visibleLooks.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#303C6C]">
          <p className="font-mono text-[10px] tracking-[0.26em] text-[#303C6C]/70">
            LOOKBOOK // 0 MATCHES
          </p>
          <p className="mt-2 font-wide text-xl font-semibold md:text-2xl">
            {search.trim() ? `No looks match “${search.trim()}”.` : 'No looks match your filters.'}
          </p>
          <p className="mt-1 text-sm text-[#303C6C]/75">
            Scroll below to see other drops or clear the active filters.
          </p>
          {onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-5 rounded-full bg-[#F4976C] px-5 py-2.5 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#303C6C]"
            >
              Show all looks
            </button>
          )}
        </div>
      ) : (
        <>
          {visibleLooks.map((l) => {
            const origIdx = LOOKS.indexOf(l)
            return (
              <span
                key={`word-${l.word}`}
                ref={(el) => {
                  if (el) words.current[origIdx] = el
                  else delete words.current[origIdx]
                }}
                aria-hidden
                style={{ color: l.colour, fontSize: `${Math.min(17, 102 / l.word.length)}vw` }}
                className="pointer-events-none absolute inset-x-0 top-[14%] px-2 text-center font-wide leading-none whitespace-nowrap font-light opacity-0 md:top-[18%]"
              >
                {l.word}
              </span>
            )
          })}
          {visibleLooks.map((l) => {
            const origIdx = LOOKS.indexOf(l)
            return (
              <button
                key={`fig-${l.word}`}
                type="button"
                ref={(el) => {
                  if (el) figures.current[origIdx] = el
                  else delete figures.current[origIdx]
                }}
                onClick={() => {
                  if (didSwipe.current) {
                    didSwipe.current = false
                    return
                  }
                  if (origIdx === active) onOpen()
                  else onSelect(origIdx)
                }}
                aria-label={origIdx === active ? `Shop the ${l.word} look` : `Show ${l.word} look`}
                style={{ height: `${l.height}%` }}
                className="absolute bottom-[2%] left-1/2 origin-bottom"
              >
                {l.full && (
                  <span className="absolute bottom-0 left-1/2 h-5 w-3/5 -translate-x-1/2 rounded-[50%] bg-[#303C6C]/30 blur-md" />
                )}
                <img
                  src={l.model}
                  alt=""
                  draggable="false"
                  style={
                    l.fadeTo && {
                      maskImage: `linear-gradient(to bottom, #000 ${l.fadeFrom}%, transparent ${l.fadeTo}%)`,
                    }
                  }
                  className={`relative h-full w-auto max-w-none ${l.full ? '' : 'fade-bottom'}`}
                />
              </button>
            )
          })}
        </>
      )}
    </div>
  )
}
