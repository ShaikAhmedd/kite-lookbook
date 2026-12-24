import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimation, useMotionValue } from 'framer-motion'
import { JACKETS } from './jackets.js'
import { filterBySearch } from './search.js'
import JacketProductPage from './JacketProductPage.jsx'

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
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`
const pad = (n) => String(n).padStart(2, '0')

const Carousel = memo(function Carousel({
  handleClick,
  controls,
  rotation,
  isCarouselActive,
  didDrag,
  search,
}) {
  const isScreenSizeSm = useMediaQuery('(max-width: 640px)')
  const cylinderWidth = isScreenSizeSm ? 1150 : 1900
  const visibleJackets = filterBySearch(JACKETS, search || '')
  const faceCount = visibleJackets.length
  const step = 360 / Math.max(1, faceCount)
  const snapAngle = (deg) => Math.round(deg / step) * step
  const faceWidth = cylinderWidth / faceCount
  const radius = cylinderWidth / (2 * Math.PI)
  const pointerDown = useRef(null)

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
    >
      <motion.div
        drag={isCarouselActive ? 'x' : false}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 400, bounceDamping: 45 }}
        className="relative flex h-full origin-center cursor-grab justify-center active:cursor-grabbing"
        style={{
          rotateY: rotation,
          width: cylinderWidth,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        onPointerDownCapture={(e) => {
          didDrag.current = false
          pointerDown.current = { x: e.clientX, y: e.clientY }
        }}
        onDragStart={() => {
          controls.stop()
          didDrag.current = false
        }}
        onDrag={(_, info) => {
          if (!isCarouselActive) return
          if (Math.abs(info.offset.x) > 6) didDrag.current = true
          rotation.set(rotation.get() + info.delta.x * 0.22)
        }}
        onDragEnd={(_, info) => {
          if (!isCarouselActive) return
          const projected = rotation.get() + info.velocity.x * 0.12
          let target = snapAngle(projected)
          // A quick flick advances at least one jacket.
          if (Math.abs(info.velocity.x) > 400 && target === snapAngle(rotation.get())) {
            target += Math.sign(info.velocity.x) * step
          }
          controls.start({ rotateY: target, transition: glide })
        }}
        animate={controls}
      >
        {visibleJackets.map((jacket, i) => (
          <motion.div
            key={`key-${jacket.id}-${i}`}
            className="absolute flex h-full origin-center items-center justify-center p-2"
            style={{
              width: `${faceWidth}px`,
              transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
            }}
            onClick={(e) => {
              if (!isCarouselActive) return
              const wasDrag = didDrag.current ||
                (pointerDown.current &&
                  Math.hypot(e.clientX - pointerDown.current.x, e.clientY - pointerDown.current.y) > 6)
              didDrag.current = false
              if (!wasDrag) handleClick(jacket, i)
            }}
          >
            <motion.div
              layoutId={`jacket-card-${jacket.id}`}
              className="jacket-card relative flex h-[min(76%,380px)] w-full flex-col overflow-hidden rounded-sm border border-[#FBE8A6]/15 bg-[#3B487E]"
            >
              <span className="absolute top-2.5 left-3 z-10 font-mono text-[9px] tracking-[0.22em] text-[#B4DFE5]">
                {pad(i + 1)} / {pad(visibleJackets.length)}
              </span>
              <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-6 pb-2">
                <motion.img
                  layoutId={`jacket-img-${jacket.id}`}
                  src={jacket.image}
                  alt={jacket.name}
                  draggable="false"
                  className="jacket-img pointer-events-none h-full w-full object-contain"
                  layout="position"
                  initial={false}
                />
              </div>
              <div className="flex items-center justify-between border-t border-[#FBE8A6]/15 px-3 py-2.5">
                <span className="truncate font-wide text-[10px] font-semibold tracking-tight uppercase">
                  {jacket.name}
                </span>
                <span className="font-mono text-[9px] text-[#D2FDFF]">{rupees(jacket.price)}</span>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
})

export default function JacketCarousel({ bag, onAdd, search }) {
  const [active, setActive] = useState(null)
  const [sizeChoice, setSizeChoice] = useState({})
  const didDrag = useRef(false)
  const controls = useAnimation()
  const rotation = useMotionValue(0)
  const isCarouselActive = !active

  const handleClick = (jacket) => {
    controls.stop()
    setActive(jacket)
  }

  const handleClose = () => setActive(null)

  const spin = (dir) => {
    const target = snapAngle(rotation.get()) + dir * step
    controls.start({ rotateY: target, transition: glide })
  }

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

  const visibleJackets = filterBySearch(JACKETS, search || '')
  const step = 360 / Math.max(1, visibleJackets.length)
  const snapAngle = (deg) => Math.round(deg / step) * step
  const activeIndex = active ? visibleJackets.findIndex((j) => j.id === active.id) : -1

  return (
    <section
      aria-label="Jacket carousel"
      className="relative flex min-h-[max(100dvh,760px)] flex-col overflow-hidden bg-[#303C6C] text-[#FBE8A6]"
    >
      <div aria-hidden className="jacket-wall pointer-events-none absolute inset-0" />
      <div aria-hidden className="rack-ghost pointer-events-none absolute inset-x-0 top-[18%] select-none text-center">
        LAYERS
      </div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 px-5 pt-5 md:px-10">
        <div>
          <p className="font-mono text-[10px] tracking-[0.28em] text-[#B4DFE5]">
            KITE // OUTERWEAR · DROP 02 · {pad(visibleJackets.length)} PIECES
          </p>
          <h2 className="font-wide text-3xl font-semibold tracking-tight uppercase md:text-5xl">
            Layer up<span className="text-[#B4DFE5]">.</span>
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <p className="hidden font-mono text-[10px] tracking-[0.18em] text-[#B4DFE5] md:block">
            DRAG TO SPIN · CLICK TO INSPECT
          </p>
          <button
            type="button"
            aria-label="Previous jacket"
            onClick={() => spin(-1)}
            className="h-9 w-9 border-2 border-[#FBE8A6]/25 font-mono text-lg hover:border-[#B4DFE5] hover:text-[#B4DFE5]"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next jacket"
            onClick={() => spin(1)}
            className="h-9 w-9 border-2 border-[#FBE8A6]/25 font-mono text-lg hover:border-[#B4DFE5] hover:text-[#B4DFE5]"
          >
            ›
          </button>
        </div>
      </div>

      <div className="relative flex min-h-[500px] flex-1 items-stretch overflow-hidden">
        <Carousel
          handleClick={handleClick}
          controls={controls}
          rotation={rotation}
          isCarouselActive={isCarouselActive}
          didDrag={didDrag}
          search={search}
        />
      </div>

      <div className="relative z-20 border-t-2 border-[#FBE8A6] bg-[#1C2444] px-5 py-3 md:px-10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5]">
          <span>360° VIEW // {pad(visibleJackets.length)} OUTERWEAR PIECES</span>
          <span className="text-[#B4DFE5]">DRAG / TAP A LAYER ↗</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {active && (
          <JacketProductPage
            jacket={active}
            index={activeIndex}
            bag={bag}
            sizeChoice={sizeChoice}
            onSize={(id, size) => setSizeChoice((old) => ({ ...old, [id]: size }))}
            onAdd={onAdd}
            onSelect={(jacket) => setActive(jacket)}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
