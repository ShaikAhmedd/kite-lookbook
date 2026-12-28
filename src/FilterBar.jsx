import { useEffect, useRef, useState } from 'react'
import { KICK_CATEGORIES } from './kicks.js'
import {
  APPAREL_SIZES,
  CATEGORIES,
  FOOTWEAR_SIZES,
  PRICE_RANGES,
  isKickCategory,
} from './filters.js'

export default function FilterBar({
  category,
  onCategoryChange,
  size,
  onSizeChange,
  priceRange,
  onPriceRangeChange,
  activeFilterCount,
  onClearFilters,
}) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (root.current && !root.current.contains(e.target)) setOpen(false)
    }
    const onKeyDown = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const isKicksView = category === 'kicks' || isKickCategory(category)
  const showApparel = category === 'all' || category === 'jackets' || category === 'hoodies'
  const showFootwear = category === 'all' || isKicksView
  const sizeDisabled = category === 'looks'

  return (
    <div
      ref={root}
      className="sticky top-0 z-40 border-b-2 border-[#1C2444] bg-[#FBE8A6]/95 text-[#303C6C] shadow-sm backdrop-blur"
    >
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2 px-3 py-2 sm:px-5 md:px-10">
        <div
          role="group"
          aria-label="Categories"
          className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto"
        >
          {CATEGORIES.map((c) => {
            const selected = category === c.id
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onCategoryChange(c.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 font-wide text-[10px] font-semibold tracking-wider uppercase transition-colors sm:px-3.5 ${
                  selected
                    ? 'bg-[#303C6C] text-[#FBE8A6]'
                    : 'border border-[#303C6C]/20 bg-[#FFF6DA] hover:border-[#F4976C]'
                }`}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="font-mono text-[9px] tracking-[0.14em] uppercase underline decoration-[#F4976C] underline-offset-2 transition-colors hover:text-[#F4976C] sm:text-[10px]"
            >
              Clear ({activeFilterCount})
            </button>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="filter-panel"
            onClick={() => setOpen((v) => !v)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-wide text-[10px] font-semibold tracking-wider uppercase transition-colors sm:px-4 ${
              open || activeFilterCount > 0
                ? 'bg-[#303C6C] text-[#FBE8A6]'
                : 'bg-[#F4976C] text-[#303C6C] hover:bg-[#FBE8A6] hover:ring-1 hover:ring-[#F4976C]'
            }`}
          >
            <span aria-hidden className="font-mono text-xs leading-none">⚙</span>
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B4DFE5] px-1 font-mono text-[9px] text-[#1C2444]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {isKicksView && (
        <div className="border-t border-[#303C6C]/15 bg-[#FFF6DA]">
          <div
            role="group"
            aria-label="Kick categories"
            className="no-scrollbar mx-auto flex max-w-[1320px] items-center gap-1.5 overflow-x-auto px-3 py-1.5 sm:px-5 md:px-10"
          >
            <button
              type="button"
              aria-pressed={category === 'kicks'}
              onClick={() => onCategoryChange('kicks')}
              className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] uppercase transition-colors ${
                category === 'kicks'
                  ? 'bg-[#303C6C] text-[#FBE8A6]'
                  : 'border border-[#303C6C]/20 hover:border-[#F4976C]'
              }`}
            >
              All kicks
            </button>
            {KICK_CATEGORIES.map((c) => {
              const selected = category === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onCategoryChange(c.id)}
                  className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] uppercase transition-colors ${
                    selected
                      ? 'bg-[#F4976C] font-bold text-[#303C6C]'
                      : 'border border-[#303C6C]/20 hover:border-[#F4976C]'
                  }`}
                >
                  {c.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {open && (
        <div id="filter-panel" className="border-t border-[#303C6C]/15 bg-[#1C2444] text-[#FBE8A6]">
          <div className="mx-auto grid max-w-[1320px] gap-4 px-4 py-4 sm:grid-cols-2 md:px-10 lg:grid-cols-3">
            <fieldset className="min-w-0">
              <legend className="mb-2 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5] uppercase">
                Kick category
              </legend>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={category === 'kicks'}
                  onClick={() => {
                    onCategoryChange('kicks')
                    setOpen(false)
                  }}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                    category === 'kicks'
                      ? 'border-[#B4DFE5] bg-[#B4DFE5] font-bold text-[#1C2444]'
                      : 'border-[#FBE8A6]/25 hover:border-[#B4DFE5]'
                  }`}
                >
                  All kicks
                </button>
                {KICK_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={category === c.id}
                    onClick={() => {
                      onCategoryChange(c.id)
                      setOpen(false)
                    }}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                      category === c.id
                        ? 'border-[#B4DFE5] bg-[#F4976C] font-bold text-[#1C2444]'
                        : 'border-[#FBE8A6]/25 hover:border-[#B4DFE5]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset disabled={sizeDisabled} className="min-w-0">
              <legend className="mb-2 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5] uppercase">
                Size
              </legend>
              {sizeDisabled ? (
                <p className="text-xs text-[#B4DFE5]">
                  Look pieces are sized in-store. Choose another category to filter by size.
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={size === 'all'}
                    onClick={() => onSizeChange('all')}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                      size === 'all'
                        ? 'border-[#B4DFE5] bg-[#B4DFE5] font-bold text-[#1C2444]'
                        : 'border-[#FBE8A6]/25 hover:border-[#B4DFE5]'
                    }`}
                  >
                    All
                  </button>
                  {showApparel &&
                    APPAREL_SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={size === s}
                        onClick={() => onSizeChange(s)}
                        className={`h-7 min-w-7 rounded-full border px-2 font-mono text-[10px] transition-colors ${
                          size === s
                            ? 'border-[#B4DFE5] bg-[#F4976C] font-bold text-[#1C2444]'
                            : 'border-[#FBE8A6]/25 hover:border-[#B4DFE5]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  {showApparel && showFootwear && <span aria-hidden className="mx-1 h-4 w-px bg-[#FBE8A6]/20" />}
                  {showFootwear &&
                    FOOTWEAR_SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={size === `UK ${s}`}
                        onClick={() => onSizeChange(`UK ${s}`)}
                        className={`h-7 min-w-7 rounded-full border px-2 font-mono text-[10px] transition-colors ${
                          size === `UK ${s}`
                            ? 'border-[#B4DFE5] bg-[#F4976C] font-bold text-[#1C2444]'
                            : 'border-[#FBE8A6]/25 hover:border-[#B4DFE5]'
                        }`}
                      >
                        UK {s}
                      </button>
                    ))}
                </div>
              )}
            </fieldset>

            <fieldset className="min-w-0">
              <legend className="mb-2 font-mono text-[10px] tracking-[0.22em] text-[#B4DFE5] uppercase">
                Price
              </legend>
              <div className="flex flex-wrap items-center gap-1.5">
                {PRICE_RANGES.map((r) => {
                  const selected = priceRange === r.id
                  return (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onPriceRangeChange(r.id)}
                      className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                        selected
                          ? 'border-[#B4DFE5] bg-[#F4976C] font-bold text-[#1C2444]'
                          : 'border-[#FBE8A6]/25 hover:border-[#B4DFE5]'
                      }`}
                    >
                      {r.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>
        </div>
      )}
    </div>
  )
}
