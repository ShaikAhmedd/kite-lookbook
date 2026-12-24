import { useEffect, useState } from 'react'
import Navbar from './Navbar.jsx'
import Carousel from './Carousel.jsx'
import ShopView from './ShopView.jsx'
import ShoeRack from './ShoeRack.jsx'
import JacketCarousel from './JacketCarousel.jsx'
import Superpowers from './Superpowers.jsx'
import { LOOKS } from './looks.js'
import { filterBySearch } from './search.js'

const COUNT = LOOKS.length
const pad = (n) => String(n).padStart(2, '0')

export default function App() {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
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
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#FBE8A6] text-[#303C6C]">
      <section className="flex h-dvh min-h-[560px] flex-col overflow-hidden">
        <Navbar bagCount={bag.size} search={search} onSearchChange={setSearch} onAddToCart={() => add(look.items.map((_, i) => `${active}-${i}`))} />
        <main className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#FFF6DA,#D2FDFF)]">
          <Carousel active={active} open={open} onSelect={go} onOpen={() => setOpen(true)} search={search} />

          <div
            inert={open}
            className={`absolute inset-x-0 bottom-0 z-30 grid gap-3 border-t border-[#F4976C]/25 bg-[#FBE8A6]/85 px-5 py-4 backdrop-blur transition-opacity md:grid-cols-[1fr_auto_1fr] md:items-center md:px-14 ${open ? 'opacity-0' : ''}`}
          >
            <div>
              <p className="font-mono text-[10px] tracking-[0.25em] text-[#303C6C]">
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
                  className={`h-12 w-10 overflow-hidden rounded-md border ${i === active ? 'border-[#F4976C] bg-[#FFF6DA]' : 'border-transparent opacity-60'}`}
                >
                  <img src={l.model} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
              <button aria-label="Next look" className="px-2 text-2xl" onClick={() => go(active + 1)}>›</button>
            </div>

            <button
              onClick={() => setOpen(true)}
              className="justify-self-center rounded-full bg-[#F4976C] px-6 py-3 font-wide text-[11px] font-semibold tracking-wider text-[#303C6C] md:justify-self-end"
            >
              SHOP THIS LOOK <span className="ml-2 font-mono font-normal text-[#303C6C]/80">{look.items.length} {look.items.length > 1 ? 'pieces' : 'piece'}</span>
            </button>
          </div>

          <ShopView look={look} index={active} open={open} bag={bag} onAdd={add} onClose={() => setOpen(false)} />
        </main>
      </section>
      <ShoeRack bag={bag} onAdd={add} search={search} />
      <JacketCarousel bag={bag} onAdd={add} search={search} />
      <Superpowers bag={bag} onAdd={add} search={search} />
    </div>
  )
}
