import { useState } from 'react'
import { formatRupees, lookThumbStyle } from '../../catalog.js'
import {
  FREE_INDIA_SHIPPING_THRESHOLD,
  FREE_INTERNATIONAL_SHIPPING_THRESHOLD,
  PROMO_CODES,
} from '../../checkoutUtils.js'

export default function OrderSummary({
  items,
  totals,
  deliveryType,
  promoCode,
  onApplyPromo,
  onRemovePromo,
  onUpdateQty,
  onRemove,
  onOpenProduct,
}) {
  const [inputCode, setInputCode] = useState('')
  const [promoError, setPromoError] = useState('')
  const [promoSuccess, setPromoSuccess] = useState('')

  const freeThreshold =
    deliveryType === 'international'
      ? FREE_INTERNATIONAL_SHIPPING_THRESHOLD
      : FREE_INDIA_SHIPPING_THRESHOLD

  const handlePromoSubmit = (e) => {
    e.preventDefault()
    const normalized = inputCode.trim().toUpperCase()
    setPromoError('')
    setPromoSuccess('')
    if (!normalized) {
      setPromoError('Enter a promo code first.')
      return
    }
    const found = PROMO_CODES[normalized]
    if (!found) {
      setPromoError('Invalid code. Try WINTER10 or BAZINGA.')
      return
    }
    onApplyPromo(normalized)
    setPromoSuccess(`${found.code} applied — ${found.label}.`)
    setInputCode('')
  }

  return (
    <aside
      aria-labelledby="summary-heading"
      className="rounded-xl border-2 border-[#1A1A1A] bg-[#F7FFFD] p-5 shadow-[5px_5px_0_#1A1A1A] sm:p-6 lg:sticky lg:top-24"
    >
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#1A1A1A]/15 pb-3.5">
        <div>
          <p className="font-mono text-[9px] tracking-[0.22em] text-[#1A1A1A]/60 uppercase">
            Checkout // Order Summary
          </p>
          <h2 id="summary-heading" className="mt-0.5 font-wide text-sm font-semibold tracking-tight text-[#1A1A1A] uppercase sm:text-base">
            Your Drop ({totals.itemCount})
          </h2>
        </div>
        <span className="rounded-full border border-[#1A1A1A] bg-[#FBE5A2] px-2.5 py-0.5 font-mono text-[9px] font-bold text-[#1A1A1A] uppercase">
          Winter Drop
        </span>
      </div>

      {/* Free shipping progress indicator */}
      {totals.amountForFreeShipping > 0 ? (
        <div className="mb-4 rounded-lg border border-[#1A1A1A]/15 bg-[#FFF9E6] px-3 py-2">
          <p className="font-mono text-[10px] text-[#1A1A1A]">
            Add <strong>{formatRupees(totals.amountForFreeShipping)}</strong> more for{' '}
            <strong>free {deliveryType === 'international' ? 'international' : 'Pan India'} shipping</strong>.
          </p>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1A1A1A]/10">
            <div
              className="h-full rounded-full bg-[#F4976C] transition-all duration-300"
              style={{ width: `${Math.min(100, (totals.subtotal / (freeThreshold + 1)) * 100)}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="mb-4 rounded-lg border border-[#1A1A1A]/15 bg-[#D2FDFF]/55 px-3 py-2 font-mono text-[10px] font-bold text-[#1A1A1A]">
          ✓ You unlocked FREE {deliveryType === 'international' ? 'International' : 'Pan India'} delivery!
        </div>
      )}

      {/* Items */}
      <ul className="max-h-[340px] divide-y divide-[#1A1A1A]/10 overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item.cartId} className="flex gap-3 py-3">
            {item.thumb ? (
              <span
                className="h-18 w-14 shrink-0 rounded-md border border-[#1A1A1A]/20 bg-[#FFF9E6]"
                style={lookThumbStyle(item.thumb)}
              />
            ) : (
              <button
                type="button"
                onClick={() => onOpenProduct?.(item)}
                className="flex h-18 w-14 shrink-0 items-center justify-center rounded-md border border-[#1A1A1A]/20 bg-[#303C6C] p-1 transition-transform hover:scale-105"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-contain"
                />
              </button>
            )}

            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-mono text-[9px] tracking-[0.14em] text-[#1A1A1A]/55 uppercase">
                    {item.category}
                    {item.size ? ` · ${item.size}` : ''}
                  </p>
                  <p className="truncate font-wide text-[11px] font-semibold text-[#1A1A1A] uppercase">
                    {item.name}
                  </p>
                  <p className="truncate text-[11px] text-[#1A1A1A]/60">{item.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.cartId)}
                  aria-label={`Remove ${item.name}`}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-[#1A1A1A]/50 transition-colors hover:bg-[#1A1A1A]/10 hover:text-[#C0392B]"
                >
                  ✕
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-full border border-[#1A1A1A]/25 bg-white">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.cartId, -1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="flex h-6 w-6 items-center justify-center font-mono text-xs font-bold hover:text-[#F4976C]"
                  >
                    −
                  </button>
                  <span className="min-w-[1.5rem] text-center font-mono text-[11px] font-bold">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.cartId, 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="flex h-6 w-6 items-center justify-center font-mono text-xs font-bold hover:text-[#F4976C]"
                  >
                    +
                  </button>
                </div>
                <span className="font-mono text-xs font-bold text-[#1A1A1A]">
                  {formatRupees(item.price * item.qty)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Promo code */}
      <div className="mt-4 border-t border-[#1A1A1A]/15 pt-4">
        <form onSubmit={handlePromoSubmit} noValidate>
          <label
            htmlFor="promo-input"
            className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/75 uppercase"
          >
            <span>Promo Code</span>
            <span className="font-normal text-[#1A1A1A]/45">WINTER10 · BAZINGA</span>
          </label>
          <div className="flex gap-2">
            <input
              id="promo-input"
              type="text"
              placeholder="Enter code"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value.toUpperCase())
                if (promoError) setPromoError('')
              }}
              className="min-w-0 flex-1 rounded-lg border-2 border-[#1A1A1A]/20 bg-white px-3 py-2 font-mono text-xs tracking-wider text-[#1A1A1A] uppercase placeholder:normal-case placeholder:tracking-normal placeholder:text-[#1A1A1A]/35 focus:border-[#1A1A1A] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg border-2 border-[#1A1A1A] bg-[#FBE5A2] px-4 py-2 font-wide text-[10px] font-semibold tracking-wider text-[#1A1A1A] uppercase transition-colors hover:bg-[#F4976C]"
            >
              Apply
            </button>
          </div>
          {promoError && (
            <p role="alert" className="mt-1.5 font-mono text-[10px] text-[#C0392B]">
              {promoError}
            </p>
          )}
          {promoSuccess && promoCode && (
            <p className="mt-1.5 font-mono text-[10px] text-[#1A6B4C]">{promoSuccess}</p>
          )}
        </form>

        {promoCode && (
          <div className="mt-2.5 flex items-center justify-between rounded-md border border-[#1A1A1A]/20 bg-[#D2FDFF]/55 px-3 py-1.5 font-mono text-[10px]">
            <span>
              <strong>{promoCode}</strong> applied (−{formatRupees(totals.discount)})
            </span>
            <button
              type="button"
              onClick={() => {
                onRemovePromo()
                setPromoSuccess('')
              }}
              aria-label={`Remove promo code ${promoCode}`}
              className="font-bold text-[#1A1A1A]/70 hover:text-[#C0392B]"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Price breakdown */}
      <dl className="mt-4 space-y-2 border-t border-[#1A1A1A]/15 pt-4 font-mono text-xs">
        <div className="flex items-center justify-between text-[#1A1A1A]/80">
          <dt>Subtotal</dt>
          <dd>{formatRupees(totals.subtotal)}</dd>
        </div>

        {totals.discount > 0 && (
          <div className="flex items-center justify-between font-bold text-[#1A6B4C]">
            <dt>Discount ({promoCode})</dt>
            <dd>−{formatRupees(totals.discount)}</dd>
          </div>
        )}

        <div className="flex items-center justify-between text-[#1A1A1A]/80">
          <dt>Shipping ({deliveryType === 'international' ? 'Intl.' : 'Pan India'})</dt>
          <dd className={totals.shipping === 0 ? 'font-bold text-[#1A6B4C]' : ''}>
            {totals.shipping === 0 ? 'FREE' : formatRupees(totals.shipping)}
          </dd>
        </div>

        {totals.codFee > 0 && (
          <div className="flex items-center justify-between text-[#1A1A1A]/80">
            <dt>COD Handling Fee</dt>
            <dd>{formatRupees(totals.codFee)}</dd>
          </div>
        )}

        <div className="flex items-center justify-between text-[#1A1A1A]/80">
          <dt>Estimated GST (12%)</dt>
          <dd>{formatRupees(totals.gst)}</dd>
        </div>

        <div className="flex items-baseline justify-between border-t-2 border-[#1A1A1A] pt-3">
          <dt className="font-wide text-xs font-semibold tracking-wider text-[#1A1A1A] uppercase">
            Total
          </dt>
          <dd className="font-wide text-xl font-semibold text-[#1A1A1A]">
            {formatRupees(totals.total)}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-center font-mono text-[9px] tracking-[0.14em] text-[#1A1A1A]/50 uppercase">
        Prices in INR · 7-day easy exchange
      </p>
    </aside>
  )
}
