import {
  FREE_INDIA_SHIPPING_THRESHOLD,
  FREE_INTERNATIONAL_SHIPPING_THRESHOLD,
  INDIA_SHIPPING_FEE,
  INDIAN_STATES,
  INTERNATIONAL_COUNTRIES,
  INTERNATIONAL_SHIPPING_FEE,
} from '../../checkoutUtils.js'
import { formatRupees } from '../../catalog.js'

const inputBase =
  'w-full rounded-lg border-2 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#1A1A1A]/35 transition-colors focus:outline-none focus:ring-2 focus:ring-[#F4976C]/40'

function Field({ id, label, optional, error, children, className = '' }) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-baseline justify-between gap-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
      >
        <span>{label}</span>
        {optional && (
          <span className="font-normal tracking-[0.12em] text-[#1A1A1A]/45">OPTIONAL</span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ShippingForm({
  deliveryType,
  onDeliveryTypeChange,
  values,
  errors,
  onChange,
}) {
  const isIndia = deliveryType === 'india'
  const fieldBorder = (key) =>
    errors[key]
      ? 'border-[#C0392B] focus:border-[#C0392B]'
      : 'border-[#1A1A1A]/15 focus:border-[#1A1A1A]'

  return (
    <section
      aria-labelledby="shipping-heading"
      className="rounded-xl border-2 border-[#1A1A1A] bg-white p-5 shadow-[5px_5px_0_#D2FDFF] sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A]/10 pb-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#1A1A1A]/60 uppercase">
            Step 01 // Destination
          </p>
          <h2 id="shipping-heading" className="mt-0.5 font-wide text-base font-semibold tracking-tight text-[#1A1A1A] uppercase sm:text-lg">
            Shipping &amp; Delivery
          </h2>
        </div>
        <span className="rounded-full border border-[#1A1A1A]/15 bg-[#EEFBF8] px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#1A1A1A] uppercase">
          {isIndia ? '3–5 Business Days' : '7–14 Business Days'}
        </span>
      </div>

      {/* Delivery mode toggle */}
      <fieldset className="mb-6">
        <legend className="mb-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase">
          Delivery Region
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={isIndia}
            onClick={() => onDeliveryTypeChange('india')}
            className={`flex items-start justify-between gap-3 rounded-lg border-2 p-3.5 text-left transition-all ${
              isIndia
                ? 'border-[#1A1A1A] bg-[#FBE5A2]/70 shadow-[3px_3px_0_#1A1A1A]'
                : 'border-[#1A1A1A]/15 bg-[#FFF9E6]/50 hover:border-[#1A1A1A]/40'
            }`}
          >
            <div>
              <p className="font-wide text-[11px] font-semibold text-[#1A1A1A] uppercase">
                Pan India Delivery
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[#1A1A1A]/65">
                Free over {formatRupees(FREE_INDIA_SHIPPING_THRESHOLD)} · else {formatRupees(INDIA_SHIPPING_FEE)}
              </p>
            </div>
            <span
              aria-hidden
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1A1A1A] text-[10px] font-bold ${
                isIndia ? 'bg-[#F4976C] text-[#1A1A1A]' : 'bg-white text-transparent'
              }`}
            >
              ✓
            </span>
          </button>

          <button
            type="button"
            aria-pressed={!isIndia}
            onClick={() => onDeliveryTypeChange('international')}
            className={`flex items-start justify-between gap-3 rounded-lg border-2 p-3.5 text-left transition-all ${
              !isIndia
                ? 'border-[#1A1A1A] bg-[#EEFBF8] shadow-[3px_3px_0_#1A1A1A]'
                : 'border-[#1A1A1A]/15 bg-[#FFF9E6]/50 hover:border-[#1A1A1A]/40'
            }`}
          >
            <div>
              <p className="font-wide text-[11px] font-semibold text-[#1A1A1A] uppercase">
                International Shipping
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[#1A1A1A]/65">
                Flat {formatRupees(INTERNATIONAL_SHIPPING_FEE)} · free over {formatRupees(FREE_INTERNATIONAL_SHIPPING_THRESHOLD)}
              </p>
            </div>
            <span
              aria-hidden
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1A1A1A] text-[10px] font-bold ${
                !isIndia ? 'bg-[#F4976C] text-[#1A1A1A]' : 'bg-white text-transparent'
              }`}
            >
              ✓
            </span>
          </button>
        </div>
      </fieldset>

      {/* Contact details */}
      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <Field id="fullName" label="Full Name" error={errors.fullName} className="sm:col-span-2">
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="e.g. Rohan Sharma"
            value={values.fullName}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
            onChange={(e) => onChange('fullName', e.target.value)}
            className={`${inputBase} ${fieldBorder('fullName')}`}
          />
        </Field>

        <Field id="email" label="Email Address" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="rohan@example.com"
            value={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            onChange={(e) => onChange('email', e.target.value)}
            className={`${inputBase} ${fieldBorder('email')}`}
          />
        </Field>

        <Field id="phone" label="Phone Number" error={errors.phone}>
          <div className="flex">
            <span className="inline-flex shrink-0 items-center rounded-l-lg border-2 border-r-0 border-[#1A1A1A]/15 bg-[#FFF9E6] px-3 font-mono text-xs font-bold text-[#1A1A1A]">
              {isIndia ? '+91' : '+'}
            </span>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder={isIndia ? '98765 43210' : '1 415 555 0199'}
              value={values.phone}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
              onChange={(e) => {
                const raw = isIndia ? e.target.value.replace(/[^\d\s]/g, '').slice(0, 12) : e.target.value.slice(0, 18)
                onChange('phone', raw)
              }}
              className={`${inputBase} rounded-l-none ${fieldBorder('phone')}`}
            />
          </div>
        </Field>
      </div>

      {/* Address fields */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="address" label="Street Address" error={errors.address} className="sm:col-span-2">
          <input
            id="address"
            name="address"
            type="text"
            autoComplete="street-address"
            placeholder="House / Flat no., Building, Street"
            value={values.address}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'address-error' : undefined}
            onChange={(e) => onChange('address', e.target.value)}
            className={`${inputBase} ${fieldBorder('address')}`}
          />
        </Field>

        <Field id="landmark" label="Apartment / Landmark" optional className="sm:col-span-2">
          <input
            id="landmark"
            name="landmark"
            type="text"
            autoComplete="address-line2"
            placeholder="Floor, Suite, Nearby landmark"
            value={values.landmark}
            onChange={(e) => onChange('landmark', e.target.value)}
            className={`${inputBase} border-[#1A1A1A]/15 focus:border-[#1A1A1A]`}
          />
        </Field>

        {!isIndia && (
          <Field id="country" label="Country" error={errors.country} className="sm:col-span-2">
            <select
              id="country"
              name="country"
              autoComplete="country-name"
              value={values.country}
              aria-invalid={Boolean(errors.country)}
              aria-describedby={errors.country ? 'country-error' : undefined}
              onChange={(e) => onChange('country', e.target.value)}
              className={`${inputBase} ${fieldBorder('country')}`}
            >
              <option value="">Select country</option>
              {INTERNATIONAL_COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field id="city" label="City" error={errors.city}>
          <input
            id="city"
            name="city"
            type="text"
            autoComplete="address-level2"
            placeholder={isIndia ? 'e.g. Mumbai' : 'e.g. London'}
            value={values.city}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'city-error' : undefined}
            onChange={(e) => onChange('city', e.target.value)}
            className={`${inputBase} ${fieldBorder('city')}`}
          />
        </Field>

        <Field
          id="state"
          label={isIndia ? 'State / UT' : 'State / Province'}
          error={errors.state}
        >
          {isIndia ? (
            <select
              id="state"
              name="state"
              autoComplete="address-level1"
              value={values.state}
              aria-invalid={Boolean(errors.state)}
              aria-describedby={errors.state ? 'state-error' : undefined}
              onChange={(e) => onChange('state', e.target.value)}
              className={`${inputBase} ${fieldBorder('state')}`}
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="state"
              name="state"
              type="text"
              autoComplete="address-level1"
              placeholder="State / Region"
              value={values.state}
              aria-invalid={Boolean(errors.state)}
              aria-describedby={errors.state ? 'state-error' : undefined}
              onChange={(e) => onChange('state', e.target.value)}
              className={`${inputBase} ${fieldBorder('state')}`}
            />
          )}
        </Field>

        <Field
          id="pinCode"
          label={isIndia ? 'PIN Code' : 'Postal / ZIP Code'}
          error={errors.pinCode}
          className="sm:col-span-2 sm:max-w-[220px]"
        >
          <input
            id="pinCode"
            name="pinCode"
            type="text"
            autoComplete="postal-code"
            inputMode={isIndia ? 'numeric' : 'text'}
            maxLength={isIndia ? 6 : 10}
            placeholder={isIndia ? '400001' : 'SW1A 1AA'}
            value={values.pinCode}
            aria-invalid={Boolean(errors.pinCode)}
            aria-describedby={errors.pinCode ? 'pinCode-error' : undefined}
            onChange={(e) => {
              const next = isIndia
                ? e.target.value.replace(/\D/g, '').slice(0, 6)
                : e.target.value.toUpperCase().slice(0, 10)
              onChange('pinCode', next)
            }}
            className={`${inputBase} font-mono tracking-wider ${fieldBorder('pinCode')}`}
          />
        </Field>
      </div>
    </section>
  )
}
