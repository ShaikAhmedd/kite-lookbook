// Small circular "+ Add" control for product cards (Kicks and Outerwear).
// Kept separate from the card's detail button to avoid nested <button> elements.
export default function QuickAddButton({ onClick, label, inBag = false, className = '' }) {
  return (
    <button
      type="button"
      aria-label={inBag ? `Add another ${label} to bag` : `Quick add ${label} to bag`}
      title="Quick add to bag"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#303C6C]/30 bg-[#FBE8A6] font-mono text-base leading-none font-bold text-[#303C6C] shadow-sm transition-colors hover:border-[#F4976C] hover:bg-[#F4976C] ${className}`}
    >
      <span aria-hidden>+</span>
    </button>
  )
}
