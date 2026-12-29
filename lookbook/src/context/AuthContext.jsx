import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const USER_STORAGE_KEY = 'kite-lookbook-user'
const ORDERS_STORAGE_KEY = 'kite-lookbook-orders'
const ADDRESS_STORAGE_KEY = 'kite-lookbook-address'

const SEED_ORDERS = [
  {
    id: '#KITE-8492',
    date: '25 Dec 2026',
    status: 'Shipped',
    total: 12498,
    itemCount: 2,
    items: [
      { name: 'Air Cushion Sneaker', size: 'UK 8', qty: 1, price: 7499 },
      { name: 'Boxy Bomber', size: 'M', qty: 1, price: 4999 },
    ],
  },
  {
    id: '#KITE-7104',
    date: '11 Dec 2026',
    status: 'Delivered',
    total: 4299,
    itemCount: 1,
    items: [{ name: 'Classic Oxford', size: 'UK 9', qty: 1, price: 4299 }],
  },
]

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  address: '',
  landmark: '',
  city: '',
  state: '',
  pinCode: '',
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key)
    } else {
      window.localStorage.setItem(key, JSON.stringify(value))
    }
  } catch {
    // Ignore storage quota or private-browsing errors.
  }
}

function deriveNameFromEmail(email) {
  const local = (email || '').split('@')[0] || 'Member'
  return local
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function firstNameOf(user) {
  const name = user?.fullName?.trim()
  if (!name) return 'Friend'
  return name.split(/\s+/)[0]
}

export function initialOf(user) {
  return (firstNameOf(user).charAt(0) || 'K').toUpperCase()
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = readJson(USER_STORAGE_KEY, null)
    return saved && typeof saved.email === 'string' ? saved : null
  })

  const [orders, setOrders] = useState(() => {
    const saved = readJson(ORDERS_STORAGE_KEY, null)
    return Array.isArray(saved) && saved.length > 0 ? saved : SEED_ORDERS
  })

  const [savedAddress, setSavedAddress] = useState(() => {
    const saved = readJson(ADDRESS_STORAGE_KEY, null)
    return saved && typeof saved === 'object'
      ? { ...EMPTY_ADDRESS, ...saved }
      : EMPTY_ADDRESS
  })

  useEffect(() => {
    writeJson(USER_STORAGE_KEY, user)
  }, [user])

  useEffect(() => {
    writeJson(ORDERS_STORAGE_KEY, orders)
  }, [orders])

  useEffect(() => {
    writeJson(ADDRESS_STORAGE_KEY, savedAddress)
  }, [savedAddress])

  const login = useCallback(({ email }) => {
    const cleanEmail = email.trim().toLowerCase()
    const nextUser = {
      fullName: deriveNameFromEmail(cleanEmail),
      email: cleanEmail,
      provider: 'email',
      joinedAt: new Date().toISOString(),
    }
    setUser(nextUser)
    setOrders((old) => (Array.isArray(old) && old.length > 0 ? old : SEED_ORDERS))
    return nextUser
  }, [])

  const signup = useCallback(({ fullName, email }) => {
    const cleanEmail = email.trim().toLowerCase()
    const cleanName = fullName.trim()
    const nextUser = {
      fullName: cleanName,
      email: cleanEmail,
      provider: 'email',
      joinedAt: new Date().toISOString(),
    }
    setUser(nextUser)
    setSavedAddress((old) => (old.fullName ? old : { ...old, fullName: cleanName }))
    setOrders((old) => (Array.isArray(old) && old.length > 0 ? old : SEED_ORDERS))
    return nextUser
  }, [])

  const loginWithGoogle = useCallback(() => {
    const nextUser = {
      fullName: 'Kite Member',
      email: 'member@kitestudio.in',
      provider: 'google',
      joinedAt: new Date().toISOString(),
    }
    setUser(nextUser)
    setOrders((old) => (Array.isArray(old) && old.length > 0 ? old : SEED_ORDERS))
    return nextUser
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  const saveAddress = useCallback((address) => {
    setSavedAddress({ ...EMPTY_ADDRESS, ...address })
  }, [])

  const addOrder = useCallback((order) => {
    if (!order || !order.id) return
    const dateFmt = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    const record = {
      id: order.id,
      date: dateFmt.format(new Date()),
      status: 'Confirmed',
      total: order.totals?.total ?? 0,
      itemCount: order.totals?.itemCount ?? order.items?.length ?? 0,
      items: (order.items || []).map((item) => ({
        name: item.name,
        size: item.size || null,
        qty: item.qty || 1,
        price: item.price,
      })),
    }
    setOrders((old) => [record, ...(Array.isArray(old) ? old : []).filter((o) => o.id !== record.id)])
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      signup,
      loginWithGoogle,
      logout,
      orders,
      addOrder,
      savedAddress,
      saveAddress,
    }),
    [user, login, signup, loginWithGoogle, logout, orders, addOrder, savedAddress, saveAddress]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}
