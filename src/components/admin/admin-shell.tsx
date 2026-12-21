'use client';

import {
  BarChart3,
  ExternalLink,
  FileText,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogoMark } from '@/components/brand/logo';
import { markInternal } from '@/lib/analytics-client';
import { cn } from '@/lib/format';

const NAV = [
  { href: '/admin', label: 'Overview', Icon: LayoutDashboard },
  { href: '/admin/analytics', label: 'Analytics', Icon: BarChart3 },
  { href: '/admin/orders', label: 'Orders', Icon: ShoppingCart, badge: 'orders' as const },
  { href: '/admin/products', label: 'Products', Icon: Package },
  { href: '/admin/categories', label: 'Categories', Icon: FolderTree },
  { href: '/admin/posts', label: 'Blog posts', Icon: FileText },
  { href: '/admin/messages', label: 'Messages', Icon: Mail, badge: 'messages' as const },
  { href: '/admin/customers', label: 'Customers', Icon: UsersRound },
  { href: '/admin/settings', label: 'Site settings', Icon: Settings },
  { href: '/admin/team', label: 'Team', Icon: Users },
];

export function AdminShell({
  email,
  badges,
  signOut,
  children,
}: {
  email: string;
  badges: { orders: number; messages: number };
  signOut: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  // The team's own browsing is not counted in Analytics.
  useEffect(() => markInternal(), []);

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-3 px-5 py-6">
        <LogoMark className="h-9 w-auto" inverted />
        <span>
          <span className="block font-display text-lg leading-tight font-bold text-cream">Waseem</span>
          <span className="block text-xs font-semibold tracking-widest text-sun uppercase">Admin</span>
        </span>
      </Link>
      <nav className="flex-1 space-y-1 px-3" aria-label="Dashboard">
        {NAV.map(({ href, label, Icon, badge }) => {
          const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          const count = badge ? badges[badge] : 0;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition',
                active ? 'bg-sun text-ink' : 'text-cream/75 hover:bg-cream/10 hover:text-cream',
              )}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="flex-1">{label}</span>
              {count > 0 && <span className="rounded-full bg-coral px-2 py-0.5 text-xs text-white">{count}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-cream/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-cream/75 hover:bg-cream/10 hover:text-cream">
          <ExternalLink className="h-4.5 w-4.5" /> View shop
        </Link>
        <form action={signOut}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-cream/75 hover:bg-cream/10 hover:text-cream">
            <LogOut className="h-4.5 w-4.5" /> Sign out
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-xs text-cream/50">{email}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F3EE] print:min-h-0 print:bg-white">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-brand-deep lg:block print:hidden">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-brand-deep">
            <button type="button" onClick={() => setOpen(false)} className="absolute top-5 right-4 text-cream" aria-label="Close menu">
              <X className="h-6 w-6" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="lg:pl-64 print:pl-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white/90 px-4 py-3 backdrop-blur lg:hidden print:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>
          <span className="font-display text-lg font-bold">WG Admin</span>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 print:max-w-none print:p-0">{children}</main>
      </div>
    </div>
  );
}

export function AdminPageHeader({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {text && <p className="mt-1 text-sm text-ink-soft">{text}</p>}
      </div>
      {action}
    </div>
  );
}
