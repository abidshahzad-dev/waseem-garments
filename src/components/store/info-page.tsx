import { PageHero, type Tone } from '@/components/brand/decor';

export function InfoPage({ eyebrow, title, text, tone = 'stone', children }: { eyebrow: string; title: string; text?: string; tone?: Tone; children: React.ReactNode }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} text={text} tone={tone} />
      <div className="container-wg max-w-3xl py-14">
        <div className="prose-wg">{children}</div>
      </div>
    </>
  );
}
