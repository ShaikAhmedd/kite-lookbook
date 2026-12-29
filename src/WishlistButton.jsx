// Reusable heart toggle shown on product cards, product pages and search results.
// `saved` comes from the wishlist Set in App; `onToggle` is called with no args.
export default function WishlistButton({ saved, onToggle, label, className = '' }) {
  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${label} from wishlist` : `Save ${label} to wishlist`}
      aria-pressed={saved}
      title={saved ? 'Saved to wishlist' : 'Save to wishlist'}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm leading-none shadow-sm transition-colors ${
        saved
          ? 'border-[#F4976C] bg-[#F4976C] text-[#1C2444]'
          : 'border-[#FBE8A6]/40 bg-[#1C2444]/85 text-[#FBE8A6] hover:border-[#F4976C] hover:text-[#F4976C]'
      } ${className}`}
    >
      <span aria-hidden>{saved ? '♥' : '♡'}</span>
    </button>
  )
}
