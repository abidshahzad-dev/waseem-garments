import { Mail, MapPin, Phone } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { LogoMark } from '@/components/brand/logo';
import { FacebookIcon, InstagramIcon, TiktokIcon } from '@/components/brand/social-icons';
import { OPEN_COLLECTIONS } from '@/lib/collections';
import type { Category, SiteSettings } from '@/lib/types';
import { NewsletterForm } from './newsletter-form';

export function SiteFooter({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 bg-brand-deep text-white">
      <div className="bg-weave-light">
        <div className="container-wg grid gap-10 border-b border-white/20 py-14 lg:grid-cols-2 lg:items-end">
          <div>
            <h2 className="display text-3xl text-white sm:text-4xl">Join the list</h2>
            <p className="mt-3 max-w-md text-white/75">New drops, restocks and the occasional members-only price. One email a week at most.</p>
          </div>
          <NewsletterForm />
        </div>

        <div className="container-wg grid grid-cols-2 gap-10 py-14 md:grid-cols-4 lg:grid-cols-5">
          <FooterCol title="Shop">
            {OPEN_COLLECTIONS.filter((c) => c.departments).map((c) => (
              <FooterLink key={c.slug} href={`/collections/${c.slug}`}>
                {c.name}
              </FooterLink>
            ))}
            <FooterLink href="/collections/new-in">New in</FooterLink>
            <FooterLink href="/collections/sale">Sale</FooterLink>
          </FooterCol>
          <FooterCol title="Seasons">
            <FooterLink href="/collections/summer">Summer edit</FooterLink>
            <FooterLink href="/collections/winter">Winter edit</FooterLink>
            <FooterLink href="/collections/festive">Eid & festive</FooterLink>
            {categories.slice(0, 3).map((c) => (
              <FooterLink key={c.id} href={`/shop?category=${c.slug}`}>
                {c.name}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Help">
            <FooterLink href="/track-order">Track your order</FooterLink>
            <FooterLink href="/size-guide">Size guide</FooterLink>
            <FooterLink href="/shipping-returns">Delivery & exchanges</FooterLink>
            <FooterLink href="/faq">FAQs</FooterLink>
            <FooterLink href="/contact">Contact us</FooterLink>
          </FooterCol>
          <FooterCol title="Company">
            <FooterLink href="/about">Our story</FooterLink>
            <FooterLink href="/blog">Journal</FooterLink>
            <FooterLink href="/privacy-policy">Privacy policy</FooterLink>
            <FooterLink href="/terms">Terms of sale</FooterLink>
          </FooterCol>
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <h3 className="caps mb-5 text-white/60">Visit or call</h3>
            <ul className="space-y-3 text-[15px] text-white/85">
              <li className="flex gap-2.5">
                <Phone className="mt-1 h-4 w-4 shrink-0" /> <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-1 h-4 w-4 shrink-0" /> <a href={`mailto:${settings.email}`} className="break-all">{settings.email}</a>
              </li>
              <li className="flex gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0" /> {settings.address}
              </li>
            </ul>
            <div className="mt-6 flex gap-2">
              {[
                { href: settings.instagram, label: 'Instagram', Icon: InstagramIcon },
                { href: settings.facebook, label: 'Facebook', Icon: FacebookIcon },
                { href: settings.tiktok, label: 'TikTok', Icon: TiktokIcon },
              ].map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer noopener" aria-label={`Waseem Garments on ${label}`} className="flex h-11 w-11 items-center justify-center border border-white/30 transition hover:bg-white hover:text-brand">
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Oversized wordmark */}
        <div className="container-wg overflow-hidden" aria-hidden="true">
          <div className="flex justify-center pb-12">
            <Image src="/brand/logo-white-sm.png" alt="" width={480} height={338} className="h-28 w-auto opacity-90 sm:h-36" />
          </div>
        </div>
        <div className="border-t border-white/20">
          <div className="container-wg flex flex-col items-center justify-between gap-3 py-5 text-sm text-white/70 sm:flex-row">
            <p className="flex items-center gap-2">
              <LogoMark className="h-6 w-auto" inverted /> © {year} Waseem Garments. Designed and stitched in Pakistan.
            </p>
            <p>Cash on delivery · Bank transfer · 7-day exchange</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="caps mb-5 text-white/60">{title}</h3>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-[15px] text-white/90 transition hover:text-white hover:underline underline-offset-4">
        {children}
      </Link>
    </li>
  );
}
