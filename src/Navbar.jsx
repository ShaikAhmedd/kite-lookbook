const LINKS = ['New In', 'Sneakers', 'Streetwear', 'Kids', 'Sale']

export default function Navbar({ bagCount, search, onSearchChange, onAddToCart }) {
  return (
    <header className="relative z-40">
      <p className="truncate bg-[#F4976C] px-3 py-1.5 text-center font-mono text-[10px] tracking-[0.25em] text-[#303C6C]">
        PAN INDIA DELIVERY · INTERNATIONAL SHIPPING · WHOLESALE ON WHATSAPP
      </p>
      <nav className="flex items-center justify-between border-b border-[#F4976C]/20 px-5 py-3 text-[#303C6C] md:grid md:grid-cols-[1fr_auto_1fr] md:px-14">
        <ul className="hidden gap-4 text-sm font-medium lg:flex">
          {LINKS.map((l) => (
            <li key={l}><a href="#" className={l === 'Sale' ? 'rounded-full bg-[#F4976C] px-2.5 py-0.5 font-semibold text-[#303C6C]' : ''}>{l}</a></li>
          ))}
        </ul>
        <span className="hidden md:block lg:hidden" />
        <a href="#" className="text-center leading-none">
          <span className="font-wide text-2xl font-semibold">kite</span>
          <span className="block font-mono text-[8px] tracking-[0.3em] text-[#303C6C]">STUDIO STORE</span>
        </a>
        <div className="flex items-center justify-end gap-4 text-lg">
          <input type="search" aria-label="Search" placeholder="I'm looking for..." value={search} onChange={(e) => onSearchChange(e.target.value)} className="hidden w-44 rounded-full bg-[#FFF6DA] px-4 py-1.5 text-sm text-[#303C6C] xl:block" />
          <button aria-label="Account">♙</button>
          <button aria-label="Wishlist">♡</button>
          <button aria-label={`Bag, ${bagCount} items`} className="relative" onClick={onAddToCart}>
            🛒
            {bagCount > 0 && (
              <span className="absolute -top-1 -right-2 rounded-full bg-[#F4976C] px-1.5 text-[10px] text-[#303C6C]">{bagCount}</span>
            )}
          </button>
        </div>
      </nav>
    </header>
  )
}
