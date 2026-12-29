import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './Navbar.jsx'
import FilterBar from './FilterBar.jsx'
import Carousel from './Carousel.jsx'
import ShopView from './ShopView.jsx'
import KickRack from './KickRack.jsx'
import JacketCarousel from './JacketCarousel.jsx'
import Hoodies from './Hoodies.jsx'
import HoodiesPage from './HoodiesPage.jsx'
import KicksPage from './KicksPage.jsx'
import OuterwearPage from './OuterwearPage.jsx'
import CartDrawer from './CartDrawer.jsx'
import WishlistDrawer from './WishlistDrawer.jsx'
import ProductPage from './ProductPage.jsx'
import OuterwearProductPage from './OuterwearProductPage.jsx'
import HoodieProductPage from './HoodieProductPage.jsx'
import CheckoutPage from './CheckoutPage.jsx'
import AuthModal from './components/auth/AuthModal.jsx'
import AccountDrawer from './components/auth/AccountDrawer.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { LOOKS } from './looks.js'
import { lookItemToCartEntry } from './catalog.js'
import { filterLooks, isKickCategory, matchesPrice, sectionForCategory } from './filters.js'
import {
  loadCart,
  loadRecent,
  loadWishlist,
  saveCart,
  saveRecent,
  saveWishlist,
} from './storage.js'
import { resolveWishlist, wishlistKey } from './wishlist.js'
import {
  productFromBaseKey,
  productRef,
  productsBySlugs,
  similarProducts,
} from './products.js'
import { CHECKOUT_ROUTE, parseRoute } from './routes.js'

const COUNT = LOOKS.length
const pad = (n) => String(n).padStart(2, '0')

// ── Helpers ────────────────────────────────────────────────────────────────

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

// ── Core state ─────────────────────────────────────────────────────────────

export default function App() {
  // URL-driven route – this is the single source of truth for what the UI shows.
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))

  // Storefront state
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState(() => parseRoute(window.location.hash).category)
  const [size, setSize] = useState('all')
  const [priceRange, setPriceRange] = useState('all')
  const [sizeChoice, setSizeChoice] = useState({})
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlist, setWishlist] = useState(loadWishlist)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [recent, setRecent] = useState(loadRecent())
  const { user, isAuthenticated } = useAuth()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const firstRender = useRef(true)
  const lastSectionHashRef = useRef('#looks')

  const activeProduct = route.type === 'product' ? route.entry : null
  const similar = useMemo(() => similarProducts(activeProduct, 4), [activeProduct])
  const lastViewed = useMemo(
    () => productsBySlugs(recent).filter((item) => item.slug !== activeProduct?.slug),
    [recent, activeProduct]
  )

  const visibleLooks = useMemo(() => filterLooks(LOOKS, { search, priceRange }), [search, priceRange])
  const visibleLookIndices = useMemo(() => visibleLooks.map((l) => LOOKS.indexOf(l)), [visibleLooks])
  const hasVisibleLook = visibleLookIndices.length > 0
  const look = LOOKS[active]

  // ── Persistence ──────────────────────────────────────────────────────────

  // Persist cart whenever it changes.
  useEffect(() => saveCart(cart), [cart])
  // Persist wishlist whenever it changes.
  useEffect(() => saveWishlist(wishlist), [wishlist])
  // Persist recently viewed whenever it changes.
  useEffect(() => saveRecent(recent), [recent])
  // Keep document title in sync.
  useEffect(() => {
    document.title =
      route.type === 'checkout'
        ? 'Checkout · Kite Studio'
        : activeProduct
          ? `${activeProduct.name} · Kite Studio`
          : 'Kite Studio — Winter Drop'
  }, [route.type, activeProduct])

  // ── Hash change listener ─────────────────────────────────────────────────
  useEffect(() => {
    const onHashChange = () => {
      const next = parseRoute(window.location.hash)
      if (next.type !== 'product' && next.type !== 'category') {
        lastSectionHashRef.current = window.location.hash || '#looks'
        setCategory(next.category)
      }
      setRoute(next)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // ── Smooth scroll on route change ─────────────────────────────────────────
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (route.type === 'product' || route.type === 'checkout' || route.type === 'category') {
      scrollToTop()
    } else if (route.sectionId) {
      const target = document.getElementById(route.sectionId)
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      }
    }
  }, [route])

  // Track recently viewed product slugs (most recent first, unique, max 6).
  const activeSlug = activeProduct?.slug ?? null
  useEffect(() => {
    if (!activeSlug) return
    setRecent((old) => [activeSlug, ...old.filter((slug) => slug !== activeSlug)].slice(0, 6))
  }, [activeSlug])

  // Keep hero look valid when filters change.
  useEffect(() => {
    if (visibleLookIndices.length === 0) return
    if (!visibleLookIndices.includes(active)) {
      setActive(visibleLookIndices[0])
      setOpen(false)
    }
  }, [visibleLookIndices, active])

  // ── Helper callbacks ─────────────────────────────────────────────────────

  // ── Wishlist keys ────────────────────────────────────────────────────────

  const wishlistKeys = useMemo(
    () => new Set(wishlist.map((entry) => wishlistKey(entry.type, entry.id))),
    [wishlist]
  )
  const resolvedWishlist = useMemo(() => resolveWishlist(wishlist), [wishlist])

  const openCart = useCallback(() => {
    setWishlistOpen(false)
    setCartOpen(true)
  }, [])

  const showToast = useCallback((message, action = null) => {
    clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, action })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }, [])

  const openWishlist = useCallback(() => {
    setCartOpen(false)
    setAccountOpen(false)
    setWishlistOpen(true)
  }, [])

  const openAccount = useCallback(() => {
    setCartOpen(false)
    setWishlistOpen(false)
    if (isAuthenticated) {
      setAccountOpen(true)
    } else {
      setAuthModalOpen(true)
    }
  }, [isAuthenticated])

  const addToCart = useCallback(
    (entriesOrEntry) => {
      const entries = (Array.isArray(entriesOrEntry) ? entriesOrEntry : [entriesOrEntry]).filter(
        Boolean
      )
      if (entries.length === 0) return

      setCart((old) => {
        const next = [...old]
        for (const entry of entries) {
          const idx = next.findIndex((item) => item.cartId === entry.cartId)
          if (idx >= 0) {
            next[idx] = { ...next[idx], qty: next[idx].qty + (entry.qty || 1) }
          } else {
            next.push({ ...entry, qty: entry.qty || 1 })
          }
        }
        return next
      })

      if (entries.length === 1) {
        const e = entries[0]
        showToast(`Added ${e.name}${e.size ? ` (${e.size})` : ''}`, {
          label: 'View Bag',
          onClick: openCart,
        })
      } else {
        showToast(`Added ${entries.length} pieces to bag`, {
          label: 'View Bag',
          onClick: openCart,
        })
      }
    },
    [showToast, openCart]
  )

  const toggleWishlist = useCallback(
    (type, product) => {
      const key = wishlistKey(type, product.id)
      const isSaved = wishlistKeys.has(key)
      setWishlist((old) => {
        if (isSaved) {
          return old.filter((entry) => wishlistKey(entry.type, entry.id) !== key)
        }
        return [
          ...old.filter((entry) => wishlistKey(entry.type, entry.id) !== key),
          { type, id: product.id },
        ]
      })
      if (isSaved) {
        showToast(`Removed ${product.name} from wishlist`)
      } else {
        showToast(`Saved ${product.name} to wishlist`, {
          label: 'View Wishlist',
          onClick: openWishlist,
        })
      }
    },
    [wishlistKeys, showToast, openWishlist]
  )

  const removeFromWishlist = useCallback(
    (item) => {
      setWishlist((old) =>
        old.filter((entry) => !(entry.type === item.type && entry.id === item.id))
      )
      showToast(`Removed ${item.name} from wishlist`)
    },
    [showToast]
  )

  const moveWishlistToCart = useCallback(
    (item) => {
      const entry = item.toCartEntry()
      if (!entry) return
      addToCart(entry)
      setWishlist((old) =>
        old.filter((entry) => !(entry.type === item.type && entry.id === item.id))
      )
    },
    [addToCart]
  )

  const clearWishlist = useCallback(() => setWishlist([]), [])

  const updateQty = useCallback((cartId, delta) => {
    setCart((old) =>
      old
        .map((item) => (item.cartId === cartId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    )
  }, [])

  const removeItem = useCallback((cartId) => {
    setCart((old) => old.filter((item) => item.cartId !== cartId))
  }, [])

  const clearBag = useCallback(() => setCart([]), [])

  const activeFilterCount =
    (search.trim() ? 1 : 0) + (size !== 'all' ? 1 : 0) + (priceRange !== 'all' ? 1 : 0)

  const clearFilters = useCallback(() => {
    setSearch('')
    setCategory('all')
    setSize('all')
    setPriceRange('all')
  }, [])

  const bagQtyByKey = useMemo(() => {
    const map = {}
    for (const item of cart) {
      map[item.baseKey] = (map[item.baseKey] ?? 0) + item.qty
    }
    return map
  }, [cart])




  // ── "Back to rack" from the product page ─────────────────────────────────
  const navigateToCheckout = useCallback(() => {
    setCartOpen(false)
    setWishlistOpen(false)
    if (!window.location.hash.startsWith('#/')) {
      lastSectionHashRef.current = window.location.hash || '#looks'
    }
    window.location.hash = CHECKOUT_ROUTE
  }, [])

  const onBack = useCallback(() => {
    const target = lastSectionHashRef.current || '#looks'
    window.location.hash = target
  }, [])

  const handleSize = useCallback((id, s) => {
    setSizeChoice((old) => ({ ...old, [id]: s }))
  }, [])

  const navigateToProduct = useCallback((type, product) => {
    const entry = productRef(type, product)
    if (!entry) return
    if (!window.location.hash.startsWith('#/product/')) {
      lastSectionHashRef.current = window.location.hash || '#looks'
    }
    window.location.hash = `#/product/${entry.slug}`
  }, [])

  const navigateToProductSlug = useCallback((slug) => {
    const entry = productsBySlugs([slug])[0]
    if (!entry) return
    if (!window.location.hash.startsWith('#/product/')) {
      lastSectionHashRef.current = window.location.hash || '#looks'
    }
    window.location.hash = `#/product/${entry.slug}`
  }, [])

  // Shared props for the route-driven product pages (kicks stay on the
  // generic ProductPage; jackets render the Outerwear lookbook page and
  // hoodies render the Hoodie streetwear page).
  const productPageProps = {
    entry: activeProduct,
    similar,
    lastViewed,
    bagQtyByKey,
    wishlistKeys,
    onToggleWishlist: toggleWishlist,
    sizeChoice,
    onSize: handleSize,
    onAdd: addToCart,
    onBack: onBack,
    onOpenProduct: navigateToProduct,
  }

  // ── Search result handler ────────────────────────────────────────────────
  const handleSelectSearchResult = useCallback((result) => {
    if (result.type === 'look-item') {
      window.location.hash = '#looks'
      setCategory('all')
      setActive(result.lookIndex)
      setOpen(true)
    } else if (result.type === 'kick') {
      navigateToProduct('kick', result.kick)
    } else if (result.type === 'jacket') {
      navigateToProduct('jacket', result.jacket)
    } else if (result.type === 'hoodie') {
      navigateToProduct('hoodie', result.item)
    } else if (result.type === 'pants') {
      navigateToProduct('pants', result.pant)
    }
  }, [navigateToProduct])

  // ── Category change from FilterBar ────────────────────────────────────────
  const handleCategoryChange = useCallback((id) => {
    // Dedicated category links are normal hash anchors; leave those hashes intact.
    if (typeof id === 'string' && id.startsWith('#/')) return
    setCategory(id)
    const target = sectionForCategory(id)
    if (target) {
      window.location.hash = `#${target === 'kicks' && isKickCategory(id) ? `kicks-${id}` : target}`
    }
  }, [])

  const openProductFromCart = useCallback((item) => {
    const entry = productFromBaseKey(item.baseKey)
    if (!entry) return
    navigateToProductSlug(entry.slug)
  }, [navigateToProductSlug])

  const openProductFromWishlist = useCallback((item) => {
    if (!item?.slug) return
    navigateToProductSlug(item.slug)
  }, [navigateToProductSlug])

  const handleShopThisLook = useCallback(() => {
    if (!hasVisibleLook) return
    const entries = visibleLooks[active]
      .items.map((item, i) => ({ item, i }))
      .filter(({ item }) => matchesPrice(item.price, priceRange))
      .map(({ item, i }) => lookItemToCartEntry(visibleLooks[active], active, item, i))
    if (entries.length === 0) {
      showToast('No pieces in this look match your price filter')
      return
    }
    addToCart(entries)
  }, [active, addToCart, hasVisibleLook, priceRange, showToast, visibleLooks])


  const stepActive = useCallback(
    (delta) => {
      if (visibleLookIndices.length === 0) return
      const pos = visibleLookIndices.indexOf(active)
      const currentPos = pos === -1 ? 0 : pos
      const nextPos = (currentPos + delta + visibleLookIndices.length) % visibleLookIndices.length
      setActive(visibleLookIndices[nextPos])
    },
    [active, visibleLookIndices]
  )

  const go = (i) => setActive((i + COUNT) % COUNT)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (cartOpen || wishlistOpen) return
        setOpen(false)
      }
      if (open || cartOpen || wishlistOpen || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.key === 'ArrowLeft') stepActive(-1)
      if (e.key === 'ArrowRight') stepActive(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, cartOpen, wishlistOpen, stepActive])


  // When on the checkout route, render the dedicated Checkout Page.
  if (route.type === 'checkout') {
    return (
      <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#FFF9E6] text-[#1A1A1A]">
        <Navbar
          bagCount={cart.reduce((sum, item) => sum + item.qty, 0)}
          wishlistCount={wishlist.length}
          bagQtyByKey={bagQtyByKey}
          search={search}
          onSearchChange={setSearch}
          onOpenCart={openCart}
          onOpenWishlist={openWishlist}
          onOpenAccount={openAccount}
          user={user}
          isAuthenticated={isAuthenticated}
          onSelectSearchResult={handleSelectSearchResult}
          onQuickAdd={addToCart}
          onNavLink={handleCategoryChange}
        />
        <CheckoutPage
          items={cart}
          onUpdateQty={updateQty}
          onRemove={removeItem}
          onClear={clearBag}
          onBackToRack={() => {
            window.location.hash = '#kicks'
          }}
          onContinueShopping={() => {
            window.location.hash = '#looks'
          }}
          onOpenProduct={openProductFromCart}
        />
        <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdateQty={updateQty} onRemove={removeItem} onClear={clearBag} onOpenProduct={openProductFromCart} onCheckout={navigateToCheckout} />
        <WishlistDrawer open={wishlistOpen} items={resolvedWishlist} onClose={() => setWishlistOpen(false)} onMoveToCart={moveWishlistToCart} onRemove={removeFromWishlist} onClear={clearWishlist} onOpenProduct={openProductFromWishlist} />
        <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} onSuccess={showToast} />
        <AccountDrawer open={accountOpen} onClose={() => setAccountOpen(false)} wishlistCount={wishlist.length} onOpenWishlist={openWishlist} onNotify={showToast} />
        <AnimatePresence>
          {toast && !cartOpen && (
            <motion.div key={toast.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.22 }} role="status" aria-live="polite" className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[80] flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-3 rounded-full border-2 border-[#B4DFE5]/60 bg-[#1C2444] py-2 pr-2 pl-4 text-[#FBE8A6] shadow-2xl">
              <span className="truncate font-mono text-[11px]">{toast.message}</span>
              {toast.action && (<button type="button" onClick={() => { const action = toast.action; setToast(null); action.onClick() }} className="shrink-0 rounded-full bg-[#F4976C] px-3 py-1 font-wide text-[9px] font-semibold tracking-wider uppercase text-[#1C2444]">{toast.action.label}</button>)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  // When on a product page, render ONLY the dedicated product page.
  if (route.type === 'product' && activeProduct) {
    return (
      <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#1C2444] text-[#FBE8A6]">
        <Navbar
          bagCount={cart.reduce((sum, item) => sum + item.qty, 0)}
          wishlistCount={wishlist.length}
          bagQtyByKey={bagQtyByKey}
          search={search}
          onSearchChange={setSearch}
          onOpenCart={openCart}
          onOpenWishlist={openWishlist}
          onOpenAccount={openAccount}
          user={user}
          isAuthenticated={isAuthenticated}
          onSelectSearchResult={handleSelectSearchResult}
          onQuickAdd={addToCart}
          onNavLink={handleCategoryChange}
        />
        {activeProduct.type === 'jacket' ? (
          <OuterwearProductPage {...productPageProps} />
        ) : activeProduct.type === 'hoodie' ? (
          <HoodieProductPage {...productPageProps} />
        ) : (
          <ProductPage {...productPageProps} />
        )}
        <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdateQty={updateQty} onRemove={removeItem} onClear={clearBag} onOpenProduct={openProductFromCart} onCheckout={navigateToCheckout} />
        <WishlistDrawer open={wishlistOpen} items={resolvedWishlist} onClose={() => setWishlistOpen(false)} onMoveToCart={moveWishlistToCart} onRemove={removeFromWishlist} onClear={clearWishlist} onOpenProduct={openProductFromWishlist} />
        <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} onSuccess={showToast} />
        <AccountDrawer open={accountOpen} onClose={() => setAccountOpen(false)} wishlistCount={wishlist.length} onOpenWishlist={openWishlist} onNotify={showToast} />
        <AnimatePresence>
          {toast && !cartOpen && (
            <motion.div key={toast.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.22 }} role="status" aria-live="polite" className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[80] flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-3 rounded-full border-2 border-[#B4DFE5]/60 bg-[#1C2444] py-2 pr-2 pl-4 text-[#FBE8A6] shadow-2xl">
              <span className="truncate font-mono text-[11px]">{toast.message}</span>
              {toast.action && (<button type="button" onClick={() => { const action = toast.action; setToast(null); action.onClick() }} className="shrink-0 rounded-full bg-[#F4976C] px-3 py-1 font-wide text-[9px] font-semibold tracking-wider uppercase text-[#1C2444]">{toast.action.label}</button>)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  // When on a category page, render the dedicated category view.
  if (route.type === 'category' && route.category) {
    const { category } = route
    const categoryProps = {
      bagQtyByKey,
      wishlistKeys,
      onToggleWishlist: toggleWishlist,
      onAdd: addToCart,
      search,
      size,
      priceRange,
      onClearFilters: clearFilters,
    }
    const categoryPage = category === 'kicks' ? <KicksPage {...categoryProps} /> : category === 'outerwear' ? <OuterwearPage {...categoryProps} /> : category === 'hoodies' ? <HoodiesPage {...categoryProps} /> : null
    if (categoryPage) {
      return (
        <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#1C2444] text-[#FBE8A6]">
          <Navbar
            bagCount={cart.reduce((sum, item) => sum + item.qty, 0)}
            wishlistCount={wishlist.length}
            bagQtyByKey={bagQtyByKey}
            search={search}
            onSearchChange={setSearch}
            onOpenCart={openCart}
            onOpenWishlist={openWishlist}
            onOpenAccount={openAccount}
            user={user}
            isAuthenticated={isAuthenticated}
            onSelectSearchResult={handleSelectSearchResult}
            onQuickAdd={addToCart}
            onNavLink={handleCategoryChange}
          />
          <FilterBar
            category={category === 'outerwear' ? 'jackets' : category}
            onCategoryChange={handleCategoryChange}
            size={size}
            onSizeChange={setSize}
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            activeFilterCount={activeFilterCount}
            onClearFilters={clearFilters}
          />
          {categoryPage}
          <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdateQty={updateQty} onRemove={removeItem} onClear={clearBag} onOpenProduct={openProductFromCart} onCheckout={navigateToCheckout} />
          <WishlistDrawer open={wishlistOpen} items={resolvedWishlist} onClose={() => setWishlistOpen(false)} onMoveToCart={moveWishlistToCart} onRemove={removeFromWishlist} onClear={clearWishlist} onOpenProduct={openProductFromWishlist} />
          <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} onSuccess={showToast} />
          <AccountDrawer open={accountOpen} onClose={() => setAccountOpen(false)} wishlistCount={wishlist.length} onOpenWishlist={openWishlist} onNotify={showToast} />
          <AnimatePresence>
            {toast && !cartOpen && (
              <motion.div key={toast.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.22 }} role="status" aria-live="polite" className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[80] flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-3 rounded-full border-2 border-[#B4DFE5]/60 bg-[#1C2444] py-2 pr-2 pl-4 text-[#FBE8A6] shadow-2xl">
                <span className="truncate font-mono text-[11px]">{toast.message}</span>
                {toast.action && (<button type="button" onClick={() => { const action = toast.action; setToast(null); action.onClick() }} className="shrink-0 rounded-full bg-[#F4976C] px-3 py-1 font-wide text-[9px] font-semibold tracking-wider uppercase text-[#1C2444]">{toast.action.label}</button>)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )
    }
  }

  const sectionKicks = category === 'all' || category === 'kicks' || isKickCategory(category)
  const sectionJackets = category === 'jackets' || category === 'all'
  const sectionHoodies = category === 'hoodies' || category === 'all'

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#FBE8A6] text-[#303C6C]">
      <section id="looks" className="flex h-dvh min-h-[600px] flex-col overflow-hidden sm:min-h-[560px]">
        <Navbar bagCount={cart.reduce((sum, item) => sum + item.qty, 0)} wishlistCount={wishlist.length} bagQtyByKey={bagQtyByKey} search={search} onSearchChange={setSearch} onOpenCart={openCart} onOpenWishlist={openWishlist} onOpenAccount={openAccount} user={user} isAuthenticated={isAuthenticated} onSelectSearchResult={handleSelectSearchResult} onQuickAdd={addToCart} onNavLink={handleCategoryChange} />
        <main className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#FFF6DA,#D2FDFF)]">
          <Carousel active={active} open={open} onSelect={go} onStep={stepActive} onOpen={() => setOpen(true)} search={search} priceRange={priceRange} onClearFilters={clearFilters} />
          <div inert={open} className={`absolute inset-x-0 bottom-0 z-30 grid gap-2.5 border-t border-[#F4976C]/25 bg-[#FBE8A6]/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-opacity sm:gap-3 sm:px-5 sm:py-4 md:grid-cols-[1fr_auto_1fr] md:items-center md:px-14 ${open ? 'opacity-0' : ''}`}>
            <div className="min-w-0 text-center md:text-left">
              <p className="truncate font-mono text-[9px] tracking-[0.2em] text-[#303C6C] sm:text-[10px] sm:tracking-[0.25em]">{hasVisibleLook ? `WINTER DROP · LOOK ${pad(active + 1)} / ${pad(COUNT)}${search.trim() ? ` · ${visibleLookIndices.length} MATCHING` : ''}` : `SEARCH · 0 LOOKS MATCH "${search.trim().toUpperCase()}"`}</p>
              <h1 className="truncate font-wide text-lg font-light sm:text-xl md:text-3xl">{hasVisibleLook ? (search.trim() ? look.word : 'Six looks, one floor.') : 'No matching looks.'}</h1>
            </div>
            {hasVisibleLook ? (
              <div className="no-scrollbar flex max-w-full items-center justify-center gap-1 overflow-x-auto sm:gap-2">
                <button type="button" aria-label="Previous look" className="flex h-9 w-7 shrink-0 items-center justify-center text-2xl disabled:opacity-30 sm:w-8" disabled={visibleLookIndices.length <= 1} onClick={() => stepActive(-1)}>‹</button>
                {visibleLookIndices.map((origIdx) => { const l = LOOKS[origIdx]; return (<button type="button" key={l.word} aria-label={`Show ${l.word} look`} aria-current={origIdx === active} onClick={() => go(origIdx)} className={`h-10 w-8 shrink-0 overflow-hidden rounded-md border sm:h-12 sm:w-10 ${origIdx === active ? 'border-[#F4976C] bg-[#FFF6DA]' : 'border-transparent opacity-60'}`}><img src={l.model} alt="" className="h-full w-full object-contain" /></button>) })}
                <button type="button" aria-label="Next look" className="flex h-9 w-7 shrink-0 items-center justify-center text-2xl disabled:opacity-30 sm:w-8" disabled={visibleLookIndices.length <= 1} onClick={() => stepActive(1)}>›</button>
              </div>
            ) : (
              <div className="flex items-center justify-center"><button type="button" onClick={() => setSearch('')} className="rounded-full border border-[#303C6C]/30 bg-[#FFF6DA] px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase hover:border-[#F4976C]">Clear search</button></div>
            )}
            {hasVisibleLook ? (
              <button type="button" onClick={handleShopThisLook} className="w-full justify-self-center rounded-full bg-[#F4976C] px-6 py-3 font-wide text-[11px] font-semibold tracking-wider text-[#303C6C] sm:w-auto md:justify-self-end">SHOP THIS LOOK <span className="ml-2 font-mono font-normal text-[#303C6C]/80">{look.items.length} {look.items.length > 1 ? 'pieces' : 'piece'}</span></button>
            ) : (<span className="hidden md:block" />)}
          </div>
          <ShopView look={look} index={active} open={open} bagQtyByKey={bagQtyByKey} onAdd={addToCart} onOpenCart={openCart} onClose={() => setOpen(false)} priceRange={priceRange} />
        </main>
      </section>

      <FilterBar category={category} onCategoryChange={handleCategoryChange} size={size} onSizeChange={setSize} priceRange={priceRange} onPriceRangeChange={setPriceRange} activeFilterCount={activeFilterCount} onClearFilters={clearFilters} />
      {sectionKicks && (<KickRack category={category} bagQtyByKey={bagQtyByKey} wishlistKeys={wishlistKeys} onToggleWishlist={toggleWishlist} onAdd={addToCart} search={search} size={size} priceRange={priceRange} onClearFilters={clearFilters} onOpenProduct={navigateToProduct} />)}
      {sectionJackets && (<JacketCarousel bagQtyByKey={bagQtyByKey} wishlistKeys={wishlistKeys} onToggleWishlist={toggleWishlist} onAdd={addToCart} search={search} size={size} priceRange={priceRange} onClearFilters={clearFilters} onOpenProduct={navigateToProduct} />)}
      {sectionHoodies && (<Hoodies bagQtyByKey={bagQtyByKey} wishlistKeys={wishlistKeys} onToggleWishlist={toggleWishlist} onAdd={addToCart} search={search} size={size} priceRange={priceRange} onClearFilters={clearFilters} onOpenProduct={navigateToProduct} />)}

      <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdateQty={updateQty} onRemove={removeItem} onClear={clearBag} onOpenProduct={openProductFromCart} onCheckout={navigateToCheckout} />
      <WishlistDrawer open={wishlistOpen} items={resolvedWishlist} onClose={() => setWishlistOpen(false)} onMoveToCart={moveWishlistToCart} onRemove={removeFromWishlist} onClear={clearWishlist} onOpenProduct={openProductFromWishlist} />
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} onSuccess={showToast} />
      <AccountDrawer open={accountOpen} onClose={() => setAccountOpen(false)} wishlistCount={wishlist.length} onOpenWishlist={openWishlist} onNotify={showToast} />

      <AnimatePresence>
        {toast && !cartOpen && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.22 }} role="status" aria-live="polite" className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[80] flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-3 rounded-full border-2 border-[#B4DFE5]/60 bg-[#1C2444] py-2 pr-2 pl-4 text-[#FBE8A6] shadow-2xl">
            <span className="truncate font-mono text-[11px]">{toast.message}</span>
            {toast.action && (<button type="button" onClick={() => { const action = toast.action; setToast(null); action.onClick() }} className="shrink-0 rounded-full bg-[#F4976C] px-3 py-1 font-wide text-[9px] font-semibold tracking-wider uppercase text-[#1C2444]">{toast.action.label}</button>)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
