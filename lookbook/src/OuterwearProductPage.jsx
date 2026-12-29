import { motion } from 'framer-motion'
import { formatRupees } from './catalog.js'
import { getJacketSpec } from './productSpecs.js'
import WishlistButton from './WishlistButton.jsx'
import { ProductTile } from './ProductPage.jsx'

const pad = (n) => String(n).padStart(2, '0')

// Dedicated product page for Outerwear (Layer Up) items. Editorial lookbook
// layout: a larger vertical image frame, a fit/layering guide (relaxed vs.
// true-to-size, layering notes), weather/fabric specs, and a
// "Complete the Look / Pair With" section at the bottom.
export default function OuterwearProductPage({
  entry,
  similar,
  lastViewed,
  bagQtyByKey,
  wishlistKeys,
  onToggleWishlist,
  sizeChoice,
  onSize,
  onAdd,
  onBack,
  onOpenProduct,
}) {
  const selected = sizeChoice[entry.id] ?? entry.sizes[2] ?? entry.sizes[0]
  const qtyInBag = bagQtyByKey[entry.cartKey] ?? 0
  const label = entry.brand ? `${entry.brand} ${entry.name}` : entry.name
  const spec = getJacketSpec(entry.id)

  return (
    <motion.div
      role="main"
      aria-label={`${label} product page`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#1C2444] text-[#FBE8A6]"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[#FBE8A6]/15 bg-[#1C2444]/95 px-4 py-3 backdrop-blur sm:px-5 sm:py-4 md:px-12">
        <button
          type="button"
          onClick={onBack}
          className="py-1 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors hover:text-[#B4DFE5]"
        >
          Back to rack
        </button>
        <p className="hidden truncate font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5] md:block">
          {entry.breadcrumb}
        </p>
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5]">
          {pad(entry.index + 1)} / {pad(entry.total)}
        </span>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:gap-8 sm:px-5 sm:py-8 md:grid-cols-[1.1fr_1fr] md:gap-14 md:px-12 md:py-12">
        <div className="md:sticky md:top-24 md:self-start">
          <div className="relative flex h-[46dvh] min-h-[280px] items-center justify-center overflow-hidden rounded-sm border border-[#FBE8A6]/15 bg-[#435292] p-5 sm:h-[50dvh] sm:min-h-[320px] md:h-[70vh] md:max-h-[720px]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(244,151,108,0.12),transparent_60%)]"
            />
            <span className="absolute top-3 left-3 font-mono text-[9px] tracking-[0.2em] text-[#B4DFE5] sm:top-4 sm:left-4 sm:text-[10px] sm:tracking-[0.24em]">
              {entry.dropLabel}
            </span>
            <img
              key={entry.slug}
              src={entry.image}
              alt={label}
              className="relative max-h-full w-full object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,0.7)]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-5 sm:gap-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5] sm:tracking-[0.26em]">
              {entry.eyebrow}
            </p>
            <h1 className="mt-2 font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">
              {entry.name}
            </h1>
            <p className="mt-3 font-wide text-xl font-semibold text-[#D2FDFF] sm:mt-4 sm:text-2xl">
              {formatRupees(entry.price)}
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-[#B4DFE5]">
              INCLUSIVE OF ALL TAXES
            </p>
          </div>

          <p className="max-w-lg text-sm leading-relaxed text-[#FBE8A6]/90">{entry.note}</p>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
                {entry.sizeLabel}
              </span>
              <span className="font-mono text-[10px] text-[#B4DFE5]">{entry.sizeNote}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {entry.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-label={`Size ${s}`}
                  aria-pressed={selected === s}
                  onClick={() => onSize(entry.id, s)}
                  className={`h-11 w-11 border-2 font-mono text-xs font-bold transition-colors ${
                    selected === s
                      ? 'border-[#B4DFE5] bg-[#F4976C] text-[#303C6C]'
                      : 'border-[#FBE8A6]/25 bg-[#FBE8A6]/5 text-[#FBE8A6] hover:border-[#B4DFE5]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onAdd(entry.toCartEntry(selected))}
              className="flex min-w-0 flex-1 items-center justify-between gap-3 border-2 border-[#303C6C]/40 bg-[#F4976C] px-4 py-3.5 font-wide text-[11px] font-semibold tracking-wider uppercase text-[#303C6C] shadow-[4px_4px_0_#B4DFE5] transition-transform hover:-translate-y-0.5 sm:px-6 sm:py-4 sm:text-xs"
            >
              <span className="truncate">{entry.addLabel(selected, qtyInBag)}</span>
              <span className="shrink-0 font-mono">{formatRupees(entry.price)}</span>
            </button>
            <WishlistButton
              saved={wishlistKeys.has(entry.wishlistKey)}
              onToggle={() => onToggleWishlist(entry.type, entry.product)}
              label={label}
              className="h-12 w-12 text-lg sm:h-[54px] sm:w-[54px]"
            />
          </div>

          <div className="border-t border-[#FBE8A6]/15">
            {entry.accordions.map(([title, body]) => (
              <details key={title} className="group border-b border-[#FBE8A6]/15 py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
                  {title}
                  <span className="text-[#B4DFE5] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 pr-6 text-xs leading-relaxed text-[#B4DFE5]">{body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <section aria-label="Fit and layering guide" className="border-t border-[#FBE8A6]/15">
        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-5 md:px-12 md:py-12">
          <p className="mb-2 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
            FIT &amp; LAYERING GUIDE
          </p>
          <p className="mb-4 font-mono text-[9px] tracking-[0.16em] text-[#B4DFE5]">
            Relaxed vs. true-to-size
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="border border-[#FBE8A6]/15 bg-[#3B487E] p-5">
              <h3 className="font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
                RELAXED
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#FBE8A6]/90">{spec.fit.relaxed}</p>
            </div>
            <div className="border border-[#FBE8A6]/15 bg-[#3B487E] p-5">
              <h3 className="font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
                TRUE TO SIZE
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#FBE8A6]/90">
                {spec.fit.trueToSize}
              </p>
            </div>
          </div>
          <div className="mt-4 border border-[#FBE8A6]/15 bg-[#3B487E] p-5">
            <h3 className="font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
              LAYERING NOTES
            </h3>
            <ul className="mt-2 space-y-1 text-sm leading-relaxed text-[#FBE8A6]/90">
              {spec.layering.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-label="Weather and fabric specs" className="border-t border-[#FBE8A6]/15">
        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-5 md:px-12 md:py-12">
          <p className="mb-4 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
            WEATHER &amp; FABRIC SPECS
          </p>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1 border border-[#FBE8A6]/15 bg-[#3B487E] p-4">
              <dt className="font-mono text-[9px] tracking-[0.2em] text-[#B4DFE5] uppercase">Fabric</dt>
              <dd className="text-sm text-[#FBE8A6]/90">{spec.fabric}</dd>
            </div>
            <div className="flex flex-col gap-1 border border-[#FBE8A6]/15 bg-[#3B487E] p-4">
              <dt className="font-mono text-[9px] tracking-[0.2em] text-[#B4DFE5] uppercase">Weather Protection</dt>
              <dd className="text-sm text-[#FBE8A6]/90">{spec.weather}</dd>
            </div>
            <div className="flex flex-col gap-1 border border-[#FBE8A6]/15 bg-[#3B487E] p-4">
              <dt className="font-mono text-[9px] tracking-[0.2em] text-[#B4DFE5] uppercase">Drop</dt>
              <dd className="text-sm text-[#FBE8A6]/90">{spec.drop}</dd>
            </div>
          </dl>
        </div>
      </section>

      {similar.length > 0 && (
        <section aria-label="Complete the look / pair with" className="border-t border-[#FBE8A6]/15">
          <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-5 md:px-12 md:py-12">
            <p className="mb-4 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
              COMPLETE THE LOOK / PAIR WITH
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
              {similar.map((item) => (
                <ProductTile key={item.slug} entry={item} onOpen={onOpenProduct} />
              ))}
            </div>
          </div>
        </section>
      )}

      {lastViewed.length > 0 && (
        <section aria-label="Last viewed" className="border-t border-[#FBE8A6]/15 bg-[#161D37]">
          <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-5 md:px-12 md:py-12">
            <p className="mb-4 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
              LAST VIEWED
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
              {lastViewed.map((item) => (
                <ProductTile key={item.slug} entry={item} onOpen={onOpenProduct} />
              ))}
            </div>
          </div>
        </section>
      )}
    </motion.div>
  )
}
