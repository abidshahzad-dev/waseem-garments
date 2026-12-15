export function formatPrice(value: number, currency = 'Rs'): string {
  return `${currency} ${Math.round(value).toLocaleString('en-PK')}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function discountPercent(price: number, compareAt: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Sizes in the order shoppers expect, not alphabetical. */
export const SIZE_ORDER = [
  'Newborn', '0-3M', '3-6M', '6-12M', '12-18M', '18-24M',
  '2Y', '3Y', '4Y', '5Y', '6Y', '7Y', '8Y', '9Y', '10Y', '11Y', '12Y', '13Y', '14Y', '2-5Y', '6-12Y',
  'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL',
  '26', '28', '30', '32', '34', '36', '38', '40',
];

/** "S (4-5Y)" sorts as "S"; "4-5 Years" and other unknown sizes sort after known ones, A–Z. */
const sizeRank = (size: string) => {
  const exact = SIZE_ORDER.indexOf(size);
  if (exact !== -1) return exact;
  return SIZE_ORDER.indexOf(size.replace(/\s*\(.*\)\s*$/, '').trim().toUpperCase());
};

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = sizeRank(a);
    const ib = sizeRank(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}
