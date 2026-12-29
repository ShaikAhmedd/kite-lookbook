export const FREE_INDIA_SHIPPING_THRESHOLD = 2999
export const INDIA_SHIPPING_FEE = 199
export const INTERNATIONAL_SHIPPING_FEE = 1499
export const FREE_INTERNATIONAL_SHIPPING_THRESHOLD = 15000
export const COD_HANDLING_FEE = 99
export const GST_RATE = 0.12

export const PROMO_CODES = {
  WINTER10: {
    code: 'WINTER10',
    label: '10% off your order',
    apply: (subtotal) => Math.round(subtotal * 0.1),
  },
  BAZINGA: {
    code: 'BAZINGA',
    label: '₹500 off your order',
    apply: (subtotal) => Math.min(subtotal, 500),
  },
}

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

export const INTERNATIONAL_COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'United Arab Emirates',
  'Singapore',
  'Germany',
  'France',
  'Netherlands',
  'Japan',
  'New Zealand',
  'Other',
]

export function calculateTotals({ items, promoCode, deliveryType, paymentMethod }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const promo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] ?? null : null
  const discount = promo ? Math.min(subtotal, promo.apply(subtotal)) : 0
  const taxableSubtotal = Math.max(0, subtotal - discount)

  const shipping =
    subtotal === 0
      ? 0
      : deliveryType === 'international'
        ? subtotal > FREE_INTERNATIONAL_SHIPPING_THRESHOLD
          ? 0
          : INTERNATIONAL_SHIPPING_FEE
        : subtotal > FREE_INDIA_SHIPPING_THRESHOLD
          ? 0
          : INDIA_SHIPPING_FEE

  const codFee = subtotal > 0 && paymentMethod === 'cod' ? COD_HANDLING_FEE : 0
  const gst = Math.round(taxableSubtotal * GST_RATE)
  const total = taxableSubtotal + shipping + codFee + gst

  const amountForFreeShipping =
    deliveryType === 'international'
      ? Math.max(0, FREE_INTERNATIONAL_SHIPPING_THRESHOLD + 1 - subtotal)
      : Math.max(0, FREE_INDIA_SHIPPING_THRESHOLD + 1 - subtotal)

  return {
    subtotal,
    discount,
    taxableSubtotal,
    shipping,
    codFee,
    gst,
    total,
    promo,
    amountForFreeShipping,
    itemCount: items.reduce((sum, item) => sum + item.qty, 0),
  }
}

export function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function detectCardNetwork(value) {
  const digits = value.replace(/\D/g, '')
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard'
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay'
  if (/^3[47]/.test(digits)) return 'Amex'
  return null
}

export function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `#KITE-${num}`
}

function addBusinessDays(start, days) {
  const date = new Date(start)
  let added = 0
  while (added < days) {
    date.setDate(date.getDate() + 1)
    const day = date.getDay()
    if (day !== 0 && day !== 6) added++
  }
  return date
}

export function getDeliveryWindow(deliveryType) {
  const now = new Date()
  const fmt = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  if (deliveryType === 'international') {
    const min = addBusinessDays(now, 7)
    const max = addBusinessDays(now, 14)
    return {
      label: '7–14 business days',
      dates: `${fmt.format(min)} – ${fmt.format(max)}`,
    }
  }
  const min = addBusinessDays(now, 3)
  const max = addBusinessDays(now, 5)
  return {
    label: '3–5 business days',
    dates: `${fmt.format(min)} – ${fmt.format(max)}`,
  }
}

export function validateCheckout({
  deliveryType,
  shipping,
  paymentMethod,
  upiMode,
  upiId,
  card,
}) {
  const errors = {}

  if (!shipping.fullName.trim() || shipping.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.'
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(shipping.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  const phoneDigits = shipping.phone.replace(/\D/g, '')
  if (deliveryType === 'india') {
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number.'
    }
  } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Enter a valid international phone number.'
  }

  if (!shipping.address.trim() || shipping.address.trim().length < 5) {
    errors.address = 'Please enter your street address.'
  }

  if (!shipping.city.trim()) {
    errors.city = 'Please enter your city.'
  }

  if (deliveryType === 'international' && !shipping.country.trim()) {
    errors.country = 'Please select a destination country.'
  }

  if (!shipping.state.trim()) {
    errors.state = deliveryType === 'india' ? 'Please select your state.' : 'Please enter your state or province.'
  }

  const pin = shipping.pinCode.trim()
  if (deliveryType === 'india') {
    if (!/^\d{6}$/.test(pin)) {
      errors.pinCode = 'Enter a valid 6-digit PIN code.'
    }
  } else if (!/^[A-Za-z0-9\s-]{3,10}$/.test(pin)) {
    errors.pinCode = 'Enter a valid postal code.'
  }

  if (paymentMethod === 'upi' && upiMode === 'id') {
    if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/.test(upiId.trim())) {
      errors.upiId = 'Enter a valid UPI ID (e.g. yourname@okaxis).'
    }
  }

  if (paymentMethod === 'card') {
    const cardDigits = card.number.replace(/\D/g, '')
    if (cardDigits.length < 15 || cardDigits.length > 16) {
      errors.cardNumber = 'Enter a valid 15 or 16-digit card number.'
    }

    const expiryMatch = card.expiry.match(/^(\d{2})\/(\d{2})$/)
    if (!expiryMatch) {
      errors.cardExpiry = 'Use MM/YY format.'
    } else {
      const month = Number(expiryMatch[1])
      const year = 2000 + Number(expiryMatch[2])
      const now = new Date()
      const currentMonth = now.getMonth() + 1
      const currentYear = now.getFullYear()
      if (month < 1 || month > 12) {
        errors.cardExpiry = 'Month must be 01–12.'
      } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
        errors.cardExpiry = 'This card has expired.'
      }
    }

    if (!/^\d{3,4}$/.test(card.cvv.trim())) {
      errors.cardCvv = 'Enter a 3 or 4-digit CVV.'
    }

    if (!card.name.trim() || card.name.trim().length < 2) {
      errors.cardName = 'Enter the name printed on your card.'
    }
  }

  return errors
}

export function maskCardNumber(number) {
  const digits = number.replace(/\D/g, '')
  const last4 = digits.slice(-4) || '0000'
  return `•••• ${last4}`
}
