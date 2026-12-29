import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './Navbar.jsx'
import FilterBar from './FilterBar.jsx'
import Carousel from './Carousel.jsx'
import ShopView from './ShopView.jsx'
import KickRack from './KickRack.jsx'
import JacketCarousel from './JacketCarousel.jsx'
import Hoodies from './Hoodies.jsx'
import CartDrawer from './CartDrawer.jsx'
import WishlistDrawer from './WishlistDrawer.jsx'
import ProductPage from './ProductPage.jsx'
import { LOOKS } from './looks.js'
import { lookItemToCartEntry } from './catalog.js'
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
  productsBySlugs,
  productRef,
  similarProducts,
} from './products.js'
import {
  hashForCategory,
  parseRoute,
  sectionHashForType,
} from './routes.js'

const COUNT = LOOKS.length
const pad = (n) => String(n).padStart(2, '0')

// ── Helpers ────────────────────────────────────────────────────────────────

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

// ── Core state ─────────────────────────────────────────────────────────────

export default function App() {
  // URL-driven route – this is the single source of truth for what the UI shows.
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))

  // Legacy section/category state only matters when not on a product page.
  const [category, setCategory] = useState(() =>
    parseRoute(window.location.hash).category
  )
  const [size, setSize] = useState('all')
  const [priceRange, setPriceRange] = useState('all')
  const [sizeChoice, setSizeChoice] = useState({})
  const [cart, setCart] = useState(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlist, setWishlist] = useState(loadWishlist)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [recent, setRecent] = useState(loadRecent())
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const firstRender = useRef(true)

  const activeProduct = route.type === 'product' ? route.entry : null
  const similar = useMemo(() => similarProducts(activeProduct, 4), [activeProduct])
  const lastViewed = useMemo(
    () => productsBySlugs(recent).filter((item) => item.slug !== activeProduct?.slug),
    [recent, activeProduct]
  )

  // ── Persistence ──────────────────────────────────────────────────────────

  // Persist cart whenever it changes.
  useEffect(() => saveCart(cart), [cart])
  // Persist wishlist whenever it changes.
  useEffect(() => saveWishlist(wishlist), [wishlist])
  // Persist recently viewed whenever it changes.
  useEffect(() => saveRecent(recent), [recent])
  // Keep document title in sync.
  useEffect(() => {
    document.title = activeProduct
      ? `${activeProduct.name} · Kite Studio`
      : 'Kite Studio — Winter Drop'
  }, [activeProduct])

  // ── Hash change listener ─────────────────────────────────────────────────

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const onHashChange = () => {
      const next = parseRoute(window.location.hash)
      // If we're leaving the product route, remember where we came from
      // so the "Back to rack" button can restore the correct section.
      if (route.type === 'product' && next.type !== 'product') {
        // no-op – we just render the section the hash points to
      }
      setRoute(next)
      if (next.type !== 'product') {
        setCategory(next.category)
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [route])

  // ── Smooth scroll on route change (non-product) ───────────────────────────

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (route.type === 'product') {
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

  // ── Helper callbacks ─────────────────────────────────────────────────────

  const openCart = useCallback(() => {
    setWishlistOpen(false)
    setCartOpen(true)
  }, [])

  const showToast = useCallback((message, action = null) => {
    clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, action })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }, [])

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

  // ── Wishlist keys ────────────────────────────────────────────────────────

  const wishlistKeys = useMemo(
    () => new Set(wishlist.map((entry) => wishlistKey(entry.type, entry.id))),
    [wishlist]
  )
  const resolvedWishlist = useMemo(() => resolveWishlist(wishlist), [wishlist])

  // ── Open/close drawer callbacks ──────────────────────────────────────────

  const openWishlist = useCallback(() => {
    setCartOpen(false)
    setWishlistOpen(true)
  }, [])

  // ── "Back to rack" from the product page ─────────────────────────────────

  const onBack = useCallback(() => {
    // Navigate back to the last non-product hash, or fall back to #looks
    const prevHash = localStorage.getItem('kite-lookbook-prev-hash') ?? '#looks'
    setRoute(parseRoute(prevHash))
    // Remember this hash for the next back navigation
    localStorage.setItem(
      'kite-lookbook-prev-hash',
      window.location.hash || '#looks'
    )
  }, [])

  // ── Search result handler ────────────────────────────────────────────────

  const handleSelectSearchResult = useCallback((result) => {
    if (result.type === 'look-item') {
      setCategory('looks')
      setActive(result.lookIndex)
      setOpen(true)
      scrollToTop()
    } else if (result.type === 'kick') {
      // Navigate to the dedicated product page
      const product = productRef('kick', result.kick)
      if (product) {
        localStorage.setItem(
          'kite-lookbook-prev-hash',
          window.location.hash || '#looks'
        )
        setRoute({
          type: 'product',
          slug: product.slug,
          entry: product,
        })
        scrollToTop()
      }
    } else if (result.type === 'jacket') {
      const product = productRef('jacket', result.jacket)
      if (product) {
        localStorage.setItem(
          'kite-lookbook-prev-hash',
          window.location.hash || '#looks'
        )
        setRoute({
          type: 'product',
          slug: product.slug,
          entry: product,
        })
        scrollToTop()
      }
    } else if (result.type === 'hoodie') {
      const product = productRef('hoodie', result.item)
      if (product) {
        localStorage.setItem(
          'kite-lookbook-prev-hash',
          window.location.hash || '#looks'
        )
        setRoute({
          type: 'product',
          slug: product.slug,
          entry: product,
        })
        scrollToTop()
      }
    }
  }, [scrollToTop])

  // ── Category change from FilterBar ────────────────────────────────────────

  const handleCategoryChange = useCallback((id) => {
    setCategory(id)
    const target = sectionForCategory(id)
    if (target) scrollToTop()
  }, [scrollToTop])

  // ── Product page entry point from various places ──────────────────────────

  const openProductFromSlug = useCallback((slug) => {
    const product = productsBySlugs([slug])[0]
    if (!product) return
    localStorage.setItem(
      'kite-lookbook-prev-hash',
      window.location.hash || '#looks'
    )
    setRoute({
      type: 'product',
      slug: product.slug,
      entry: product,
    })
    scrollToTop()
  }, [scrollToTop])

  const openProductFromWishlist = useCallback(
    (item) => {
      const product = productsBySlugs([item.slug])[0]
      if (!product) return
      localStorage.setItem(
        'kite-lookbook-prev-hash',
        window.location.hash || '#looks'
      )
      setRoute({
        type: 'product',
        slug: product.slug,
        entry: product,
      })
      scrollToTop()
    },
    [scrollToTop]
  )

  const openProductFromCart = useCallback(
    (item) => {
      const product = productFromBaseKey(item.baseKey)
      if (!product) return
      localStorage.setItem(
        'kite-lookbook-prev-hash',
        window.location.hash || '#looks'
      )
      setRoute({
        type: 'product',
        slug: product.slug,
        entry: product,
      })
      scrollToTop()
    },
    [scrollToTop]
  )

  // ── Render ───────────────────────────────────────────────────────────────

  // When on a product page, only render the ProductPage and hide all storefront
  // sections. When on a section route, render the normal storefront.
  if (route.type === 'product') {
    return (
      <ProductPage
        entry={activeProduct}
        similar={similar}
        lastViewed={lastViewed}
        bagQtyByKey={bagQtyByKey}
        wishlistKeys={wishlistKeys}
        onToggleWishlist={toggleWishlist}
        sizeChoice={sizeChoice}
        onSize={(id, size) => setSizeChoice((old) => ({ ...old, [id]: size }))}
        onAdd={addToCart}
        onBack={onBack}
        onOpenProduct={openProductFromSlug}
      />
    )
  }

  // ── Storefront ───────────────────────────────────────────────────────────

  const visibleLooks = useMemo(() => filterLooks(LOOKS, { search, priceRange }), [
    search,
    priceRange,
  ])
  const visibleLookIndices = useMemo(
    () => visibleLooks.map((l) => LOOKS.indexOf(l)),
    [visibleLooks]
  )

  // Keep the active hero look in sync with the current search filter.
  useEffect(() => {
    if (visibleLookIndices.length === 0) return
    if (!visibleLookIndices.includes(active)) {
      setActive(visibleLookIndices[0])
    }
  }, [visibleLookIndices, active])

  const hasVisibleLook = visibleLookIndices.length > 0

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
      if (open || cartOpen || wishlistOpen || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')
        return
      if (e.key === 'ArrowLeft') stepActive(-1)
      if (e.key === 'ArrowRight') stepActive(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, cartOpen, wishlistOpen, stepActive])

  // ── Navbar ───────────────────────────────────────────────────────────────

  const navbarProps = {
    bagCount: cart.reduce((sum, item) => sum + item.qty, 0),
    wishlistCount: wishlist.length,
    bagQtyByKey,
    search,
    onSearchChange: setSearch,
    onOpenCart: openCart,
    onOpenWishlist: openWishlist,
    onSelectSearchResult: handleSelectSearchResult,
    onQuickAdd: addToCart,
    onNavLink: handleCategoryChange,
  }

  // ── FilterBar ────────────────────────────────────────────────────────────

  const filterBarProps = {
    category,
    onCategoryChange: handleCategoryChange,
    size,
    onSizeChange: setSize,
    priceRange,
    onPriceRangeChange: setPriceRange,
    activeFilterCount,
    onClearFilters: clearFilters,
  }

  // ── Storefront sections ─────────────────────────────────────────────────

  const sectionKicks = category === 'kicks' || isKickCategory(category)
  const sectionJackets = category === 'jackets' || category === 'all'
  const sectionHoodies = category === 'hoodies' || category === 'all'

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#FBE8A6] text-[#303C6C]">
      {/* ── Product page already rendered above; skip storefront ───────────── */}
      {/* ── otherwise render the normal storefront ────────────────────────── */}
      {!route.type === 'product' && (
        <section id="looks" className="flex h-dvh min-h-[600px] flex-col overflow-hidden sm:min-h-[560px]">
          <Navbar {...navbarProps} />

          <main className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#FFF6DA,#D2FDFF)]">
            <Carousel
              active={active}
              open={false}
              onSelect={go}
              onStep={stepActive}
              onOpen={() => setOpen(true)}
              search={search}
              priceRange={priceRange}
              onClearFilters={clearFilters}
            />

            <div
              inert={false}
              className={`absolute inset-x-0 bottom-0 z-30 grid gap-2.5 border-t border-[#F4976C]/25 bg-[#FBE8A6]/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-opacity sm:gap-3 sm:px-5 sm:py-4 md:grid-cols-[1fr_auto_1fr] md:items-center md:px-14 ${false ? 'opacity-0' : ''}`}
            >
              <div className="min-w-0 text-center md:text-left">
                <p className="truncate font-mono text-[9px] tracking-[0.2em] text-[#303C6C] sm:text-[10px] sm:tracking-[0.25em]">
                  {hasVisibleLook
                    ? `WINTER DROP · LOOK ${pad(active + 1)} / ${pad(COUNT)}${search.trim() ? ` · ${visibleLookIndices.length} MATCHING` : ''}`
                    : `SEARCH · 0 LOOKS MATCH "${search.trim().toUpperCase()}"`}
                </p>
                <h1 className="truncate font-wide text-lg font-light sm:text-xl md:text-3xl">
                  {hasVisibleLook ? (search.trim() ? visibleLooks[active].word : 'Six looks, one floor.') : 'No matching looks.'}
                </h1>
              </div>

              {hasVisibleLook ? (
                <div className="no-scrollbar flex max-w-full items-center justify-center gap-1 overflow-x-auto sm:gap-2">
                  <button
                    type="button"
                    aria-label="Previous look"
                    className="flex h-9 w-7 shrink-0 items-center justify-center text-2xl disabled:opacity-30 sm:w-8"
                    disabled={visibleLookIndices.length <= 1}
                    onClick={() => stepActive(-1)}
                  >
                    ‹
                  </button>
                  {visibleLookIndices.map((origIdx) => {
                    const l = LOOKS[origIdx]
                    return (
                      <button
                        type="button"
                        key={l.word}
                        aria-label={`Show ${l.word} look`}
                        aria-current={origIdx === active}
                        onClick={() => go(origIdx)}
                        className={`h-10 w-8 shrink-0 overflow-hidden rounded-md border sm:h-12 sm:w-10 ${origIdx === active ? 'border-[#F4976C] bg-[#FFF6DA]' : 'border-transparent opacity-60'}`}
                      >
                        <img src={l.model} alt="" className="h-full w-full object-contain" />
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    aria-label="Next look"
                    className="flex h-9 w-7 shrink-0 items-center justify-center text-2xl disabled:opacity-30 sm:w-8"
                    disabled={visibleLookIndices.length <= 1}
                    onClick={() => stepActive(1)}
                  >
                    ›
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="rounded-full border border-[#303C6C]/30 bg-[#FFF6DA] px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase hover:border-[#F4976C]"
                  >
                    Clear search
                  </button>
                </div>
              )}

              {hasVisibleLook ? (
                <button
                  type="button"
                  onClick={handleShopThisLook}
                  className="w-full justify-self-center rounded-full bg-[#F4976C] px-6 py-3 font-wide text-[11px] font-semibold tracking-wider text-[#303C6C] sm:w-auto md:justify-self-end"
                >
                  SHOP THIS LOOK{' '}
                  <span className="ml-2 font-mono font-normal text-[#303C6C]/80">
                    {visibleLooks[active].items.length} {visibleLooks[active].items.length > 1 ? 'pieces' : 'piece'}
                  </span>
                </button>
              ) : (
                <span className="hidden md:block" />
              )}
            </div>

            <ShopView
              look={visibleLooks[active]}
              index={active}
              open={false}
              bagQtyByKey={bagQtyByKey}
              onAdd={addToCart}
              onOpenCart={openCart}
              onClose={() => setOpen(false)}
              priceRange={priceRange}
            />
          </main>
        </section>
      )}

      {!route.type === 'product' && (
        <FilterBar
          category={category}
          onCategoryChange={handleCategoryChange}
          size={size}
          onSizeChange={setSize}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          activeFilterCount={activeFilterCount}
          onClearFilters={clearFilters}
        />
      )}

      {route.type !== 'product' && (
        <>

          {sectionKicks && (
            <KickRack
              category={category}
              bagQtyByKey={bagQtyByKey}
              wishlistKeys={wishlistKeys}
              onToggleWishlist={toggleWishlist}
              onAdd={addToCart}
              search={search}
              size={size}
              priceRange={priceRange}
              onClearFilters={clearFilters}
              requestedKick={activeProduct?.slug?.startsWith('kick-') ? activeProduct : null}
              onClearRequestedKick={() => setRequestedKick?.()}
            />
          )}

          {sectionJackets && (
            <JacketCarousel
              bagQtyByKey={bagQtyByKey}
              wishlistKeys={wishlistKeys}
              onToggleWishlist={toggleWishlist}
              onAdd={addToCart}
              search={search}
              size={size}
              priceRange={priceRange}
              onClearFilters={clearFilters}
              requestedJacket={activeProduct?.slug?.startsWith('jacket-') ? activeProduct : null}
              onClearRequestedJacket={() => setRequestedJacket?.()}
            />
          )}

          {sectionHoodies && (
            <Hoodies
              bagQtyByKey={bagQtyByKey}
              wishlistKeys={wishlistKeys}
              onToggleWishlist={toggleWishlist}
              onAdd={addToCart}
              search={search}
              size={size}
              priceRange={priceRange}
              onClearFilters={clearFilters}
              requestedHoodie={activeProduct?.slug?.startsWith('hoodie-') ? activeProduct : null}
              onClearRequestedHoodie={() => setRequestedHoodie?.()}
            />
          )}

        </>
      )}

      {!route.type === 'product' && (
        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateQty}
          onRemove={removeItem}
          onClear={clearBag}
        />
      )}

      {!route.type === 'product' && (
        <WishlistDrawer
          open={wishlistOpen}
          items={resolvedWishlist}
          onClose={() => setWishlistOpen(false)}
          onMoveToCart={moveWishlistToCart}
          onRemove={removeFromWishlist}
          onClear={clearWishlist}
        />
      )}

      {!route.type === 'product' && (
        <AnimatePresence>
          {toast && !cartOpen && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.22 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[80] flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-3 rounded-full border-2 border-[#B4DFE5]/60 bg-[#1C2444] py-2 pr-2 pl-4 text-[#FBE8A6] shadow-2xl"
            >
              <span className="truncate font-mono text-[11px]">{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    const action = toast.action
                    setToast(null)
                    action.onClick()
                  }}
                  className="shrink-0 rounded-full bg-[#F4976C] px-3 py-1 font-wide text-[9px] font-semibold tracking-wider uppercase text-[#1C2444]"
                >
                  {toast.action.label}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}

    </div>
  )
}
