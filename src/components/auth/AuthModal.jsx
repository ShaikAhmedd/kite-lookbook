import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { firstNameOf, useAuth } from '../../context/AuthContext.jsx'

const inputClass = (hasError) =>
  `w-full rounded-lg border-2 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#1A1A1A]/35 transition-colors focus:outline-none focus:ring-2 focus:ring-[#F4976C]/40 ${
    hasError ? 'border-[#C0392B]' : 'border-[#1A1A1A]/20 focus:border-[#1A1A1A]'
  }`

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden>
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.26a12 12 0 0 0 0 10.8l4.01-3.11Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.11C6.22 6.86 8.87 4.75 12 4.75Z" />
    </svg>
  )
}

export default function AuthModal({ open, onClose, onSuccess }) {
  const { login, signup, loginWithGoogle } = useAuth()
  const [mode, setMode] = useState('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const firstInputRef = useRef(null)

  useEffect(() => {
    if (!open) {
      setErrors({})
      setLoading(false)
      return
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = setTimeout(() => firstInputRef.current?.focus({ preventScroll: true }), 80)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.body.style.overflow = prev
      clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open, onClose])

  const switchMode = (next) => {
    setMode(next)
    setErrors({})
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (loading) return

    const nextErrors = {}
    if (mode === 'signup' && fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setLoading(true)
    setTimeout(() => {
      const signedInUser =
        mode === 'signup'
          ? signup({ fullName, email, password })
          : login({ email, password })
      setLoading(false)
      setFullName('')
      setPassword('')
      onClose()
      onSuccess?.(
        mode === 'signup'
          ? `Welcome to Kite, ${firstNameOf(signedInUser)}!`
          : `Welcome back, ${firstNameOf(signedInUser)}!`
      )
    }, 350)
  }

  const handleGoogle = () => {
    if (loading) return
    setLoading(true)
    setTimeout(() => {
      const signedInUser = loginWithGoogle()
      setLoading(false)
      onClose()
      onSuccess?.(`Signed in as ${firstNameOf(signedInUser)}`)
    }, 300)
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={mode === 'signup' ? 'Create account' : 'Sign in'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1A1A1A]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[430px] overflow-hidden rounded-2xl border-2 border-[#1A1A1A] bg-[#FFF9E6] text-[#1A1A1A] shadow-[8px_8px_0_#F4976C]"
          >
            {/* Header strip */}
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#1A1A1A] bg-[#FBE5A2] px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono text-[9px] font-bold tracking-[0.24em] text-[#1A1A1A]/65 uppercase">
                  Kite Studio // Account
                </p>
                <h2 className="mt-1 font-wide text-lg font-semibold tracking-tight text-[#1A1A1A] uppercase sm:text-xl">
                  {mode === 'signup' ? 'Create Account' : 'Sign In'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1A1A1A] bg-[#FFF9E6] text-sm font-bold transition-colors hover:bg-[#F4976C]"
              >
                ✕
              </button>
            </div>

            <div className="px-5 py-5 sm:px-6 sm:py-6">
              {/* Toggle tabs */}
              <div className="mb-5 grid grid-cols-2 rounded-full border-2 border-[#1A1A1A] bg-white p-1">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className={`rounded-full py-2 font-wide text-[10px] font-semibold tracking-wider uppercase transition-colors ${
                    mode === 'signin'
                      ? 'bg-[#1A1A1A] text-[#FBE5A2]'
                      : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`rounded-full py-2 font-wide text-[10px] font-semibold tracking-wider uppercase transition-colors ${
                    mode === 'signup'
                      ? 'bg-[#1A1A1A] text-[#FBE5A2]'
                      : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Google mock CTA */}
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#1A1A1A] bg-white px-4 py-2.5 font-sans text-sm font-semibold text-[#1A1A1A] transition-colors hover:bg-[#EEFBF8] disabled:opacity-70"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <div className="my-4 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#1A1A1A]/15" />
                <span className="font-mono text-[9px] tracking-[0.2em] text-[#1A1A1A]/50 uppercase">
                  or with email
                </span>
                <span className="h-px flex-1 bg-[#1A1A1A]/15" />
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-fullName"
                      className="mb-1.5 block font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                    >
                      Full Name
                    </label>
                    <input
                      ref={firstInputRef}
                      id="auth-fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Rohan Sharma"
                      value={fullName}
                      aria-invalid={Boolean(errors.fullName)}
                      onChange={(e) => {
                        setFullName(e.target.value)
                        if (errors.fullName) setErrors((o) => ({ ...o, fullName: undefined }))
                      }}
                      className={inputClass(Boolean(errors.fullName))}
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1.5 block font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                  >
                    Email Address
                  </label>
                  <input
                    ref={mode === 'signin' ? firstInputRef : undefined}
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    aria-invalid={Boolean(errors.email)}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errors.email) setErrors((o) => ({ ...o, email: undefined }))
                    }}
                    className={inputClass(Boolean(errors.email))}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1.5 block font-mono text-[10px] font-bold tracking-[0.18em] text-[#1A1A1A]/80 uppercase"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    placeholder="At least 6 characters"
                    value={password}
                    aria-invalid={Boolean(errors.password)}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password) setErrors((o) => ({ ...o, password: undefined }))
                    }}
                    className={inputClass(Boolean(errors.password))}
                  />
                  {errors.password && (
                    <p role="alert" className="mt-1 font-mono text-[10px] text-[#C0392B]">
                      {errors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 w-full rounded-full border-2 border-[#1A1A1A] bg-[#F4976C] px-6 py-3 font-wide text-xs font-semibold tracking-wider text-[#1A1A1A] uppercase shadow-[3px_3px_0_#1A1A1A] transition-transform hover:-translate-y-0.5 disabled:opacity-75"
                >
                  {loading
                    ? 'Just a second…'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Sign In'}
                </button>
              </form>

              <p className="mt-4 text-center font-mono text-[9px] tracking-[0.14em] text-[#1A1A1A]/50 uppercase">
                Demo auth · stored locally in your browser
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
