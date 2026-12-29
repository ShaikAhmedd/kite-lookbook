import { motion } from 'framer-motion'
import { formatRupees, lookThumbStyle } from '../../catalog.js'

export default function OrderConfirmation({ order, onContinue }) {
  const paymentLabel =
    order.paymentMethod === 'upi'
      ? order.upiMode === 'qr'
        ? 'UPI (QR Scan)'
        : `UPI (${order.upiId})`
      : order.paymentMethod === 'card'
        ? `Card (${order.maskedCard})`
        : 'Cash on Delivery (COD)'

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[780px] px-4 py-10 sm:px-6 md:py-16"
    >
      <div className="rounded-2xl border-2 border-[#1A1A1A] bg-white p-6 shadow-[8px_8px_0_#FBE5A2] sm:p-10">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.08 }}
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#1A1A1A] bg-[#F4976C] font-wide text-2xl font-bold text-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A]"
          >
            ✓
          </motion.div>

          <span className="rounded-full border border-[#1A1A1A] bg-[#EEFBF8] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.22em] text-[#1A1A1A] uppercase">
            Order Confirmed · {order.id}
          </span>
          <h1 className="mt-4 font-wide text-2xl font-semibold tracking-tight text-[#1A1A1A] uppercase sm:text-4xl">
            Drop Locked In.
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#1A1A1A]/70">
            Thanks, <strong>{order.shipping.fullName}</strong>! We’ve sent a demo confirmation
            receipt to <span className="font-mono text-[#1A1A1A]">{order.shipping.email}</span>.
          </p>
        </div>

        {/* Delivery banner */}
        <div className="mt-7 grid gap-3 rounded-xl border-2 border-[#1A1A1A] bg-[#FBE5A2]/55 p-4 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[9px] font-bold tracking-[0.18em] text-[#1A1A1A]/60 uppercase">
              Estimated Delivery
            </p>
            <p className="mt-1 font-wide text-xs font-semibold text-[#1A1A1A] uppercase">
              {order.deliveryWindow.label}
            </p>
            <p className="font-mono text-[10px] text-[#1A1A1A]/75">
              {order.deliveryWindow.dates}
            </p>
          </div>
          <div>
            <p className="font-mono text-[9px] font-bold tracking-[0.18em] text-[#1A1A1A]/60 uppercase">
              Delivering To
            </p>
            <p className="mt-1 text-xs font-semibold text-[#1A1A1A]">
              {order.shipping.address}
              {order.shipping.landmark ? `, ${order.shipping.landmark}` : ''}
            </p>
            <p className="font-mono text-[10px] text-[#1A1A1A]/75">
              {order.shipping.city}, {order.shipping.state}{' '}
              {order.shipping.pinCode}
              {order.deliveryType === 'international' && order.shipping.country
                ? ` · ${order.shipping.country}`
                : ''}
            </p>
          </div>
          <div>
            <p className="font-mono text-[9px] font-bold tracking-[0.18em] text-[#1A1A1A]/60 uppercase">
              Payment Method
            </p>
            <p className="mt-1 text-xs font-semibold text-[#1A1A1A]">{paymentLabel}</p>
            <p className="font-mono text-[10px] text-[#1A1A1A]/75">
              {order.deliveryType === 'international' ? '+ ' : '+91 '}
              {order.shipping.phone}
            </p>
          </div>
        </div>

        {/* Itemized receipt */}
        <div className="mt-6">
          <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.22em] text-[#1A1A1A]/60 uppercase">
            Items Reserved ({order.totals.itemCount})
          </p>
          <ul className="divide-y divide-[#1A1A1A]/10 rounded-xl border border-[#1A1A1A]/15 bg-[#F7FFFD] px-4">
            {order.items.map((item) => (
              <li key={item.cartId} className="flex items-center gap-3 py-3">
                {item.thumb ? (
                  <span
                    className="h-14 w-12 shrink-0 rounded-md border border-[#1A1A1A]/15 bg-[#FFF9E6]"
                    style={lookThumbStyle(item.thumb)}
                  />
                ) : (
                  <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-md border border-[#1A1A1A]/15 bg-[#303C6C] p-1">
                    <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-wide text-[11px] font-semibold text-[#1A1A1A] uppercase">
                    {item.name}
                  </p>
                  <p className="font-mono text-[10px] text-[#1A1A1A]/65">
                    {item.category}
                    {item.size ? ` · ${item.size}` : ''} · Qty {item.qty}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-[#1A1A1A]">
                  {formatRupees(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <dl className="mt-5 space-y-1.5 border-t border-[#1A1A1A]/15 pt-4 font-mono text-xs">
          <div className="flex justify-between text-[#1A1A1A]/75">
            <dt>Subtotal</dt>
            <dd>{formatRupees(order.totals.subtotal)}</dd>
          </div>
          {order.totals.discount > 0 && (
            <div className="flex justify-between font-bold text-[#1A6B4C]">
              <dt>Discount ({order.promoCode})</dt>
              <dd>−{formatRupees(order.totals.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between text-[#1A1A1A]/75">
            <dt>Shipping</dt>
            <dd>{order.totals.shipping === 0 ? 'FREE' : formatRupees(order.totals.shipping)}</dd>
          </div>
          {order.totals.codFee > 0 && (
            <div className="flex justify-between text-[#1A1A1A]/75">
              <dt>COD Handling Fee</dt>
              <dd>{formatRupees(order.totals.codFee)}</dd>
            </div>
          )}
          <div className="flex justify-between text-[#1A1A1A]/75">
            <dt>Estimated GST (12%)</dt>
            <dd>{formatRupees(order.totals.gst)}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t-2 border-[#1A1A1A] pt-3">
            <dt className="font-wide text-xs font-semibold uppercase">Total Paid</dt>
            <dd className="font-wide text-xl font-semibold">{formatRupees(order.totals.total)}</dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="w-full rounded-full border-2 border-[#1A1A1A] bg-[#F4976C] px-8 py-3.5 font-wide text-xs font-semibold tracking-wider text-[#1A1A1A] uppercase shadow-[4px_4px_0_#1A1A1A] transition-transform hover:-translate-y-0.5 sm:w-auto"
          >
            Continue Shopping ↗
          </button>
        </div>

        <p className="mt-4 text-center font-mono text-[9px] tracking-[0.14em] text-[#1A1A1A]/45 uppercase">
          Demo order only — no real payment was processed or charged.
        </p>
      </div>
    </motion.div>
  )
}
