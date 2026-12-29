import { motion } from 'framer-motion'
import { KICKS } from './kicks.js'
import { formatRupees, kickKey, kickToCartEntry } from './catalog.js'
import { wishlistKey } from './wishlist.js'
import WishlistButton from './WishlistButton.jsx'

const pad = (n) => String(n).padStart(2, '0')

export default function KickProductPage({
  kick,
  index,
  bagQtyByKey,
  wishlistKeys,
  onToggleWishlist,
  sizeChoice,
  onSize,
  onAdd,
  onSelect,
  onClose,
}) {
  const selected = sizeChoice[kick.id] ?? kick.sizes[2]
  const qtyInBag = bagQtyByKey[kickKey(kick)] ?? 0
  const others = KICKS.filter((k) => k.id !== kick.id).slice(0, 3)

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${kick.brand} ${kick.name} product page`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#1C2444] text-[#FBE8A6]"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[#FBE8A6]/15 bg-[#1C2444]/95 px-4 py-3 backdrop-blur sm:px-5 sm:py-4 md:px-12">
        <button
          type="button"
          onClick={onClose}
          className="py-1 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors hover:text-[#B4DFE5]"
        >
          ← Back to rack
        </button>
        <p className="hidden font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5] md:block">
          KITE / KICKS / {kick.categoryLabel.toUpperCase()} / {kick.name.toUpperCase()}
        </p>
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5]">
          {pad(index + 1)} / {pad(KICKS.length)}
        </span>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:gap-8 sm:px-5 sm:py-8 md:grid-cols-[1.1fr_1fr] md:gap-14 md:px-12 md:py-12">
        <div className="md:sticky md:top-24 md:self-start">
          <div className="relative flex h-[42dvh] min-h-[250px] max-h-[380px] items-center justify-center overflow-hidden rounded-sm border border-[#FBE8A6]/15 bg-[#435292] p-5 sm:p-8 md:h-auto md:max-h-none md:min-h-[620px]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(244,151,108,0.12),transparent_60%)]"
            />
            <span className="absolute top-3 left-3 font-mono text-[9px] tracking-[0.2em] text-[#B4DFE5] sm:top-4 sm:left-4 sm:text-[10px] sm:tracking-[0.24em]">
              DROP 01 · KICKS ARCHIVE
            </span>
            <img
              key={kick.id}
              src={kick.image}
              alt={`${kick.brand} ${kick.name}`}
              className="relative max-h-full w-full object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,0.7)] md:max-h-[68vh]"
            />
          </div>

          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-8 md:overflow-visible md:pb-0">
            {KICKS.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-label={`View ${k.brand} ${k.name}`}
                aria-current={k.id === kick.id}
                onClick={() => onSelect(k)}
                className={`flex h-12 w-12 shrink-0 items-center justify-center border bg-[#3B487E] p-1 transition-colors md:aspect-square md:h-auto md:w-auto ${
                  k.id === kick.id ? 'border-[#B4DFE5]' : 'border-[#FBE8A6]/15 hover:border-[#FBE8A6]/45'
                }`}
              >
                <img src={k.image} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5 sm:gap-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5] sm:tracking-[0.26em]">
              KITE STUDIO · {kick.categoryLabel.toUpperCase()} · {kick.tag.toUpperCase()}
            </p>
            <h1 className="mt-2 font-wide text-2xl font-semibold tracking-tight uppercase sm:text-3xl md:text-5xl">
              {kick.name}
            </h1>
            <p className="mt-3 font-wide text-xl font-semibold text-[#D2FDFF] sm:mt-4 sm:text-2xl">{formatRupees(kick.price)}</p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-[#B4DFE5]">
              INCLUSIVE OF ALL TAXES
            </p>
          </div>

          <p className="max-w-lg text-sm leading-relaxed text-[#FBE8A6]/90">{kick.note}</p>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
                SELECT SIZE (UK)
              </span>
              <span className="font-mono text-[10px] text-[#B4DFE5]">
                {pad(kick.sizes.length)} SIZES AVAILABLE
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {kick.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-label={`UK size ${s}`}
                  aria-pressed={selected === s}
                  onClick={() => onSize(kick.id, s)}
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
              onClick={() => onAdd(kickToCartEntry(kick, selected))}
              className="flex min-w-0 flex-1 items-center justify-between gap-3 border-2 border-[#303C6C]/40 bg-[#F4976C] px-4 py-3.5 font-wide text-[11px] font-semibold tracking-wider uppercase text-[#303C6C] shadow-[4px_4px_0_#B4DFE5] transition-transform hover:-translate-y-0.5 sm:px-6 sm:py-4 sm:text-xs"
            >
              <span className="truncate">
                {qtyInBag > 0
                  ? `In Bag (${qtyInBag}) · Add UK ${selected}`
                  : `Add UK ${selected} to Bag 🛒`}
              </span>
              <span className="shrink-0 font-mono">{formatRupees(kick.price)}</span>
            </button>
            <WishlistButton
              saved={wishlistKeys?.has(wishlistKey('kick', kick.id)) ?? false}
              onToggle={() => onToggleWishlist?.('kick', kick)}
              label={`${kick.brand} ${kick.name}`}
              className="h-12 w-12 text-lg sm:h-[54px] sm:w-[54px]"
            />
          </div>

          <div className="border-t border-[#FBE8A6]/15">
            {[
              ['Fit & Sizing', 'True to UK sizing. If you are between sizes or wear thicker socks, go up half a size for a roomier fit.'],
              ['Care', 'Wipe clean with a soft, damp cloth. Air dry away from direct heat and use a neutral cleaner to protect the finish.'],
              ['Delivery & Returns', 'Pan India delivery and international shipping. Easy 7-day exchange on unworn pairs with original packaging intact.'],
            ].map(([title, body]) => (
              <details key={title} className="group border-b border-[#FBE8A6]/15 py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
                  {title}
                  <span className="text-[#B4DFE5] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 pr-6 text-xs leading-relaxed text-[#B4DFE5]">{body}</p>
              </details>
            ))}
          </div>

          <div className="border-t border-[#FBE8A6]/15 pt-5">
            <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5]">
              MORE FROM THE RACK
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {others.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => onSelect(k)}
                  className="group border border-[#FBE8A6]/15 bg-[#3B487E] p-2 text-left transition-colors hover:border-[#B4DFE5]"
                >
                  <div className="flex aspect-square items-center justify-center">
                    <img src={k.image} alt={`${k.brand} ${k.name}`} className="h-full w-full object-contain" />
                  </div>
                  <p className="mt-2 truncate font-wide text-[9px] font-semibold uppercase group-hover:text-[#B4DFE5]">
                    {k.name}
                  </p>
                  <p className="font-mono text-[9px] text-[#D2FDFF]">{formatRupees(k.price)}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
