import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { formatRupees } from './catalog.js'

// Slide-over wishlist drawer. Matches CartDrawer's palette and motion so both
// header drawers feel like part of the same storefront.
export default function WishlistDrawer({ open, items, onClose, onMoveToCart, onRemove, onClear, onOpenProduct }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 80)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.body.style.overflow = prev
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Wishlist"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#111730]/70 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[420px] flex-col border-l-2 border-[#B4DFE5]/30 bg-[#1C2444] text-[#FBE8A6] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#FBE8A6]/15 px-4 py-3.5 sm:px-5 sm:py-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#B4DFE5]">
                  KITE STUDIO // SAVED
                </p>
                <h2 className="font-wide text-lg font-semibold uppercase">
                  Wishlist{' '}
                  <span className="font-mono text-xs font-normal text-[#D2FDFF]">
                    ({items.length})
                  </span>
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close wishlist"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FBE8A6]/25 text-base transition-colors hover:border-[#F4976C] hover:text-[#F4976C]"
              >
                ✕
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <p className="text-4xl" aria-hidden>
                  ♡
                </p>
                <h3 className="mt-4 font-wide text-lg font-semibold uppercase">
                  Nothing saved yet
                </h3>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#B4DFE5]">
                  Tap the heart on any pair, layer, or hoodie to keep it here for later.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-full border border-[#B4DFE5] px-6 py-2.5 font-wide text-[11px] font-semibold tracking-wider uppercase text-[#D2FDFF] transition-colors hover:bg-[#B4DFE5] hover:text-[#1C2444]"
                >
                  Explore Drops
                </button>
              </div>
            ) : (
              <>
                <ul className="min-h-0 flex-1 divide-y divide-[#FBE8A6]/10 overflow-y-auto px-4 py-2">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-3 py-3.5">
                      <button type="button" onClick={() => { onOpenProduct?.(item); onClose(); }} className="flex h-20 w-16 shrink-0 items-center justify-center rounded-md border border-[#FBE8A6]/20 bg-[#3B487E] p-1.5 transition-colors hover:border-[#F4976C]">
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <button type="button" onClick={() => { onOpenProduct?.(item); onClose(); }} className="min-w-0 text-left">
                            <p className="font-mono text-[9px] tracking-[0.2em] text-[#B4DFE5] uppercase">
                              {item.category}
                            </p>
                            <h3 className="truncate font-wide text-xs font-semibold uppercase hover:text-[#F4976C]">
                              {item.name}
                            </h3>
                            <p className="font-mono text-xs font-bold text-[#D2FDFF]">
                              {formatRupees(item.price)}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(item)}
                            aria-label={`Remove ${item.name} from wishlist`}
                            className="px-1 text-xs text-[#B4DFE5]/70 transition-colors hover:text-[#F4976C]"
                          >
                            ✕
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onMoveToCart(item)}
                          className="w-full rounded-full bg-[#F4976C] px-3 py-2 font-wide text-[10px] font-semibold tracking-wider uppercase text-[#1C2444] transition-colors hover:bg-[#FBE8A6]"
                        >
                          Move to Cart
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-[#FBE8A6]/15 bg-[#161D37] px-4 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
                  <button
                    type="button"
                    onClick={onClear}
                    className="w-full py-1 font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5]/80 uppercase transition-colors hover:text-[#F4976C]"
                  >
                    Clear wishlist
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
