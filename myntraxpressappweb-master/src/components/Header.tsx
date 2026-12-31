import React, { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, UserRound, Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Category } from '../types';

interface HeaderProps { categories: Category[]; }

export default function Header({ categories }: HeaderProps) {
  const { state, cartItemCount } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const women = categories.find(category => category.slug === 'women');
  const kids = categories.find(category => category.slug === 'kids');
  const home = categories.find(category => category.slug === 'home-lifestyle');
  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    navigate('/search?q=' + encodeURIComponent(query.trim()));
    setMobileOpen(false);
  };
  const navMenu = (label: string, category?: Category) => (
    <div className="relative" onMouseEnter={() => setOpenMenu(label)} onMouseLeave={() => setOpenMenu(null)}>
      <button type="button" onClick={() => setOpenMenu(openMenu === label ? null : label)} aria-expanded={openMenu === label} className="flex items-center gap-1 px-2 py-3 text-[11px] font-bold tracking-[.12em] text-[#282c3f] hover:text-[#ff3f6c]">{label}<ChevronDown size={13}/></button>
      {openMenu === label && category && <div className="absolute left-0 top-full z-50 grid min-w-[330px] grid-cols-2 gap-x-7 gap-y-1 border border-[#eaeaea] bg-white p-5 shadow-lg"><div className="col-span-2 mb-1 text-[10px] font-bold tracking-[.16em] text-[#ff3f6c]">SHOP {category.name.toUpperCase()}</div>{category.subcategories.map(sub => <Link key={sub.id} to={'/category/' + category.slug + '?subcategory=' + sub.slug} onClick={() => setOpenMenu(null)} className="py-2 text-sm text-[#535766] hover:text-[#ff3f6c]">{sub.name}<ArrowUpRight size={13} className="ml-1 inline"/></Link>)}</div>}
    </div>
  );
  const links = <><Link onClick={() => setMobileOpen(false)} className="nav-direct" to="/new-arrivals">NEW ARRIVALS</Link><Link onClick={() => setMobileOpen(false)} className="nav-direct" to="/products">COLLECTIONS</Link><Link onClick={() => setMobileOpen(false)} className="nav-direct nav-sale" to="/deals">SALE</Link></>;

  return <>
    <div className="brand-strip"><span>Kovilpatti, Tamil Nadu</span><span>Thoughtful styles for celebrations and everyday moments</span><span>Complimentary delivery above Rs 2,999</span></div>
    <header className="site-header sticky top-0 z-40 border-b border-[#eaeaea] bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-3 lg:px-8">
        <button type="button" className="rounded p-2 text-[#282c3f] lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}>{mobileOpen ? <X size={21}/> : <Menu size={21}/>}</button>
        <Link to="/" className="brand-lockup flex shrink-0 items-center gap-2" aria-label="Sri Nila Silks home"><img className="h-10 w-10 object-contain" src="/assets/image-109.png" alt=""/><span className="leading-none"><b className="block font-serif text-[17px] tracking-[.1em] text-[#282c3f]">SRI NILA</b><small className="mt-1 block text-[8px] font-semibold tracking-[.22em] text-[#8f6e55]">SILKS - KOVILPATTI</small></span></Link>
        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="Main navigation">{navMenu('WOMEN', women)}{navMenu('KIDS', kids)}{links}{navMenu('HOME & LIFESTYLE', home)}</nav>
        <form onSubmit={submitSearch} className="header-search hidden min-w-[190px] max-w-[280px] flex-1 items-center border border-[#eaeaea] bg-[#f5f5f6] px-3 sm:flex"><Search size={17} className="shrink-0 text-[#535766]"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search products and collections" aria-label="Search products and collections" className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-xs outline-none"/><button className="text-xs font-semibold text-[#ff3f6c]">Search</button></form>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4"><Link to="/profile" className="header-action" aria-label="Profile"><UserRound size={18}/><span>Profile</span></Link><Link to="/wishlist" className="header-action relative" aria-label={'Wishlist, ' + state.wishlist.length + ' items'}><Heart size={18}/><span>Wishlist</span>{state.wishlist.length>0&&<b className="action-count">{state.wishlist.length}</b>}</Link><Link to="/cart" className="header-action relative" aria-label={'Shopping bag, ' + cartItemCount + ' items'}><ShoppingBag size={18}/><span>Bag</span>{cartItemCount>0&&<b className="action-count">{cartItemCount}</b>}</Link></div>
      </div>
      <form onSubmit={submitSearch} className="mx-4 mb-3 flex items-center border border-[#eaeaea] bg-[#f5f5f6] px-3 sm:hidden"><Search size={16} className="text-[#535766]"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search Sri Nila Silks" aria-label="Search products and collections" className="min-w-0 flex-1 bg-transparent px-2 py-2 text-xs outline-none"/><button className="text-xs font-semibold text-[#ff3f6c]">Search</button></form>
      {mobileOpen && <nav className="mobile-navigation border-t border-[#eaeaea] bg-white px-4 py-3 lg:hidden" aria-label="Mobile navigation"><div className="flex flex-wrap items-center gap-x-3 gap-y-1">{navMenu('WOMEN', women)}{navMenu('KIDS', kids)}{links}{navMenu('HOME & LIFESTYLE', home)}</div></nav>}
    </header>
  </>;
}
