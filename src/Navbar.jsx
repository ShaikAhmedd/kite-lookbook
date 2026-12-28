import { useEffect, useMemo, useRef, useState } from 'react'
import { formatRupees, lookThumbStyle } from './catalog.js'
import { searchCatalog } from './search.js'

const LINKS = [
  { label: 'Looks', href: '#looks' },
  { label: 'Sneakers', href: '#shoes' },
  { label: 'Outerwear', href: '#jackets' },
  { label: 'Superpowers', href: '#superpowers' },
  { label: 'Sale', href: '#superpowers', accent: true },
]

export default function Navbar({
  bagCount,
  bagQtyByKey,
  search,
  onSearchChange,
  onOpenCart,
  onSelectSearchResult,
  onQuickAdd,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef(null)
  const desktopInputRef = useRef(null)
  const mobileInputRef = useRef(null)

  const trimmed = search.trim()
  const results = useMemo(() => searchCatalog(search), [search])

  useEffect(() => {
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setDropdownOpen(false)
        setMenuOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false)
        setMobileSearchOpen(false)
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileInputRef.current?.focus()
    }
  }, [mobileSearchOpen])

  const handleInputChange = (value) => {
    onSearchChange(value)
    setDropdownOpen(Boolean(value.trim()))
  }

  const handleClear = () => {
    onSearchChange('')
    setDropdownOpen(false)
    if (mobileSearchOpen) mobileInputRef.current?.focus()
    else desktopInputRef.current?.focus()
  }

  const handlePick = (result) => {
    setDropdownOpen(false)
    setMobileSearchOpen(false)
    setMenuOpen(false)
    onSelectSearchResult(result)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault()
      handlePick(results[0])
    } else if (e.key === 'Escape') {
      if (search) {
        onSearchChange('')
      }
      setDropdownOpen(false)
      setMobileSearchOpen(false)
      e.currentTarget.blur()
    }
  }

  const showDropdown = dropdownOpen && trimmed.length > 0

  return (
    <header ref={containerRef} className="relative z-40 shrink-0">
      <p className="truncate bg-[#F4976C] px-3 py-1.5 text-center font-mono text-[9px] tracking-[0.14em] text-[#303C6C] sm:text-[10px] sm:tracking-[0.25em]">
        PAN INDIA DELIVERY · INTERNATIONAL SHIPPING · WHOLESALE ON WHATSAPP
      </p>
      <nav className="relative grid min-h-[84px] grid-cols-[1fr_auto_1fr] items-center border-b border-[#F4976C]/20 bg-[#FBE8A6]/95 px-3 py-2.5 text-[#303C6C] backdrop-blur sm:min-h-[96px] sm:px-5 sm:py-3 md:px-14">
        {/* Left: mobile menu button / desktop nav links */}
        <div className="flex items-center">
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen((v) => !v)
              setMobileSearchOpen(false)
              setDropdownOpen(false)
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-[#303C6C]/10 lg:hidden"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
          <ul className="hidden gap-4 text-sm font-medium lg:flex">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className={
                    l.accent
                      ? 'rounded-full bg-[#F4976C] px-2.5 py-0.5 font-semibold text-[#303C6C]'
                      : 'transition-colors hover:text-[#F4976C]'
                  }
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Center: brand logo */}
        <a href="#looks" className="flex items-center justify-center self-center" aria-label="Kite Studio Store home">
          <img
            src={`${import.meta.env.BASE_URL}logo/logo.png`}
            alt="Kite Studio Store"
            className="block h-14 w-auto max-w-[min(260px,48vw)] shrink-0 object-contain sm:h-16 sm:max-w-none"
            draggable="false"
          />
        </a>

        {/* Right: search + actions + bag */}
        <div className="flex items-center justify-end gap-1 text-lg sm:gap-3 md:gap-4">
          {/* Desktop search */}
          <div className="relative hidden md:block">
            <div className="flex items-center rounded-full border border-[#303C6C]/15 bg-[#FFF6DA] px-3 py-1.5 focus-within:border-[#F4976C] focus-within:ring-2 focus-within:ring-[#F4976C]/30">
              <span aria-hidden className="mr-2 text-xs text-[#303C6C]/60">
                ⌕
              </span>
              <input
                ref={desktopInputRef}
                type="search"
                aria-label="Search products"
                placeholder="Search looks, shoes..."
                value={search}
                onFocus={() => trimmed && setDropdownOpen(true)}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-36 bg-transparent text-sm text-[#303C6C] placeholder:text-[#303C6C]/50 focus:outline-none lg:w-48 [&::-webkit-search-cancel-button]:hidden"
              />
              {search && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear search"
                  className="ml-1 flex h-5 w-5 items-center justify-center rounded-full text-xs text-[#303C6C]/60 hover:bg-[#303C6C]/10 hover:text-[#303C6C]"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Mobile search toggle */}
          <button
            type="button"
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            aria-expanded={mobileSearchOpen}
            onClick={() => {
              setMobileSearchOpen((v) => !v)
              setMenuOpen(false)
              if (trimmed) setDropdownOpen(true)
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-[#303C6C]/10 md:hidden"
          >
            ⌕
          </button>

          <button type="button" aria-label="Account" className="hidden h-9 w-9 items-center justify-center rounded-full sm:flex">
            ♙
          </button>
          <button type="button" aria-label="Wishlist" className="hidden h-9 w-9 items-center justify-center rounded-full sm:flex">
            ♡
          </button>
          <button
            type="button"
            aria-label={`Open bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#303C6C]/10"
            onClick={() => {
              setMenuOpen(false)
              setDropdownOpen(false)
              onOpenCart()
            }}
          >
            <span aria-hidden>🛒</span>
            {bagCount > 0 && (
              <span className="absolute top-0.5 right-0 flex min-w-[18px] items-center justify-center rounded-full bg-[#F4976C] px-1 text-[10px] leading-[18px] font-bold text-[#1C2444] shadow-sm">
                {bagCount}
              </span>
            )}
          </button>
        </div>

        {/* Live Search Results Dropdown (desktop) */}
        {showDropdown && (
          <SearchDropdown
            query={trimmed}
            results={results}
            bagQtyByKey={bagQtyByKey}
            onPick={handlePick}
            onQuickAdd={onQuickAdd}
            onClear={handleClear}
            className="hidden md:right-14 md:block md:w-[390px]"
          />
        )}
      </nav>

      {/* Mobile / tablet slide-down navigation menu */}
      {menuOpen && (
        <div className="border-b-2 border-[#1C2444] bg-[#1C2444] px-4 py-3 text-[#FBE8A6] shadow-2xl lg:hidden">
          <ul className="flex flex-col divide-y divide-[#FBE8A6]/10">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between py-3 font-wide text-xs font-semibold tracking-wider uppercase ${
                    l.accent ? 'text-[#F4976C]' : 'text-[#FBE8A6]'
                  }`}
                >
                  <span>{l.label}</span>
                  <span aria-hidden className="font-mono text-[10px] text-[#B4DFE5]">↗</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center gap-3 border-t border-[#FBE8A6]/15 pt-3 sm:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#FBE8A6]/25 py-2 font-mono text-[10px] tracking-[0.18em] uppercase"
            >
              <span aria-hidden>♙</span> Account
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#FBE8A6]/25 py-2 font-mono text-[10px] tracking-[0.18em] uppercase"
            >
              <span aria-hidden>♡</span> Wishlist
            </button>
          </div>
        </div>
      )}

      {/* Mobile expandable search bar + dropdown */}
      {mobileSearchOpen && (
        <div className="relative border-b border-[#F4976C]/30 bg-[#FBE8A6] px-3 py-2.5 md:hidden">
          <div className="flex items-center rounded-full border border-[#303C6C]/20 bg-[#FFF6DA] px-3.5 py-2 focus-within:border-[#F4976C]">
            <span aria-hidden className="mr-2 text-sm text-[#303C6C]/60">
              ⌕
            </span>
            <input
              ref={mobileInputRef}
              type="search"
              aria-label="Search products"
              placeholder="Search looks, shoes, jackets..."
              value={search}
              onFocus={() => trimmed && setDropdownOpen(true)}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent text-base text-[#303C6C] placeholder:text-[#303C6C]/50 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="ml-2 flex h-7 w-7 items-center justify-center rounded-full text-xs text-[#303C6C]/70"
              >
                ✕
              </button>
            )}
          </div>

          {showDropdown && (
            <SearchDropdown
              query={trimmed}
              results={results}
              bagQtyByKey={bagQtyByKey}
              onPick={handlePick}
              onQuickAdd={onQuickAdd}
              onClear={handleClear}
              className="inset-x-3 md:hidden"
            />
          )}
        </div>
      )}
    </header>
  )
}

function SearchDropdown({
  query,
  results,
  bagQtyByKey,
  onPick,
  onQuickAdd,
  onClear,
  className = '',
}) {
  return (
    <div
      role="region"
      aria-label="Search results"
      className={`absolute top-full z-50 mt-2 max-h-[min(60dvh,420px)] overflow-hidden rounded-xl border-2 border-[#B4DFE5]/40 bg-[#1C2444] text-[#FBE8A6] shadow-2xl ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#FBE8A6]/15 px-3.5 py-2.5 font-mono text-[10px] tracking-[0.16em] text-[#B4DFE5]">
        <span className="truncate">
          {results.length} {results.length === 1 ? 'MATCH' : 'MATCHES'} FOR “{query}”
        </span>
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 text-[#F4976C] hover:underline"
        >
          CLEAR
        </button>
      </div>

      {results.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <p className="font-wide text-sm font-semibold uppercase">No matches found</p>
          <p className="mt-1 text-xs text-[#B4DFE5]">
            Try “nike”, “jacket”, “hoodie”, “suit”, or “oxford”.
          </p>
        </div>
      ) : (
        <ul className="max-h-[min(50dvh,360px)] divide-y divide-[#FBE8A6]/10 overflow-y-auto overscroll-contain">
          {results.map((result) => {
            const inBagQty = bagQtyByKey[result.id] ?? 0
            return (
              <li
                key={result.id}
                className="flex items-center gap-2.5 px-3 py-2.5 transition-colors hover:bg-[#303C6C]/60 sm:gap-3"
              >
                <button
                  type="button"
                  onClick={() => onPick(result)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left sm:gap-3"
                >
                  {result.thumb ? (
                    <span
                      className="h-12 w-12 shrink-0 rounded-md border border-[#FBE8A6]/20 bg-[#FFF6DA]"
                      style={lookThumbStyle(result.thumb)}
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[#FBE8A6]/20 bg-[#3B487E] p-1">
                      <img
                        src={result.image}
                        alt={result.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[9px] tracking-[0.16em] text-[#B4DFE5] uppercase">
                      {result.category} · {result.subtitle}
                    </p>
                    <p className="truncate font-wide text-xs font-semibold uppercase">
                      {result.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#D2FDFF]">
                      {formatRupees(result.price)}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onQuickAdd(result.toCartEntry())}
                  aria-label={`Add ${result.name} to bag`}
                  className={`shrink-0 rounded-full px-3 py-2 font-mono text-[10px] font-bold uppercase transition-colors ${
                    inBagQty > 0
                      ? 'border border-[#B4DFE5] bg-[#B4DFE5]/15 text-[#D2FDFF] hover:bg-[#F4976C] hover:text-[#1C2444]'
                      : 'bg-[#F4976C] text-[#1C2444] hover:bg-[#FBE8A6]'
                  }`}
                >
                  {inBagQty > 0 ? `+1 (${inBagQty})` : '+ Add'}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
