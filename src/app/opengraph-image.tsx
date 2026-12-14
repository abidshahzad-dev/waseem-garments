import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Waseem Garments — kids clothes for boys, girls and babies in Pakistan';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The picture shown when the site is shared on WhatsApp, Facebook or X: the logo on white with a maroon band. */
export default async function OpenGraphImage() {
  const logo = await readFile(path.join(process.cwd(), 'public/brand/logo.png'));
  const src = `data:image/png;base64,${logo.toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={560} height={394} alt="" />
        </div>
        <div style={{ width: '100%', background: '#9b0100', color: '#ffffff', display: 'flex', justifyContent: 'center', padding: '28px 0', fontSize: 28, letterSpacing: 5, textAlign: 'center' }}>
          BOYS · GIRLS · BABY · AGES 0–12 · CASH ON DELIVERY
        </div>
      </div>
    ),
    size,
  );
}
