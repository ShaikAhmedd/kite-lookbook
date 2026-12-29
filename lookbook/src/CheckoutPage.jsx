import { useEffect, useMemo, useRef, useState } from 'react'
import { formatRupees } from './catalog.js'
import { useAuth } from './context/AuthContext.jsx'
import {
  calculateTotals,
  generateOrderId,
  getDeliveryWindow,
  maskCardNumber,
  validateCheckout,
} from './checkoutUtils.js'
import ShippingForm from './components/checkout/ShippingForm.jsx'
import PaymentSelector from './components/checkout/PaymentSelector.jsx'
import OrderSummary from './components/checkout/OrderSummary.jsx'
import OrderConfirmation from './components/checkout/OrderConfirmation.jsx'

const INITIAL_SHIPPING = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  landmark: '',
  city: '',
  state: '',
  country: '',
  pinCode: '',
}

const INITIAL_CARD = {
  number: '',
  expiry: '',
  cvv: '',
  name: '',
}

const ERROR_FIELD_ID = {
  fullName: 'fullName',
  email: 'email',
  phone: 'phone',
  address: 'address',
  city: 'city',
  country: 'country',
  state: 'state',
  pinCode: 'pinCode',
  upiId: 'upiId',
  cardNumber: 'cardNumber',
  cardExpiry: 'cardExpiry',
  cardCvv: 'cardCvv',
  cardName: 'cardName',
}

export default function CheckoutPage({
  items,
  onUpdateQty,
  onRemove,
  onClear,
  onBackToRack,
  onContinueShopping,
  onOpenProduct,
}) {
  const { user, isAuthenticated, savedAddress, addOrder } = useAuth()
  const [deliveryType, setDeliveryType] = useState('india')
  const [shipping, setShipping] = useState(INITIAL_SHIPPING)
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [upiMode, setUpiMode] = useState('id')
  const [upiId, setUpiId] = useState('')
  const [card, setCard] = useState(INITIAL_CARD)
  const [promoCode, setPromoCode] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const submitTimer = useRef(null)

  useEffect(() => () => clearTimeout(submitTimer.current), [])

  // Automatically pre-fill empty contact & address fields when signed in.
  useEffect(() => {
    if (!isAuthenticated || !user) return
    setShipping((old) => ({
      ...old,
      fullName: old.fullName || savedAddress.fullName || user.fullName || '',
      email: old.email || user.email || '',
      phone: old.phone || (deliveryType === 'india' ? savedAddress.phone || '' : old.phone),
      address: old.address || savedAddress.address || '',
      landmark: old.landmark || savedAddress.landmark || '',
      city: old.city || savedAddress.city || '',
      state: old.state || (deliveryType === 'india' ? savedAddress.state || '' : old.state),
      pinCode: old.pinCode || (deliveryType === 'india' ? savedAddress.pinCode || '' : old.pinCode),
    }))
  }, [isAuthenticated, user, savedAddress, deliveryType])

  const totals = useMemo(
    () => calculateTotals({ items, promoCode, deliveryType, paymentMethod }),
    [items, promoCode, deliveryType, paymentMethod]
  )

  const handleDeliveryTypeChange = (nextType) => {
    setDeliveryType(nextType)
    setShipping((old) => ({
      ...old,
      state: '',
      pinCode: '',
      country: nextType === 'india' ? '' : old.country,
    }))
    setErrors((old) => {
      const copy = { ...old }
      delete copy.state
      delete copy.pinCode
      delete copy.phone
      delete copy.country
      return copy
    })
  }

  const handleShippingChange = (key, value) => {
    setShipping((old) => ({ ...old, [key]: value }))
    if (errors[key]) {
      setErrors((old) => {
        const copy = { ...old }
        delete copy[key]
        return copy
      })
    }
  }

  const handleCardChange = (key, value) => {
    setCard((old) => ({ ...old, [key]: value }))
    const errKey = `card${key.charAt(0).toUpperCase()}${key.slice(1)}`
    if (errors[errKey]) {
      setErrors((old) => {
        const copy = { ...old }
        delete copy[errKey]
        return copy
      })
    }
  }

  const handlePaymentMethodChange = (next) => {
    setPaymentMethod(next)
    setErrors((old) => {
      const copy = { ...old }
      delete copy.upiId
      delete copy.cardNumber
      delete copy.cardExpiry
      delete copy.cardCvv
      delete copy.cardName
      return copy
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (submitting || items.length === 0) return

    const validationErrors = validateCheckout({
      deliveryType,
      shipping,
      paymentMethod,
      upiMode,
      upiId,
      card,
    })

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      const firstKey = Object.keys(validationErrors)[0]
      const targetId = ERROR_FIELD_ID[firstKey]
      if (targetId) {
        requestAnimationFrame(() => {
          const el = document.getElementById(targetId)
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          el?.focus({ preventScroll: true })
        })
      }
      return
    }

    setErrors({})
    setSubmitting(true)

    const snapshot = {
      id: generateOrderId(),
      items: items.map((item) => ({ ...item })),
      totals: { ...totals },
      promoCode,
      deliveryType,
      shipping: { ...shipping },
      paymentMethod,
      upiMode,
      upiId: upiId.trim(),
      maskedCard: maskCardNumber(card.number),
      deliveryWindow: getDeliveryWindow(deliveryType),
    }

    submitTimer.current = setTimeout(() => {
      setSubmitting(false)
      setConfirmedOrder(snapshot)
      addOrder(snapshot)
      onClear()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 1000)
  }

  // Confirmation view
  if (confirmedOrder) {
    return (
      <main className="flex-1 bg-[#FFF9E6] text-[#1A1A1A]">
        <OrderConfirmation order={confirmedOrder} onContinue={onContinueShopping} />
      </main>
    )
  }

  // Empty cart state
  if (items.length === 0) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center bg-[#FFF9E6] px-4 py-16 text-center text-[#1A1A1A]">
        <div className="max-w-md rounded-2xl border-2 border-[#1A1A1A] bg-white p-8 shadow-[6px_6px_0_#FBE5A2] sm:p-10">
          <div
            aria-hidden
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#1A1A1A] bg-[#EEFBF8] text-2xl"
          >
            🛒
          </div>
          <p className="font-mono text-[10px] tracking-[0.24em] text-[#1A1A1A]/60 uppercase">
            Checkout // Empty Bag
          </p>
          <h1 className="mt-2 font-wide text-2xl font-semibold tracking-tight uppercase">
            Nothing to check out yet.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/65">
            Add looks, kicks, outerwear, or hoodies to your bag and come right back to complete your order.
          </p>
          <button
            type="button"
            onClick={onBackToRack}
            className="mt-6 rounded-full border-2 border-[#1A1A1A] bg-[#F4976C] px-7 py-3 font-wide text-xs font-semibold tracking-wider text-[#1A1A1A] uppercase shadow-[3px_3px_0_#1A1A1A] transition-transform hover:-translate-y-0.5"
          >
            ← Back to the Rack
          </button>
        </div>
      </main>
    )
  }

  const errorCount = Object.keys(errors).length

  return (
    <main className="flex-1 bg-[#FFF9E6] text-[#1A1A1A]">
      {/* Pastel yellow sub-header strip */}
      <div className="border-b-2 border-[#1A1A1A] bg-[#FBE5A2]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-3 px-4 py-6 sm:px-6 md:px-10 md:py-8">
          <div>
            <button
              type="button"
              onClick={onBackToRack}
              className="mb-2 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.2em] text-[#1A1A1A]/75 uppercase transition-colors hover:text-[#1A1A1A]"
            >
              ← Back to store
            </button>
            <p className="font-mono text-[10px] font-bold tracking-[0.26em] text-[#1A1A1A]/65 uppercase">
              Kite Studio — Winter Drop
            </p>
            <h1 className="mt-1 font-wide text-2xl font-semibold tracking-tight text-[#1A1A1A] uppercase sm:text-3xl md:text-4xl">
              Checkout <span className="text-[#1A1A1A]/40">//</span> Order Summary
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#1A1A1A] bg-[#EEFBF8] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[#1A1A1A] uppercase">
              {totals.itemCount} {totals.itemCount === 1 ? 'Item' : 'Items'}
            </span>
            <span className="rounded-full border border-[#1A1A1A] bg-white px-3 py-1 font-mono text-[10px] font-bold text-[#1A1A1A]">
              {formatRupees(totals.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-column checkout grid (60% left / 40% right) */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mx-auto grid max-w-[1320px] gap-6 px-4 pt-6 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-6 md:gap-8 md:px-10 md:pt-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start"
      >
        {/* Left column: Shipping + Payment + Submit */}
        <div className="space-y-6">
          <ShippingForm
            deliveryType={deliveryType}
            onDeliveryTypeChange={handleDeliveryTypeChange}
            values={shipping}
            errors={errors}
            onChange={handleShippingChange}
          />

          <PaymentSelector
            paymentMethod={paymentMethod}
            onPaymentMethodChange={handlePaymentMethodChange}
            upiMode={upiMode}
            onUpiModeChange={(mode) => {
              setUpiMode(mode)
              if (errors.upiId) {
                setErrors((old) => {
                  const copy = { ...old }
                  delete copy.upiId
                  return copy
                })
              }
            }}
            upiId={upiId}
            onUpiIdChange={(value) => {
              setUpiId(value)
              if (errors.upiId) {
                setErrors((old) => {
                  const copy = { ...old }
                  delete copy.upiId
                  return copy
                })
              }
            }}
            card={card}
            onCardChange={handleCardChange}
            errors={errors}
            deliveryType={deliveryType}
          />

          {errorCount > 0 && (
            <div
              role="alert"
              className="rounded-lg border-2 border-[#C0392B] bg-[#FFF0EE] px-4 py-3 font-mono text-xs text-[#922B21]"
            >
              Please fix {errorCount} {errorCount === 1 ? 'field' : 'fields'} highlighted above before placing your order.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-3 rounded-full border-2 border-[#1A1A1A] bg-[#F4976C] px-7 py-4 font-wide text-xs font-semibold tracking-wider text-[#1A1A1A] uppercase shadow-[4px_4px_0_#1A1A1A] transition-all hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0 sm:text-sm"
          >
            {submitting ? (
              <>
                <span
                  aria-hidden
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#1A1A1A] border-t-transparent"
                />
                <span>Placing your order…</span>
              </>
            ) : (
              <span>PLACE ORDER — {formatRupees(totals.total)}</span>
            )}
          </button>
          <p className="text-center font-mono text-[10px] tracking-[0.14em] text-[#1A1A1A]/55 uppercase">
            Demo checkout · No real payment will be charged
          </p>
        </div>

        {/* Right column: Sticky Order Summary */}
        <OrderSummary
          items={items}
          totals={totals}
          deliveryType={deliveryType}
          promoCode={promoCode}
          onApplyPromo={setPromoCode}
          onRemovePromo={() => setPromoCode('')}
          onUpdateQty={onUpdateQty}
          onRemove={onRemove}
          onOpenProduct={onOpenProduct}
        />
      </form>
    </main>
  )
}
