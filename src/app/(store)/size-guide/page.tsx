import type { Metadata } from 'next';
import { PageHero } from '@/components/brand/decor';
import { isOpenDepartment } from '@/lib/store-config';

export const metadata: Metadata = {
  title: 'Kids size guide — boys, girls & baby',
  description: 'Size charts for Waseem Garments kids (2–14 years) and baby (0–24 months) clothing, with height, chest and waist measurements in centimetres.',
  alternates: { canonical: '/size-guide' },
};

type Chart = { id: string; title: string; tab?: string; note: string; head: string[]; rows: string[][] };

const ALL_CHARTS: Chart[] = [
  {
    id: 'women',
    title: 'Women',
    note: 'Body measurements in cm. Kurtas and co-ords are cut relaxed; for a closer fit, size down.',
    head: ['Size', 'UK', 'Bust', 'Waist', 'Hip'],
    rows: [
      ['XS', '6', '80–84', '62–66', '88–92'],
      ['S', '8', '84–88', '66–70', '92–96'],
      ['M', '10', '88–94', '70–76', '96–102'],
      ['L', '12', '94–100', '76–82', '102–108'],
      ['XL', '14', '100–106', '82–88', '108–114'],
    ],
  },
  {
    id: 'men',
    title: 'Men',
    note: 'Body measurements in cm. Trousers and chinos use waist size in inches (28–36).',
    head: ['Size', 'Chest', 'Waist', 'Neck', 'Trouser waist'],
    rows: [
      ['S', '88–94', '74–80', '37', '28–30'],
      ['M', '94–100', '80–86', '39', '30–32'],
      ['L', '100–106', '86–92', '41', '32–34'],
      ['XL', '106–112', '92–98', '43', '34–36'],
      ['XXL', '112–118', '98–104', '45', '36–38'],
    ],
  },
  {
    id: 'kids',
    title: 'Kids (2–14 years)',
    note: 'Go by height rather than age. Between sizes? Choose the bigger one for room to grow.',
    head: ['Size', 'Height', 'Chest', 'Waist'],
    rows: [
      ['2Y', '92–98', '52', '50'],
      ['3Y', '98–104', '54', '51'],
      ['4Y', '104–110', '56', '52'],
      ['5Y', '110–116', '58', '53'],
      ['6Y', '116–122', '60', '54'],
      ['8Y', '122–134', '64', '57'],
      ['10Y', '134–146', '68', '60'],
      ['12Y', '146–152', '72', '63'],
      ['14Y', '152–164', '78', '66'],
    ],
  },
  {
    id: 'kids-letters',
    title: 'Kids letter sizes (XS–XXL)',
    tab: 'Kids XS–XXL',
    note: 'Some styles are sized XS to XXL. The age in brackets, e.g. S (4-5Y), is printed on the product page. Go by height first.',
    head: ['Size', 'Age', 'Height', 'Chest', 'Waist'],
    rows: [
      ['XS', '2–3 years', '92–104', '52–54', '50–51'],
      ['S', '4–5 years', '104–116', '56–58', '52–53'],
      ['M', '6–7 years', '116–128', '60–62', '54–55'],
      ['L', '8–9 years', '128–140', '64–67', '56–58'],
      ['XL', '10–11 years', '140–152', '68–71', '59–61'],
      ['XXL', '12–13 years', '152–164', '72–76', '62–65'],
    ],
  },
  {
    id: 'baby',
    title: 'Baby (0–24 months)',
    note: 'Body measurements in cm.',
    head: ['Size', 'Height', 'Chest', 'Waist'],
    rows: [
      ['0-3M', '56–62', '40–42', '40–42'],
      ['3-6M', '62–68', '42–44', '42–44'],
      ['6-12M', '68–80', '44–47', '44–46'],
      ['12-18M', '80–86', '47–49', '46–48'],
      ['18-24M', '86–92', '49–51', '48–49'],
    ],
  },
];

// Women's and men's charts appear once those departments open (see store-config.ts).
const CHARTS = ALL_CHARTS.filter((c) => (c.id === 'kids' || c.id === 'kids-letters' ? isOpenDepartment('boys') || isOpenDepartment('girls') : isOpenDepartment(c.id)));

export default function SizeGuidePage() {
  return (
    <>
      <PageHero eyebrow="Find your fit" title="Size guide" text="All measurements are body measurements in centimetres unless noted. Need help choosing? Message us on WhatsApp." tone="stone" />
      <nav className="border-b border-line" aria-label="Size charts">
        <div className="container-wg flex justify-center gap-2 py-4">
          {CHARTS.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="chip">
              {c.tab ?? c.title.split(' ')[0]}
            </a>
          ))}
        </div>
      </nav>
      <div className="container-wg max-w-4xl space-y-16 py-14">
        {CHARTS.map((c) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-h`}>
            <h2 id={`${c.id}-h`} className="text-2xl sm:text-3xl">
              {c.title}
            </h2>
            <p className="mt-2 text-ink-soft">{c.note}</p>
            <div className="mt-6 overflow-x-auto border border-line">
              <table className="w-full min-w-[480px] text-left text-[15px]">
                <thead className="bg-stone">
                  <tr>
                    {c.head.map((h) => (
                      <th key={h} scope="col" className="caps px-5 py-3.5 text-[12px]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {c.rows.map((r) => (
                    <tr key={r[0]} className="border-t border-line">
                      {r.map((cell, i) => (i === 0 ? <th key={i} scope="row" className="px-5 py-3 font-medium">{cell}</th> : <td key={i} className="px-5 py-3 text-ink-soft">{cell}</td>))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
        <section className="bg-stone p-8">
          <h2 className="text-xl">How to measure</h2>
          <ul className="mt-4 space-y-2 text-ink-soft">
            <li><strong className="text-ink">Bust / chest:</strong> around the fullest part, keeping the tape level under the arms.</li>
            <li><strong className="text-ink">Waist:</strong> around your natural waistline, the narrowest part of the torso.</li>
            <li><strong className="text-ink">Hip:</strong> around the fullest part of the hips, feet together.</li>
            <li><strong className="text-ink">Height (kids):</strong> standing straight against a wall, without shoes.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
