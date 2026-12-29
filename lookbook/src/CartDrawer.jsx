import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { formatRupees, lookThumbStyle } from './catalog.js'

export default function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onOpenProduct,
  onCheckout,
}) {
  const closeRef = useRef(null)
  const [order, setOrder] = useState(null)

  const itemCount = items.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)

  useEffect(() => {
    if (!open) {
      setOrder(null)
      return
    }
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

  const handleCheckout = () => {
    if (!items.length) return
    if (onCheckout) {
      onClose()
      onCheckout()
      return
    }
    const ref = `KT-${String(Date.now()).slice(-6)}`
    setOrder({
      ref,
      count: itemCount,
      total: subtotal,
      items: items.map((item) => ({ ...item })),
    })
    onClear()
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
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
                  KITE STUDIO // BAG
                </p>
                <h2 className="font-wide text-lg font-semibold uppercase">
                  Your Bag{' '}
                  <span className="font-mono text-xs font-normal text-[#D2FDFF]">
                    ({itemCount})
                  </span>
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FBE8A6]/25 text-base transition-colors hover:border-[#F4976C] hover:text-[#F4976C]"
              >
                ✕
              </button>
            </div>

            {order ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#B4DFE5] bg-[#F4976C] font-wide text-xl font-bold text-[#1C2444]">
                  ✓
                </div>
                <p className="font-mono text-[10px] tracking-[0.26em] text-[#B4DFE5]">
                  ORDER CONFIRMED · {order.ref}
                </p>
                <h3 className="mt-2 font-wide text-2xl font-semibold uppercase">
                  It’s in the bag.
                </h3>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#B4DFE5]">
                  {order.count} {order.count === 1 ? 'item' : 'items'} reserved for{' '}
                  <span className="font-mono text-[#D2FDFF]">{formatRupees(order.total)}</span>.
                  Demo checkout complete — no payment was charged.
                </p>
                <div className="mt-5 w-full space-y-1.5 border border-[#FBE8A6]/15 bg-[#303C6C]/50 p-3 text-left font-mono text-[11px]">
                  {order.items.map((item) => (
                    <div key={item.cartId} className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {item.qty}× {item.name}
                        {item.size ? ` (${item.size})` : ''}
                      </span>
                      <span className="shrink-0 text-[#D2FDFF]">
                        {formatRupees(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-full bg-[#F4976C] px-7 py-3 font-wide text-[11px] font-semibold tracking-wider uppercase text-[#1C2444]"
                >
                  Continue Shopping
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <p className="text-4xl" aria-hidden>
                  🛒
                </p>
                <h3 className="mt-4 font-wide text-lg font-semibold uppercase">
                  Your bag is empty
                </h3>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#B4DFE5]">
                  Add looks, footwear, outerwear, or hoodies to start building your fit.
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
                    <li key={item.cartId} className="flex gap-3 py-3.5">
                      {item.thumb ? (
                        <span
                          className="h-20 w-16 shrink-0 rounded-md border border-[#FBE8A6]/20 bg-[#FFF6DA]"
                          style={lookThumbStyle(item.thumb)}
                        />
                      ) : (
                        <button type="button" onClick={() => { onOpenProduct?.(item); onClose(); }} className="flex h-20 w-16 shrink-0 items-center justify-center rounded-md border border-[#FBE8A6]/20 bg-[#3B487E] p-1.5 transition-colors hover:border-[#F4976C]">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        </button>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <button type="button" onClick={() => { onOpenProduct?.(item); onClose(); }} className="min-w-0 text-left">
                            <p className="font-mono text-[9px] tracking-[0.2em] text-[#B4DFE5] uppercase">
                              {item.category}
                              {item.size ? ` · ${item.size}` : ''}
                            </p>
                            <h3 className="truncate font-wide text-xs font-semibold uppercase hover:text-[#F4976C]">
                              {item.name}
                            </h3>
                            <p className="truncate text-[11px] text-[#FBE8A6]/70">
                              {item.subtitle}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(item.cartId)}
                            aria-label={`Remove ${item.name}`}
                            className="px-1 text-xs text-[#B4DFE5]/70 transition-colors hover:text-[#F4976C]"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#B4DFE5]/40 bg-[#303C6C]/60">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartId, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center font-mono text-sm hover:text-[#F4976C]"
                            >
                              −
                            </button>
                            <span
                              className="min-w-[1.5rem] text-center font-mono text-xs font-bold"
                              aria-label={`Quantity ${item.qty}`}
                            >
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartId, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center font-mono text-sm hover:text-[#F4976C]"
                            >
                              +
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="block font-mono text-[9px] text-[#B4DFE5]">
                              {formatRupees(item.price)} each
                            </span>
                            <span className="block font-mono text-xs font-bold text-[#D2FDFF]">
                              {formatRupees(item.price * item.qty)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-[#FBE8A6]/15 bg-[#161D37] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
                  <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#B4DFE5]">
                    <span>SHIPPING</span>
                    <span className="text-[#D2FDFF]">FREE · PAN INDIA</span>
                  </div>
                  <div className="mb-4 flex items-baseline justify-between">
                    <span className="font-wide text-sm font-semibold uppercase">Subtotal</span>
                    <span className="font-wide text-xl font-semibold text-[#D2FDFF]">
                      {formatRupees(subtotal)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="flex w-full items-center justify-between rounded-full bg-[#F4976C] px-6 py-3.5 font-wide text-xs font-semibold tracking-wider uppercase text-[#1C2444] shadow-[3px_3px_0_#B4DFE5] transition-transform hover:-translate-y-0.5"
                  >
                    <span>Checkout</span>
                    <span className="font-mono">{formatRupees(subtotal)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClear}
                    className="mt-2.5 w-full py-1 font-mono text-[10px] tracking-[0.2em] text-[#B4DFE5]/80 uppercase transition-colors hover:text-[#F4976C]"
                  >
                    Clear bag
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
