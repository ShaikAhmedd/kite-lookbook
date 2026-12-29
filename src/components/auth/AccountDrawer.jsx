import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { firstNameOf, initialOf, useAuth } from '../../context/AuthContext.jsx'
import { INDIAN_STATES } from '../../checkoutUtils.js'
import { formatRupees } from '../../catalog.js'

const STATUS_STYLES = {
  Delivered: 'bg-[#D2FDFF] text-[#1A1A1A] border-[#1A1A1A]/25',
  Shipped: 'bg-[#FBE5A2] text-[#1A1A1A] border-[#1A1A1A]/25',
  Confirmed: 'bg-[#F4976C]/45 text-[#1A1A1A] border-[#1A1A1A]/25',
}

const inputBase =
  'w-full rounded-lg border-2 border-[#1A1A1A]/20 bg-white px-3 py-2 text-xs text-[#1A1A1A] placeholder:text-[#1A1A1A]/35 focus:border-[#1A1A1A] focus:outline-none'

export default function AccountDrawer({
  open,
  onClose,
  wishlistCount,
  onOpenWishlist,
  onNotify,
}) {
  const { user, orders, savedAddress, saveAddress, logout } = useAuth()
  const [tab, setTab] = useState('overview')
  const [addr, setAddr] = useState(savedAddress)
  const [addrError, setAddrError] = useState('')
  const [addrSaved, setAddrSaved] = useState(false)
  const closeRef = useRef(null)

  useEffect(() => {
    setAddr(savedAddress)
  }, [savedAddress])

  useEffect(() => {
    if (!open) {
      setTab('overview')
      setAddrError('')
      setAddrSaved(false)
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

  if (!user) return null

  const firstName = firstNameOf(user)
  const initial = initialOf(user)

  const handleSaveAddress = (e) => {
    e.preventDefault()
    setAddrError('')
    setAddrSaved(false)

    if (!addr.fullName.trim() || !addr.address.trim() || !addr.city.trim() || !addr.state.trim()) {
      setAddrError('Please fill in name, street address, city, and state.')
      return
    }
    if (addr.phone.trim() && !/^[6-9]\d{9}$/.test(addr.phone.replace(/\D/g, ''))) {
      setAddrError('Enter a valid 10-digit Indian mobile number.')
      return
    }
    if (addr.pinCode.trim() && !/^\d{6}$/.test(addr.pinCode.trim())) {
      setAddrError('Enter a valid 6-digit PIN code.')
      return
    }

    saveAddress({
      fullName: addr.fullName.trim(),
      phone: addr.phone.replace(/\D/g, ''),
      address: addr.address.trim(),
      landmark: addr.landmark.trim(),
      city: addr.city.trim(),
      state: addr.state,
      pinCode: addr.pinCode.trim(),
    })
    setAddrSaved(true)
    onNotify?.('Saved Pan-India address')
  }

  const handleSignOut = () => {
    logout()
    onClose()
    onNotify?.('Signed out of Kite Studio')
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[75] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Account menu"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1A1A1A]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[410px] flex-col border-l-2 border-[#1A1A1A] bg-[#FFF9E6] text-[#1A1A1A] shadow-2xl"
          >
            {/* Pastel yellow header */}
            <div className="border-b-2 border-[#1A1A1A] bg-[#FBE5A2] px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#1A1A1A] bg-[#F4976C] font-wide text-base font-bold text-[#1A1A1A] shadow-[2px_2px_0_#1A1A1A]">
                    {initial}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] font-bold tracking-[0.22em] text-[#1A1A1A]/60 uppercase">
                      Kite Member
                    </p>
                    <h2 className="truncate font-wide text-base font-semibold tracking-tight text-[#1A1A1A] uppercase">
                      Hi, {firstName}
                    </h2>
                    <p className="truncate font-mono text-[10px] text-[#1A1A1A]/70">
                      {user.email}
                    </p>
                  </div>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close account drawer"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1A1A1A] bg-[#FFF9E6] text-sm font-bold hover:bg-[#F4976C]"
                >
                  ✕
                </button>
              </div>

              {/* Tab navigation */}
              <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-full border-2 border-[#1A1A1A] bg-white p-1">
                {[
                  ['overview', 'Overview'],
                  ['orders', `Orders (${orders.length})`],
                  ['address', 'Address'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`rounded-full py-1.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase transition-colors ${
                      tab === id ? 'bg-[#1A1A1A] text-[#FBE5A2]' : 'text-[#1A1A1A]/75 hover:text-[#1A1A1A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
              {tab === 'overview' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="flex w-full items-center justify-between rounded-xl border-2 border-[#1A1A1A] bg-white px-4 py-3.5 text-left shadow-[3px_3px_0_#FBE5A2] transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <p className="font-wide text-xs font-semibold uppercase">My Orders</p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#1A1A1A]/60">
                        {orders.length} {orders.length === 1 ? 'order' : 'orders'} · latest {orders[0]?.id ?? '—'}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#FBE5A2] px-2.5 py-0.5 font-mono text-[10px] font-bold">
                      {orders.length} →
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab('address')}
                    className="flex w-full items-center justify-between rounded-xl border-2 border-[#1A1A1A] bg-white px-4 py-3.5 text-left shadow-[3px_3px_0_#D2FDFF] transition-transform hover:-translate-y-0.5"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-wide text-xs font-semibold uppercase">Saved Addresses</p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[#1A1A1A]/60">
                        {savedAddress.address
                          ? `${savedAddress.city}, ${savedAddress.state} ${savedAddress.pinCode}`
                          : 'Add a Pan-India address for faster checkout'}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold">Edit →</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenWishlist?.()
                    }}
                    className="flex w-full items-center justify-between rounded-xl border-2 border-[#1A1A1A] bg-white px-4 py-3.5 text-left shadow-[3px_3px_0_#F4976C] transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <p className="font-wide text-xs font-semibold uppercase">Wishlist</p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#1A1A1A]/60">
                        Synced with the heart icon in your header
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F4976C]/40 px-2.5 py-0.5 font-mono text-[10px] font-bold">
                      ♡ {wishlistCount}
                    </span>
                  </button>

                  {/* Recent order preview */}
                  {orders[0] && (
                    <div className="mt-4 rounded-xl border border-[#1A1A1A]/20 bg-[#EEFBF8] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#1A1A1A]/60 uppercase">
                          Latest Order
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                            STATUS_STYLES[orders[0].status] ?? STATUS_STYLES.Confirmed
                          }`}
                        >
                          {orders[0].status}
                        </span>
                      </div>
                      <p className="mt-1.5 font-wide text-sm font-semibold">{orders[0].id}</p>
                      <p className="font-mono text-[10px] text-[#1A1A1A]/70">
                        {orders[0].date} · {formatRupees(orders[0].total)}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {tab === 'orders' && (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border-2 border-[#1A1A1A] bg-white p-4 shadow-[3px_3px_0_#FBE5A2]"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-[#1A1A1A]/10 pb-2.5">
                        <div>
                          <p className="font-wide text-xs font-semibold">{order.id}</p>
                          <p className="font-mono text-[10px] text-[#1A1A1A]/60">{order.date}</p>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                            STATUS_STYLES[order.status] ?? STATUS_STYLES.Confirmed
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <ul className="mt-2.5 space-y-1">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate">
                              {item.qty}× {item.name}
                              {item.size ? ` (${item.size})` : ''}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] font-bold">
                              {formatRupees(item.price * item.qty)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex items-center justify-between border-t border-[#1A1A1A]/10 pt-2 font-mono text-xs font-bold">
                        <span>Total</span>
                        <span>{formatRupees(order.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'address' && (
                <form onSubmit={handleSaveAddress} noValidate className="space-y-3.5">
                  <p className="font-mono text-[10px] leading-relaxed text-[#1A1A1A]/65">
                    Your saved Pan-India address automatically pre-fills on the Checkout page.
                  </p>

                  <div>
                    <label htmlFor="addr-name" className="mb-1 block font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
                      Full Name
                    </label>
                    <input
                      id="addr-name"
                      type="text"
                      placeholder="Rohan Sharma"
                      value={addr.fullName}
                      onChange={(e) => {
                        setAddr((o) => ({ ...o, fullName: e.target.value }))
                        setAddrSaved(false)
                      }}
                      className={inputBase}
                    />
                  </div>

                  <div>
                    <label htmlFor="addr-phone" className="mb-1 block font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
                      Mobile Number (+91)
                    </label>
                    <input
                      id="addr-phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="9876543210"
                      maxLength={10}
                      value={addr.phone}
                      onChange={(e) => {
                        setAddr((o) => ({ ...o, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                        setAddrSaved(false)
                      }}
                      className={`${inputBase} font-mono`}
                    />
                  </div>

                  <div>
                    <label htmlFor="addr-street" className="mb-1 block font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
                      Street Address
                    </label>
                    <input
                      id="addr-street"
                      type="text"
                      placeholder="House / Flat no., Street"
                      value={addr.address}
                      onChange={(e) => {
                        setAddr((o) => ({ ...o, address: e.target.value }))
                        setAddrSaved(false)
                      }}
                      className={inputBase}
                    />
                  </div>

                  <div>
                    <label htmlFor="addr-landmark" className="mb-1 block font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
                      Apartment / Landmark (Optional)
                    </label>
                    <input
                      id="addr-landmark"
                      type="text"
                      placeholder="Near Metro Station"
                      value={addr.landmark}
                      onChange={(e) => {
                        setAddr((o) => ({ ...o, landmark: e.target.value }))
                        setAddrSaved(false)
                      }}
                      className={inputBase}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="addr-city" className="mb-1 block font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
                        City
                      </label>
                      <input
                        id="addr-city"
                        type="text"
                        placeholder="Mumbai"
                        value={addr.city}
                        onChange={(e) => {
                          setAddr((o) => ({ ...o, city: e.target.value }))
                          setAddrSaved(false)
                        }}
                        className={inputBase}
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-pin" className="mb-1 block font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
                        PIN Code
                      </label>
                      <input
                        id="addr-pin"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="400001"
                        value={addr.pinCode}
                        onChange={(e) => {
                          setAddr((o) => ({ ...o, pinCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                          setAddrSaved(false)
                        }}
                        className={`${inputBase} font-mono`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="addr-state" className="mb-1 block font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
                      State / UT
                    </label>
                    <select
                      id="addr-state"
                      value={addr.state}
                      onChange={(e) => {
                        setAddr((o) => ({ ...o, state: e.target.value }))
                        setAddrSaved(false)
                      }}
                      className={inputBase}
                    >
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {addrError && (
                    <p role="alert" className="font-mono text-[10px] text-[#C0392B]">
                      {addrError}
                    </p>
                  )}
                  {addrSaved && (
                    <p className="font-mono text-[10px] font-bold text-[#1A6B4C]">
                      ✓ Address saved for checkout.
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-full border-2 border-[#1A1A1A] bg-[#F4976C] px-5 py-2.5 font-wide text-[11px] font-semibold tracking-wider text-[#1A1A1A] uppercase shadow-[3px_3px_0_#1A1A1A] transition-transform hover:-translate-y-0.5"
                  >
                    Save Address
                  </button>
                </form>
              )}
            </div>

            {/* Footer sign out */}
            <div className="border-t-2 border-[#1A1A1A]/15 bg-[#FBE5A2]/50 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full rounded-full border-2 border-[#1A1A1A] bg-white px-5 py-2.5 font-wide text-[11px] font-semibold tracking-wider text-[#1A1A1A] uppercase transition-colors hover:bg-[#1A1A1A] hover:text-[#FBE5A2]"
              >
                Sign Out
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
