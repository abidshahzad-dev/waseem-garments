import { AnalyticsTracker } from '@/components/store/analytics-tracker';
import { CartDrawer } from '@/components/store/cart-drawer';
import { SiteFooter } from '@/components/store/site-footer';
import { SiteHeader } from '@/components/store/site-header';
import { StoreProvider } from '@/components/store/store-provider';
import { Toasts } from '@/components/store/toasts';
import { WhatsappButton } from '@/components/store/whatsapp-button';
import { getCategories, getSettings } from '@/lib/catalog';
import { JsonLd, organizationJsonLd, websiteJsonLd } from '@/lib/seo';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);

  return (
    <StoreProvider>
      <JsonLd data={[organizationJsonLd(settings), websiteJsonLd()]} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white">
        Skip to content
      </a>
      <SiteHeader settings={settings} categories={categories} />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter settings={settings} categories={categories} />
      <CartDrawer settings={settings} />
      <WhatsappButton number={settings.whatsapp} />
      <Toasts />
      <AnalyticsTracker />
    </StoreProvider>
  );
}
