import { motion } from 'framer-motion'
import { JACKETS } from './jackets.js'

const rupees = (n) => `₹${n.toLocaleString('en-IN')}`
const pad = (n) => String(n).padStart(2, '0')
const keyOf = (jacket) => `jacket-${jacket.id}`

export default function JacketProductPage({
  jacket,
  index,
  bag,
  sizeChoice,
  onSize,
  onAdd,
  onSelect,
  onClose,
}) {
  const selected = sizeChoice[jacket.id] ?? jacket.sizes[2]
  const others = JACKETS.filter((j) => j.id !== jacket.id).slice(0, 3)

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${jacket.name} product page`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0E0814] text-[#F5E6CC]"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#F5E6CC]/15 bg-[#0E0814]/95 px-5 py-4 backdrop-blur md:px-12">
        <button
          type="button"
          onClick={onClose}
          className="font-mono text-[10px] tracking-[0.22em] uppercase transition-colors hover:text-[#17E9E0]"
        >
          ← Back to rack
        </button>
        <p className="hidden font-mono text-[10px] tracking-[0.2em] text-[#F5E6CC]/50 md:block">
          KITE / OUTERWEAR / {jacket.name.toUpperCase()}
        </p>
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#17E9E0]">
          {pad(index + 1)} / {pad(JACKETS.length)}
        </span>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-8 md:grid-cols-[1.1fr_1fr] md:gap-14 md:px-12 md:py-12">
        <div className="md:sticky md:top-24 md:self-start">
          <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-sm border border-[#F5E6CC]/15 bg-[#261A32] p-8 md:min-h-[620px]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(166,74,201,0.09),transparent_60%)]"
            />
            <span className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.24em] text-[#17E9E0]">
              DROP 02 · OUTERWEAR
            </span>
            <img
              key={jacket.id}
              src={jacket.image}
              alt={jacket.name}
              className="relative max-h-[68vh] w-full object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,0.7)]"
            />
          </div>

          <div className="mt-3 grid grid-cols-7 gap-2">
            {JACKETS.map((j) => (
              <button
                key={j.id}
                type="button"
                aria-label={`View ${j.name}`}
                aria-current={j.id === jacket.id}
                onClick={() => onSelect(j)}
                className={`flex aspect-square items-center justify-center border bg-[#21162C] p-1 transition-colors ${
                  j.id === jacket.id ? 'border-[#17E9E0]' : 'border-[#F5E6CC]/15 hover:border-[#F5E6CC]/45'
                }`}
              >
                <img src={j.image} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#17E9E0]">
              KITE STUDIO · {jacket.tag.toUpperCase()}
            </p>
            <h1 className="mt-2 font-wide text-3xl font-semibold tracking-tight uppercase md:text-5xl">
              {jacket.name}
            </h1>
            <p className="mt-4 font-wide text-2xl font-semibold">{rupees(jacket.price)}</p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-[#F5E6CC]/50">
              INCLUSIVE OF ALL TAXES
            </p>
          </div>

          <p className="max-w-lg text-sm leading-relaxed text-[#F5E6CC]/85">{jacket.note}</p>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#F5E6CC]/60">
                SELECT SIZE (UK)
              </span>
              <span className="font-mono text-[10px] text-[#F5E6CC]/50">
                TRUE TO SIZE · RELAXED FIT
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {jacket.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-label={`Size ${s}`}
                  aria-pressed={selected === s}
                  onClick={() => onSize(jacket.id, s)}
                  className={`h-11 w-11 border-2 font-mono text-xs font-bold transition-colors ${
                    selected === s
                      ? 'border-[#17E9E0] bg-[#A64AC9] text-[#F5E6CC]'
                      : 'border-[#F5E6CC]/25 bg-[#F5E6CC]/5 text-[#F5E6CC] hover:border-[#17E9E0]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAdd([keyOf(jacket)])}
            className="flex w-full items-center justify-between border-2 border-[#F5E6CC]/40 bg-[#A64AC9] px-6 py-4 font-wide text-xs font-semibold tracking-wider uppercase text-[#F5E6CC] shadow-[4px_4px_0_#FFB48F] transition-transform hover:-translate-y-0.5"
          >
            <span>{bag.has(keyOf(jacket)) ? 'Added to Bag ✓' : 'Add to Bag ↗'}</span>
            <span className="font-mono">{rupees(jacket.price)}</span>
          </button>

          <div className="border-t border-[#F5E6CC]/15">
            {[
              ['Fit & Sizing', 'Relaxed streetwear silhouette. Take your usual UK size for an easy layered fit, or size down for a closer cut.'],
              ['Care', 'Check the garment label before washing. Cool wash inside out, dry flat, and avoid bleach to keep the shape and finish.'],
              ['Delivery & Returns', 'Pan India delivery and international shipping. Easy 7-day exchange on unworn pieces with tags intact.'],
            ].map(([title, body]) => (
              <details key={title} className="group border-b border-[#F5E6CC]/15 py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
                  {title}
                  <span className="text-[#17E9E0] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 pr-6 text-xs leading-relaxed text-[#F5E6CC]/60">{body}</p>
              </details>
            ))}
          </div>

          <div className="border-t border-[#F5E6CC]/15 pt-5">
            <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-[#F5E6CC]/60">
              MORE FROM DROP 02
            </p>
            <div className="grid grid-cols-3 gap-3">
              {others.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => onSelect(j)}
                  className="group border border-[#F5E6CC]/15 bg-[#21162C] p-2 text-left transition-colors hover:border-[#17E9E0]"
                >
                  <div className="flex aspect-square items-center justify-center">
                    <img src={j.image} alt={j.name} className="h-full w-full object-contain" />
                  </div>
                  <p className="mt-2 truncate font-wide text-[9px] font-semibold uppercase group-hover:text-[#17E9E0]">
                    {j.name}
                  </p>
                  <p className="font-mono text-[9px] text-[#F5E6CC]/50">{rupees(j.price)}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
