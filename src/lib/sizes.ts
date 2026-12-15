/**
 * Size presets come from Dashboard -> Site settings -> "Size options", one per line:
 *   Kids S–XXL with age: XS (2-3Y), S (4-5Y), M (6-7Y), L (8-9Y)
 * Any size text works (ages, letters, letters with an age in brackets, waist sizes),
 * so new size types can be added without code changes.
 */
export interface SizePreset {
  label: string;
  sizes: string[];
}

export function parseSizePresets(text: string): SizePreset[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf(':');
      const label = at > 0 ? line.slice(0, at).trim() : line;
      const list = at > 0 ? line.slice(at + 1) : line;
      return { label, sizes: [...new Set(list.split(',').map((s) => s.trim()).filter(Boolean))] };
    })
    .filter((p) => p.sizes.length > 0);
}
