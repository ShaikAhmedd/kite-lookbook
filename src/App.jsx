import { useEffect, useState } from 'react'
import Navbar from './Navbar.jsx'
import Carousel from './Carousel.jsx'
import ShopView from './ShopView.jsx'
import ShoeRack from './ShoeRack.jsx'
import JacketCarousel from './JacketCarousel.jsx'
import { LOOKS } from './looks.js'

const COUNT = LOOKS.length
const pad = (n) => String(n).padStart(2, '0')

export default function App() {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const [bag, setBag] = useState(() => new Set())
  const look = LOOKS[active]
  const go = (i) => setActive((i + COUNT) % COUNT)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (open || e.target.tagName === 'INPUT') return
      if (e.key === 'ArrowLeft') setActive((a) => (a + COUNT - 1) % COUNT)
      if (e.key === 'ArrowRight') setActive((a) => (a + 1) % COUNT)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const add = (keys) => setBag((old) => new Set([...old, ...keys]))

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#F5E6CC] text-[#150D1D]">
      <section className="flex h-dvh min-h-[560px] flex-col overflow-hidden">
        <Navbar bagCount={bag.size} />
        <main className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#FCF7EC,#E7D2B4)]">
          <Carousel active={active} open={open} onSelect={go} onOpen={() => setOpen(true)} />

          <div
            inert={open}
            className={`absolute inset-x-0 bottom-0 z-30 grid gap-3 border-t border-[#A64AC9]/25 bg-[#F5E6CC]/85 px-5 py-4 backdrop-blur transition-opacity md:grid-cols-[1fr_auto_1fr] md:items-center md:px-14 ${open ? 'opacity-0' : ''}`}
          >
            <div>
              <p className="font-mono text-[10px] tracking-[0.25em] text-[#A64AC9]">
                WINTER DROP · LOOK {pad(active + 1)} / {pad(COUNT)}
              </p>
              <h1 className="font-wide text-xl font-light md:text-3xl">Six looks, one floor.</h1>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button aria-label="Previous look" className="px-2 text-2xl" onClick={() => go(active - 1)}>‹</button>
              {LOOKS.map((l, i) => (
                <button
                  key={l.word}
                  aria-label={`Show ${l.word} look`}
                  aria-current={i === active}
                  onClick={() => go(i)}
                  className={`h-12 w-10 overflow-hidden rounded-md border ${i === active ? 'border-[#A64AC9] bg-[#FCF7EC]' : 'border-transparent opacity-60'}`}
                >
                  <img src={l.model} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
              <button aria-label="Next look" className="px-2 text-2xl" onClick={() => go(active + 1)}>›</button>
            </div>

            <button
              onClick={() => setOpen(true)}
              className="justify-self-center rounded-full bg-[#A64AC9] px-6 py-3 font-wide text-[11px] font-semibold tracking-wider text-[#F5E6CC] md:justify-self-end"
            >
              SHOP THIS LOOK <span className="ml-2 font-mono font-normal text-[#F5E6CC]/80">{look.items.length} {look.items.length > 1 ? 'pieces' : 'piece'}</span>
            </button>
          </div>

          <ShopView look={look} index={active} open={open} bag={bag} onAdd={add} onClose={() => setOpen(false)} />
        </main>
      </section>
      <ShoeRack bag={bag} onAdd={add} />
      <JacketCarousel bag={bag} onAdd={add} />
    </div>
  )
}
