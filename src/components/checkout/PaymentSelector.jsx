import { useState } from 'react'
import {
  COD_HANDLING_FEE,
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
} from '../../checkoutUtils.js'
import { formatRupees } from '../../catalog.js'

const inputBase =
  'w-full rounded-lg border-2 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#1A1A1A]/35 transition-colors focus:outline-none focus:ring-2 focus:ring-[#F4976C]/40'

const METHODS = [
  {
    id: 'upi',
    title: 'UPI',
    badge: 'Instant · Zero Fee',
    description: 'Pay via GPay, PhonePe, Paytm, or any UPI app.',
  },
  {
    id: 'card',
    title: 'Credit / Debit Card',
    badge: 'Visa · Mastercard · RuPay',
    description: 'Encrypted demo card checkout with auto-formatting.',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery (COD)',
    badge: `+${formatRupees(COD_HANDLING_FEE)} Handling Fee`,
    description: 'Pay in cash or UPI when your drop arrives.',
  },
]

function QrPlaceholder() {
  // Deterministic decorative QR matrix for visual preview only.
  const cells = [
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,
    1,0,0,0,0,0,1,0,0,1,0,0,1,0,0,0,0,0,1,
    1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,0,0,1,0,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,1,0,0,0,1,0,1,1,1,0,1,
    1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,0,0,0,1,
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,
    0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,
    1,0,1,1,0,1,1,1,0,1,1,1,0,1,0,1,1,0,1,
    0,1,0,0,1,0,0,1,1,0,0,1,1,0,1,0,0,1,0,
    1,1,0,1,1,0,1,0,1,1,0,1,0,1,1,0,1,1,0,
    0,0,1,0,0,1,0,1,0,0,1,0,1,0,0,1,0,0,1,
    0,0,0,0,0,0,0,0,1,0,1,1,0,1,0,1,1,0,1,
    1,1,1,1,1,1,1,0,0,1,0,1,1,0,1,0,0,1,0,
    1,0,0,0,0,0,1,0,1,1,0,0,1,1,0,1,1,0,1,
    1,0,1,1,1,0,1,0,0,0,1,1,0,0,1,0,1,1,0,
    1,0,1,1,1,0,1,0,1,1,0,1,1,1,0,1,0,0,1,
    1,0,0,0,0,0,1,0,1,0,1,0,0,1,1,0,1,1,0,
    1,1,1,1,1,1,1,0,0,1,1,0,1,0,1,1,0,0,1,
  ]
  return (
    <svg
      viewBox="0 0 19 19"
      className="h-32 w-32 rounded-md border-2 border-[#1A1A1A] bg-white p-2"
      role="img"
      aria-label="Demo UPI QR code preview"
    >
      {cells.map((filled, idx) =>
        filled ? (
          <rect
            key={idx}
            x={idx % 19}
            y={Math.floor(idx / 19)}
            width="1"
            height="1"
            fill="#1A1A1A"
          />
        ) : null
      )}
    </svg>
  )
}

export default function PaymentSelector({
  paymentMethod,
  onPaymentMethodChange,
  upiMode,
  onUpiModeChange,
  upiId,
  onUpiIdChange,
  card,
  onCardChange,
  errors,
  deliveryType,
}) {
  const [copied, setCopied] = useState(false)
  const network = detectCardNetwork(card.number)

  const handleCopyUpi = () => {
    try {
      navigator.clipboard?.writeText('kitestudio@upi')
    } catch {
      // Ignore clipboard permission errors in sandboxed contexts.
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const fieldBorder = (key) =>
    errors[key]
      ? 'border-[#C0392B] focus:border-[#C0392B]'
      : 'border-[#1A1A1A]/15 focus:border-[#1A1A1A]'

  return (
    <section
      aria-labelledby="payment-heading"
      className="rounded-xl border-2 border-[#1A1A1A] bg-white p-5 shadow-[5px_5px_0_#FBE5A2] sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A]/10 pb-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#1A1A1A]/60 uppercase">
            Step 02 // Settlement
          </p>
          <h2 id="payment-heading" className="mt-0.5 font-wide text-base font-semibold tracking-tight text-[#1A1A1A] uppercase sm:text-lg">
            Payment Method
          </h2>
        </div>
        <span className="rounded-full border border-[#1A1A1A]/15 bg-[#FFF9E6] px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#1A1A1A] uppercase">
          Demo Checkout
        </span>
      </div>

      <div role="radiogroup" aria-label="Payment method" className="space-y-3">
        {METHODS.map((method) => {
          const selected = paymentMethod === method.id
          return (
            <div
              key={method.id}
              className={`overflow-hidden rounded-lg border-2 transition-all ${
                selected
                  ? 'border-[#1A1A1A] bg-[#FFF9E6]/65 shadow-[3px_3px_0_#1A1A1A]'
                  : 'border-[#1A1A1A]/15 bg-white hover:border-[#1A1A1A]/40'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                aria-expanded={selected}
                onClick={() => onPaymentMethodChange(method.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1A1A1A] ${
                      selected ? 'bg-[#F4976C]' : 'bg-white'
                    }`}
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-[#1A1A1A]" />}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-wide text-xs font-semibold text-[#1A1A1A] uppercase">
                        {method.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                          method.id === 'cod'
                            ? 'bg-[#F4976C]/30 text-[#1A1A1A]'
                            : 'bg-[#EEFBF8] text-[#1A1A1A]'
                        }`}
                      >
                        {method.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#1A1A1A]/65">{method.description}</p>
                  </div>
                </div>
              </button>

              {/* Expanded method panel */}
              {selected && method.id === 'upi' && (
                <div className="border-t border-[#1A1A1A]/10 bg-white px-4 py-4">
                  <div className="mb-4 inline-flex rounded-full border border-[#1A1A1A]/20 bg-[#FFF9E6] p-1">
                    <button
                      type="button"
                      onClick={() => onUpiModeChange('id')}
                      className={`rounded-full px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition-colors ${
                        upiMode === 'id' ? 'bg-[#1A1A1A] text-[#FBE5A2]' : 'text-[#1A1A1A]'
                      }`}
                    >
                      Enter UPI ID
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpiModeChange('qr')}
                      className={`rounded-full px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition-colors ${
                        upiMode === 'qr' ? 'bg-[#1A1A1A] text-[#FBE5A2]' : 'text-[#1A1A1A]'
                      }`}
                    >
                      Scan QR
                    </button>
                  </div>

                  {upiMode === 'id' ? (
                    <div>
                      <label
                        htmlFor="upiId"
                        className="mb-1.5 block font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                      >
                        UPI ID
                      </label>
                      <input
                        id="upiId"
                        type="text"
                        placeholder="yourname@okaxis"
                        value={upiId}
                        aria-invalid={Boolean(errors.upiId)}
                        aria-describedby={errors.upiId ? 'upiId-error' : undefined}
                        onChange={(e) => onUpiIdChange(e.target.value)}
                        className={`${inputBase} font-mono ${fieldBorder('upiId')}`}
                      />
                      {errors.upiId && (
                        <p id="upiId-error" role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                          {errors.upiId}
                        </p>
                      )}
                      <p className="mt-2 font-mono text-[10px] text-[#1A1A1A]/55">
                        A collect request will be simulated when you place your order.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                      <QrPlaceholder />
                      <div className="text-center sm:text-left">
                        <p className="font-wide text-xs font-semibold text-[#1A1A1A] uppercase">
                          Scan with any UPI app
                        </p>
                        <p className="mt-1 text-xs text-[#1A1A1A]/65">
                          Preview QR code only — no live payment is processed in demo mode.
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                          <code className="rounded-md border border-[#1A1A1A]/20 bg-[#EEFBF8] px-2.5 py-1 font-mono text-[11px] font-bold text-[#1A1A1A]">
                            kitestudio@upi
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="rounded-full bg-[#FBE5A2] px-3 py-1 font-mono text-[10px] font-bold text-[#1A1A1A] uppercase hover:bg-[#F4976C]"
                          >
                            {copied ? 'Copied ✓' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selected && method.id === 'card' && (
                <div className="grid gap-4 border-t border-[#1A1A1A]/10 bg-white px-4 py-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="cardNumber"
                        className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                      >
                        Card Number
                      </label>
                      {network && (
                        <span className="rounded bg-[#EEFBF8] px-2 py-0.5 font-mono text-[9px] font-bold text-[#1A1A1A] uppercase">
                          {network}
                        </span>
                      )}
                    </div>
                    <input
                      id="cardNumber"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      value={card.number}
                      aria-invalid={Boolean(errors.cardNumber)}
                      aria-describedby={errors.cardNumber ? 'cardNumber-error' : undefined}
                      onChange={(e) => onCardChange('number', formatCardNumber(e.target.value))}
                      className={`${inputBase} font-mono tracking-wider ${fieldBorder('cardNumber')}`}
                    />
                    {errors.cardNumber && (
                      <p id="cardNumber-error" role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cardExpiry"
                      className="mb-1.5 block font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                    >
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="cardExpiry"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="08/29"
                      maxLength={5}
                      value={card.expiry}
                      aria-invalid={Boolean(errors.cardExpiry)}
                      aria-describedby={errors.cardExpiry ? 'cardExpiry-error' : undefined}
                      onChange={(e) => onCardChange('expiry', formatExpiry(e.target.value))}
                      className={`${inputBase} font-mono tracking-wider ${fieldBorder('cardExpiry')}`}
                    />
                    {errors.cardExpiry && (
                      <p id="cardExpiry-error" role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                        {errors.cardExpiry}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cardCvv"
                      className="mb-1.5 block font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                    >
                      CVV
                    </label>
                    <input
                      id="cardCvv"
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="•••"
                      maxLength={4}
                      value={card.cvv}
                      aria-invalid={Boolean(errors.cardCvv)}
                      aria-describedby={errors.cardCvv ? 'cardCvv-error' : undefined}
                      onChange={(e) => onCardChange('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className={`${inputBase} font-mono tracking-widest ${fieldBorder('cardCvv')}`}
                    />
                    {errors.cardCvv && (
                      <p id="cardCvv-error" role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                        {errors.cardCvv}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cardName"
                      className="mb-1.5 block font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                    >
                      Name on Card
                    </label>
                    <input
                      id="cardName"
                      type="text"
                      autoComplete="cc-name"
                      placeholder="ROHAN SHARMA"
                      value={card.name}
                      aria-invalid={Boolean(errors.cardName)}
                      aria-describedby={errors.cardName ? 'cardName-error' : undefined}
                      onChange={(e) => onCardChange('name', e.target.value)}
                      className={`${inputBase} uppercase ${fieldBorder('cardName')}`}
                    />
                    {errors.cardName && (
                      <p id="cardName-error" role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                        {errors.cardName}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selected && method.id === 'cod' && (
                <div className="border-t border-[#1A1A1A]/10 bg-[#FFF9E6]/80 px-4 py-3.5">
                  <div className="flex items-start gap-2.5 text-xs text-[#1A1A1A]">
                    <span
                      aria-hidden
                      className="mt-0.5 rounded bg-[#F4976C] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase"
                    >
                      +{formatRupees(COD_HANDLING_FEE)}
                    </span>
                    <p className="leading-relaxed">
                      A handling fee of <strong>{formatRupees(COD_HANDLING_FEE)}</strong> is added
                      for Cash on Delivery orders.{' '}
                      {deliveryType === 'international'
                        ? 'Note: International COD is only simulated for this demo.'
                        : 'You can pay the courier via cash or UPI at your doorstep.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
