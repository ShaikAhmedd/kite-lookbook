import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { LOOKS } from './looks.js'
import { filterBySearch } from './search.js'

const COUNT = LOOKS.length
// -2 (far left) ... 0 (centre) ... 2 (far right)
const offsetOf = (i, active) => ((i - active + COUNT + 2) % COUNT) - 2

export default function Carousel({ active, open, onSelect, onOpen, search }) {
  const visibleLooks = filterBySearch(LOOKS, search || '')
  const stage = useRef(null)
  const figures = useRef([])
  const words = useRef([])
  const previous = useRef([])
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(stage.current)
    return () => ro.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!width) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduced ? 0 : 0.8
    const mobile = width < 768
    const gap = width * (mobile ? 0.42 : 0.19)

    figures.current.forEach((el, i) => {
      const d = offsetOf(i, active)
      const far = Math.abs(d)
      const tier = Math.min(far, 2)
      const hidden = far > 2
      const last = previous.current[i]
      // A figure wrapping from one end to the other enters from outside the stage
      if (last !== undefined && Math.abs(d - last) > 2) {
        gsap.set(el, { x: Math.sign(d) * gap * 3, autoAlpha: 0 })
      }
      previous.current[i] = d
      el.style.zIndex = hidden ? 0 : 10 - far
      gsap.to(el, {
        xPercent: -50,
        x: d * gap,
        scale: [1, 0.84, 0.72][tier],
        autoAlpha: hidden || open || (mobile && tier === 2) ? 0 : [1, 0.95, 0.45][tier],
        filter: `blur(${[0, 0, 6][tier]}px)`,
        duration,
        ease: 'power3.inOut',
        overwrite: true,
      })
    })
    words.current.forEach((el, i) => {
      gsap.to(el, { opacity: i === active && !open ? 0.16 : 0, scale: i === active ? 1 : 0.94, duration, overwrite: true })
    })
  }, [active, open, width])

  return (
    <div ref={stage} inert={open} className="absolute inset-x-0 top-0 bottom-44 md:bottom-24">
      {visibleLooks.map((l, i) => (
        <span
          key={l.word}
          ref={(el) => (words.current[i] = el)}
          aria-hidden
          style={{ color: l.colour, fontSize: `${Math.min(17, 110 / l.word.length)}vw` }}
          className="pointer-events-none absolute inset-x-0 top-[18%] text-center font-wide leading-none whitespace-nowrap font-light opacity-0"
        >
          {l.word}
        </span>
      ))}
      {visibleLooks.map((l, i) => {
        const origIdx = LOOKS.indexOf(l)
        return (
          <button
            key={l.word}
            ref={(el) => (figures.current[i] = el)}
            onClick={() => (origIdx === active ? onOpen() : onSelect(origIdx))}
            aria-label={origIdx === active ? `Shop the ${l.word} look` : `Show ${l.word} look`}
            style={{ height: `${l.height}%` }}
            className="absolute bottom-[2%] left-1/2 origin-bottom"
          >
            {l.full && <span className="absolute bottom-0 left-1/2 h-5 w-3/5 -translate-x-1/2 rounded-[50%] bg-[#303C6C]/30 blur-md" />}
            <img
              src={l.model}
              alt=""
              draggable="false"
              style={l.fadeTo && { maskImage: `linear-gradient(to bottom, #000 ${l.fadeFrom}%, transparent ${l.fadeTo}%)` }} className={`relative h-full w-auto max-w-none ${l.full ? '' : 'fade-bottom'}`} />
          </button>
        )
      })}
    </div>
  )
}
