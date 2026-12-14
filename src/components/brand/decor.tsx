import { cn } from '@/lib/format';

export type Tone = 'brand' | 'night' | 'sun' | 'stone' | 'accent' | 'paper';

/** Full-width colour fields used across the site. */
export const TONES: Record<Tone, { bg: string; text: string; soft: string; weave: string }> = {
  brand: { bg: 'bg-brand', text: 'text-white', soft: 'text-white/75', weave: 'bg-weave-light' },
  night: { bg: 'bg-night', text: 'text-white', soft: 'text-white/70', weave: 'bg-weave-light' },
  sun: { bg: 'bg-sand', text: 'text-ink', soft: 'text-ink/70', weave: 'bg-weave' },
  stone: { bg: 'bg-stone', text: 'text-ink', soft: 'text-ink-soft', weave: 'bg-weave' },
  accent: { bg: 'bg-accent', text: 'text-white', soft: 'text-white/80', weave: 'bg-weave-light' },
  paper: { bg: 'bg-paper', text: 'text-ink', soft: 'text-ink-soft', weave: '' },
};

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = 'left',
  action,
  as: Tag = 'h2',
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
  as?: 'h1' | 'h2';
}) {
  return (
    <div className={cn('mb-8 flex flex-col gap-4 sm:mb-10', align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between')}>
      <div className={cn(align === 'center' ? 'max-w-2xl' : 'max-w-3xl')}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <Tag className="text-[1.75rem] sm:text-4xl">{title}</Tag>
        {text && <p className="mt-4 max-w-xl text-[17px] text-ink-soft">{text}</p>}
      </div>
      {action}
    </div>
  );
}

/** Page header: a full-width colour field with the page title. */
export function PageHero({
  eyebrow,
  title,
  text,
  tone = 'stone',
  children,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  tone?: Tone;
  children?: React.ReactNode;
}) {
  const t = TONES[tone];
  return (
    <section className={cn('relative overflow-hidden', t.bg, t.text)}>
      <div className={cn('absolute inset-0', t.weave)} />
      <div className="container-wg relative flex flex-col items-center py-12 text-center sm:py-16">
        {eyebrow && <p className={cn('caps mb-4', t.soft)}>{eyebrow}</p>}
        <h1 className={cn('display max-w-4xl text-[2.25rem] sm:text-5xl lg:text-6xl', t.text)}>{title}</h1>
        {text && <p className={cn('mt-5 max-w-2xl text-[16px] sm:text-[17px]', t.soft)}>{text}</p>}
        {children}
      </div>
    </section>
  );
}
