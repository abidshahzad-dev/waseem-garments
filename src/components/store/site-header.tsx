'use client';

import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/format';
import { photo as settingsPhoto } from '@/lib/settings';
import { BRAND_PHOTOS } from '@/lib/stock-photos';
import { isOpenDepartment } from '@/lib/store-config';
import type { Category, SiteSettings } from '@/lib/types';
import { useStore } from './store-provider';

interface MenuGroup {
  label: string;
  href: string;
  department: string;
  /** Hidden until this department is open (see store-config.ts). */
  opens: string[];
  photo: string;
  /** Site settings field that replaces the photo when one is uploaded. */
  photoKey?: 'menuBoysImage' | 'menuGirlsImage' | 'menuBabyImage';
  /** Category slugs shown in this menu; all categories when empty. */
  categories?: string[];
  edits: { label: string; href: string }[];
}

const ALL_GROUPS: MenuGroup[] = [
  {
    label: 'Boys',
    href: '/collections/boys',
    department: 'boys',
    opens: ['boys'],
    photo: BRAND_PHOTOS.menuBoys,
    photoKey: 'menuBoysImage',
    categories: ['eastern', 'shirts-polos', 't-shirts', 'jeans-trousers', 'co-ords', 'jackets-hoodies', 'sweaters'],
    edits: [
      { label: 'New arrivals', href: '/shop?department=boys&sort=new' },
      { label: 'Eid kurta shalwar & waistcoats', href: '/shop?department=boys&season=festive' },
      { label: 'School & everyday', href: '/shop?department=boys&season=all' },
      { label: 'Summer cotton', href: '/shop?department=boys&season=summer' },
      { label: 'Winter jackets & knits', href: '/shop?department=boys&season=winter' },
      { label: 'Sale', href: '/shop?department=boys&sale=1' },
    ],
  },
  {
    label: 'Girls',
    href: '/collections/girls',
    department: 'girls',
    opens: ['girls'],
    photo: BRAND_PHOTOS.menuGirls,
    photoKey: 'menuGirlsImage',
    categories: ['eastern', 'frocks', 'co-ords', 't-shirts', 'jeans-trousers', 'jackets-hoodies', 'sweaters'],
    edits: [
      { label: 'New arrivals', href: '/shop?department=girls&sort=new' },
      { label: 'Eid & festive suits', href: '/shop?department=girls&season=festive' },
      { label: 'Summer lawn & cotton', href: '/shop?department=girls&season=summer' },
      { label: 'Winter knits & khaddar', href: '/shop?department=girls&season=winter' },
      { label: 'Sale', href: '/shop?department=girls&sale=1' },
    ],
  },
  {
    label: 'Baby',
    href: '/collections/baby',
    department: 'baby',
    opens: ['baby'],
    photo: BRAND_PHOTOS.menuBaby,
    photoKey: 'menuBabyImage',
    categories: ['babywear'],
    edits: [
      { label: 'Newborn essentials', href: '/shop?department=baby&season=summer' },
      { label: 'First Eid outfits', href: '/shop?department=baby&season=festive' },
      { label: 'Winter knits', href: '/shop?department=baby&season=winter' },
      { label: 'Gifts under Rs 2,500', href: '/shop?department=baby&max=2500' },
    ],
  },
  // Ready for later: these appear once 'women' / 'men' are added in store-config.ts.
  {
    label: 'Women',
    href: '/collections/women',
    department: 'women',
    opens: ['women'],
    photo: BRAND_PHOTOS.deptWomen,
    edits: [
      { label: 'New arrivals', href: '/shop?department=women&sort=new' },
      { label: 'Summer lawn & linen', href: '/shop?department=women&season=summer' },
      { label: 'Winter coats & knits', href: '/shop?department=women&season=winter' },
      { label: 'Festive & wedding', href: '/shop?department=women&season=festive' },
      { label: 'Sale', href: '/shop?department=women&sale=1' },
    ],
  },
  {
    label: 'Men',
    href: '/collections/men',
    department: 'men',
    opens: ['men'],
    photo: BRAND_PHOTOS.deptMen,
    edits: [
      { label: 'New arrivals', href: '/shop?department=men&sort=new' },
      { label: 'Linen & summer shirts', href: '/shop?department=men&season=summer' },
      { label: 'Blazers & winter layers', href: '/shop?department=men&season=winter' },
      { label: 'Eid kurta shalwar', href: '/shop?department=men&season=festive' },
      { label: 'Sale', href: '/shop?department=men&sale=1' },
    ],
  },
];

const GROUPS = ALL_GROUPS.filter((g) => g.opens.some(isOpenDepartment));

const SIMPLE = [
  { href: '/collections/festive', label: 'Eid & Festive' },
  { href: '/collections/winter', label: 'Winter' },
  { href: '/collections/summer', label: 'Summer' },
];

export function SiteHeader({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  const { cartCount, wishlist, setCartOpen, ready } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mega, setMega] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setMega(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const openMega = (label: string) => {
    window.clearTimeout(closeTimer.current);
    setMega(label);
  };
  const closeMega = () => {
    closeTimer.current = window.setTimeout(() => setMega(null), 120);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
  };

  const activeGroup = GROUPS.find((g) => g.label === mega);
  const activePhoto = activeGroup ? (activeGroup.photoKey ? settingsPhoto(settings, activeGroup.photoKey) : activeGroup.photo) : '';
  const iconBtn = 'relative flex h-11 w-11 items-center justify-center transition hover:opacity-60';

  return (
    <>
      <div className="overflow-hidden bg-brand py-2 text-[13px] text-white">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="px-10" aria-hidden={i > 0}>
              {settings.announcement}
            </span>
          ))}
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-paper" onMouseLeave={closeMega}>
        {/* Row 1: menu + search | logo | account icons */}
        <div className="container-wg grid h-[74px] grid-cols-[1fr_auto_1fr] items-center sm:h-[92px]">
          <div className="flex items-center">
            <button type="button" className={cn(iconBtn, '-ml-2.5 lg:hidden')} onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Menu className="h-[22px] w-[22px]" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => setSearchOpen((s) => !s)} className={cn(iconBtn, 'lg:-ml-2.5')} aria-label="Search" aria-expanded={searchOpen}>
              <Search className="h-[21px] w-[21px]" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => setSearchOpen((s) => !s)} className="caps hidden text-ink-soft hover:text-ink lg:inline">
              Search
            </button>
          </div>
          <Logo />
          <div className="flex items-center justify-end">
            <Link href="/track-order" className={cn(iconBtn, 'hidden sm:flex')} aria-label="Track your order">
              <User className="h-[21px] w-[21px]" strokeWidth={1.5} />
            </Link>
            <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist, ${wishlist.length} items`}>
              <Heart className="h-[21px] w-[21px]" strokeWidth={1.5} />
              {ready && wishlist.length > 0 && <Badge>{wishlist.length}</Badge>}
            </Link>
            <button type="button" onClick={() => setCartOpen(true)} className={cn(iconBtn, '-mr-2.5')} aria-label={`Bag, ${cartCount} items`}>
              <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.5} />
              {ready && cartCount > 0 && <Badge>{cartCount}</Badge>}
            </button>
          </div>
        </div>

        {/* Row 2: category bar (desktop) */}
        <nav className="hidden h-12 items-stretch justify-center lg:flex" aria-label="Main">
          <NavLink href="/collections/new-in" active={pathname === '/collections/new-in'} onEnter={closeMega}>
            New in
          </NavLink>
          {GROUPS.map((g) => (
            <NavLink key={g.label} href={g.href} active={mega === g.label || pathname === g.href} onEnter={() => openMega(g.label)} expanded={mega === g.label}>
              {g.label}
            </NavLink>
          ))}
          {SIMPLE.map((item) => (
            <NavLink key={item.href} href={item.href} active={pathname === item.href} onEnter={closeMega}>
              {item.label}
            </NavLink>
          ))}
          <NavLink href="/blog" active={pathname.startsWith('/blog')} onEnter={closeMega}>
            Journal
          </NavLink>
          <NavLink href="/collections/sale" active={pathname === '/collections/sale'} onEnter={closeMega} className="text-accent">
            Sale
          </NavLink>
        </nav>

        {/* Mega menu */}
        {activeGroup && (
          <div className="absolute inset-x-0 top-full hidden animate-pop-in border-t border-line bg-paper shadow-[0_30px_40px_-30px_rgba(0,0,0,0.3)] lg:block" onMouseEnter={() => openMega(activeGroup.label)}>
            <div className="container-wg grid grid-cols-[1fr_1fr_1.2fr] gap-12 py-10">
              <div>
                <p className="caps mb-5 text-ink-soft">Shop by category</p>
                <ul className="space-y-3">
                  <li>
                    <Link href={activeGroup.href} className="text-[15px] font-medium hover:underline">
                      View all {activeGroup.label.toLowerCase()}
                    </Link>
                  </li>
                  {categories
                    .filter((c) => !activeGroup.categories || activeGroup.categories.includes(c.slug))
                    .map((c) => (
                    <li key={c.id}>
                      <Link href={`/shop?department=${activeGroup.department}&category=${c.slug}`} className="text-[15px] text-ink-soft hover:text-ink hover:underline">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="caps mb-5 text-ink-soft">Edits</p>
                <ul className="space-y-3">
                  {activeGroup.edits.map((x) => (
                    <li key={x.href}>
                      <Link href={x.href} className={cn('text-[15px] hover:underline', x.label === 'Sale' ? 'text-accent' : 'text-ink-soft hover:text-ink')}>
                        {x.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={activeGroup.href} className="group relative block min-h-72 overflow-hidden bg-stone">
                {activePhoto && (
                  <Image src={activePhoto} alt={`${activeGroup.label} clothing`} fill sizes="30vw" className="object-cover transition duration-700 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                <span className="caps absolute inset-x-0 bottom-5 text-center text-white underline-offset-4 group-hover:underline">Shop {activeGroup.label}</span>
              </Link>
            </div>
          </div>
        )}

        {searchOpen && (
          <form onSubmit={submitSearch} className="border-t border-line bg-paper" role="search">
            <div className="container-wg flex gap-2 py-4">
              <input autoFocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search kurta shalwar, frocks, jackets, polos…" className="input" aria-label="Search products" />
              <button className="btn btn-primary shrink-0" type="submit">
                Search
              </button>
            </div>
          </form>
        )}
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm animate-pop-in flex-col overflow-y-auto bg-paper">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <Logo />
              <button type="button" onClick={() => setMenuOpen(false)} className={iconBtn} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col px-5 py-2" aria-label="Mobile">
              <Link href="/collections/new-in" className="caps border-b border-line py-4 text-[14px]">
                New in
              </Link>
              {GROUPS.map((g) => (
                <div key={g.label} className="border-b border-line">
                  <button type="button" onClick={() => setExpanded(expanded === g.label ? null : g.label)} className="caps flex w-full items-center justify-between py-4 text-[14px]" aria-expanded={expanded === g.label}>
                    {g.label}
                    <ChevronDown className={cn('h-4 w-4 transition', expanded === g.label && 'rotate-180')} />
                  </button>
                  {expanded === g.label && (
                    <ul className="space-y-3 pb-5 pl-1">
                      <li>
                        <Link href={g.href} className="font-medium">
                          View all {g.label.toLowerCase()}
                        </Link>
                      </li>
                      {g.edits.map((x) => (
                        <li key={x.href}>
                          <Link href={x.href} className="text-ink-soft">
                            {x.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {[...SIMPLE, { href: '/blog', label: 'Journal' }, { href: '/collections/sale', label: 'Sale' }].map((item) => (
                <Link key={item.href} href={item.href} className={cn('caps border-b border-line py-4 text-[14px]', item.label === 'Sale' && 'text-accent')}>
                  {item.label}
                </Link>
              ))}
              <div className="mt-6 grid gap-3 text-[15px] text-ink-soft">
                <Link href="/about">About us</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/track-order">Track your order</Link>
                <Link href="/size-guide">Size guide</Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

function NavLink({
  href,
  active,
  onEnter,
  expanded,
  className,
  children,
}: {
  href: string;
  active: boolean;
  onEnter: () => void;
  expanded?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onMouseEnter={onEnter}
      onFocus={onEnter}
      aria-expanded={expanded}
      className={cn('caps relative flex items-center px-4 xl:px-5', className)}
    >
      <span className={cn('border-b py-1 transition', active ? 'border-brand text-brand' : 'border-transparent hover:border-brand hover:text-brand')}>{children}</span>
    </Link>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="absolute top-1.5 right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">{children}</span>;
}
