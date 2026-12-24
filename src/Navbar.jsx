const LINKS = ['New In', 'Sneakers', 'Streetwear', 'Kids', 'Sale']

export default function Navbar({ bagCount }) {
  return (
    <header className="relative z-40">
      <p className="truncate bg-[#A64AC9] px-3 py-1.5 text-center font-mono text-[10px] tracking-[0.25em] text-[#F5E6CC]">
        PAN INDIA DELIVERY · INTERNATIONAL SHIPPING · WHOLESALE ON WHATSAPP
      </p>
      <nav className="flex items-center justify-between border-b border-[#A64AC9]/20 px-5 py-3 text-[#150D1D] md:grid md:grid-cols-[1fr_auto_1fr] md:px-14">
        <ul className="hidden gap-4 text-sm font-medium lg:flex">
          {LINKS.map((l) => (
            <li key={l}><a href="#" className={l === 'Sale' ? 'text-[#A64AC9] font-semibold' : ''}>{l}</a></li>
          ))}
        </ul>
        <span className="hidden md:block lg:hidden" />
        <a href="#" className="text-center leading-none">
          <span className="font-wide text-2xl font-semibold">kite</span>
          <span className="block font-mono text-[8px] tracking-[0.3em] text-[#A64AC9]">STUDIO STORE</span>
        </a>
        <div className="flex items-center justify-end gap-4 text-lg">
          <input type="search" aria-label="Search" placeholder="I'm looking for..." className="hidden w-44 rounded-full bg-[#FCF7EC] px-4 py-1.5 text-sm text-[#150D1D] xl:block" />
          <button aria-label="Account">♙</button>
          <button aria-label="Wishlist">♡</button>
          <button aria-label={`Bag, ${bagCount} items`} className="relative">
            👜
            {bagCount > 0 && (
              <span className="absolute -top-1 -right-2 rounded-full bg-[#A64AC9] px-1.5 text-[10px] text-[#F5E6CC]">{bagCount}</span>
            )}
          </button>
        </div>
      </nav>
    </header>
  )
}
