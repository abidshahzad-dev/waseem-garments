import type { GarmentArt as Art } from '@/lib/types';

/**
 * Fashion "flats" — the technical sketches designers draw before a garment is cut.
 * Tinted with the product colour and shown whenever no photo has been uploaded,
 * so every product has a clean, consistent visual. Original artwork.
 */

function luminance(hex: string): number {
  const c = hex.replace('#', '');
  if (c.length !== 6) return 0.8;
  const n = parseInt(c, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const SHAPES: Record<Art, { body: string; details: (d: DetailStyle) => React.ReactNode }> = {
  tee: {
    body: 'M70 34 C82 42 118 42 130 34 L162 48 L184 88 L156 102 L146 84 L146 188 L54 188 L54 84 L44 102 L16 88 L38 48 Z',
    details: (d) => (
      <>
        <path d="M70 34 C80 54 120 54 130 34" {...d.line} />
        <path d="M75 37 C85 50 115 50 125 37" {...d.stitch} />
        <path d="M58 180 H142 M152 96 L178 84 M48 96 L22 84" {...d.stitch} />
      </>
    ),
  },
  shirt: {
    body: 'M78 32 L48 46 L30 148 L48 152 L56 96 L56 192 L144 192 L144 96 L152 152 L170 148 L152 46 L122 32 Z',
    details: (d) => (
      <>
        <path d="M96 52 H104 V192 H96 Z" {...d.fillLine} />
        <path d="M78 32 L100 52 L86 64 L74 40 Z M122 32 L100 52 L114 64 L126 40 Z" {...d.fillLine} />
        <path d="M78 32 C90 27 110 27 122 32" {...d.line} />
        {[72, 96, 120, 144, 168].map((y) => (
          <circle key={y} cx="100" cy={y} r="2.3" {...d.button} />
        ))}
        <path d="M112 88 H132 V110 H112 Z" {...d.line} />
        <path d="M31 140 L48 143 M169 140 L152 143" {...d.line} />
        <path d="M60 184 H140" {...d.stitch} />
      </>
    ),
  },
  kurta: {
    body: 'M80 30 L50 44 L34 150 L52 154 L60 96 L58 214 L142 214 L140 96 L148 154 L166 150 L150 44 L120 30 C110 34 90 34 80 30 Z',
    details: (d) => (
      <>
        <path d="M80 30 C90 25 110 25 120 30 L118 37 C108 33 92 33 82 37 Z" {...d.fillLine} />
        <path d="M100 37 V92" {...d.line} />
        {[50, 64, 78].map((y) => (
          <circle key={y} cx="104" cy={y} r="2" {...d.button} />
        ))}
        <path d="M60 214 L63 176 M140 214 L137 176" {...d.line} />
        <path d="M64 206 H136 M36 142 L52 146 M164 142 L148 146" {...d.stitch} />
        <path d="M86 40 C92 46 108 46 114 40" {...d.stitch} />
      </>
    ),
  },
  dress: {
    body: 'M82 30 C92 38 108 38 118 30 L138 40 L156 78 L142 84 L130 64 L126 100 L160 214 L40 214 L74 100 L70 64 L58 84 L44 78 L62 40 Z',
    details: (d) => (
      <>
        <path d="M82 30 L100 60 L118 30" {...d.line} />
        <path d="M74 100 C90 105 110 105 126 100" {...d.line} />
        <path d="M118 102 L132 150 M122 101 L140 148" {...d.line} />
        <path d="M88 110 L78 208 M112 110 L122 208 M100 112 V210" {...d.fold} />
        <path d="M46 206 C80 211 120 211 154 206" {...d.stitch} />
      </>
    ),
  },
  frock: {
    body: 'M82 38 C92 46 108 46 118 38 L122 78 L132 120 L146 164 L164 206 L36 206 L54 164 L68 120 L78 78 Z',
    details: (d) => (
      <>
        <path d="M82 40 C64 38 54 50 58 66 C66 68 74 62 80 56 Z M118 40 C136 38 146 50 142 66 C134 68 126 62 120 56 Z" {...d.fillLine} />
        <path d="M78 78 H122 M68 120 H132 M54 164 H146" {...d.line} />
        <path d="M84 82 L82 118 M100 82 V118 M116 82 L118 118 M76 124 L70 160 M100 124 V160 M124 124 L130 160 M62 168 L52 204 M100 168 V204 M138 168 L148 204" {...d.fold} />
        <circle cx="100" cy="78" r="5" {...d.button} />
        <path d="M40 200 H160" {...d.stitch} />
      </>
    ),
  },
  trousers: {
    body: 'M62 26 H138 L150 212 L110 212 L100 92 L90 212 L50 212 Z',
    details: (d) => (
      <>
        <path d="M62 26 H138 V40 H62 Z" {...d.fillLine} />
        <path d="M100 40 V88" {...d.line} />
        <path d="M66 40 C72 56 76 60 84 62 M134 40 C128 56 124 60 116 62" {...d.line} />
        <path d="M78 66 L70 208 M122 66 L130 208" {...d.fold} />
        <path d="M54 204 H88 M112 204 H146" {...d.stitch} />
        <path d="M76 26 V40 M124 26 V40" {...d.line} />
      </>
    ),
  },
  shorts: {
    body: 'M56 40 H144 L156 150 L108 156 L100 104 L92 156 L44 150 Z',
    details: (d) => (
      <>
        <path d="M56 40 H144 V54 H56 Z" {...d.fillLine} />
        <path d="M96 54 L92 72 M104 54 L108 72" {...d.line} />
        <path d="M60 54 C66 70 72 74 80 76 M140 54 C134 70 128 74 120 76" {...d.line} />
        <path d="M48 140 L92 146 M108 146 L152 140" {...d.stitch} />
      </>
    ),
  },
  hoodie: {
    body: 'M74 44 L44 58 L26 170 L46 176 L58 104 L58 200 L142 200 L142 104 L154 176 L174 170 L156 58 L126 44 Z',
    details: (d) => (
      <>
        <path d="M74 44 C64 12 136 12 126 44 C116 58 84 58 74 44 Z" {...d.fillLine} />
        <path d="M84 44 C86 26 114 26 116 44 C110 52 90 52 84 44 Z" {...d.shade} />
        <path d="M92 54 V82 M108 54 V82" {...d.line} />
        <path d="M68 148 L132 148 L140 184 L60 184 Z" {...d.line} />
        <path d="M58 188 H142 M30 160 L48 164 M170 160 L152 164" {...d.line} />
        <path d="M64 194 V200 M76 194 V200 M88 194 V200 M100 194 V200 M112 194 V200 M124 194 V200 M136 194 V200" {...d.fold} />
      </>
    ),
  },
  sweater: {
    body: 'M78 38 C88 46 112 46 122 38 L150 50 L172 166 L152 172 L142 100 L142 196 L58 196 L58 100 L48 172 L28 166 L50 50 Z',
    details: (d) => (
      <>
        <path d="M78 38 C88 56 112 56 122 38" {...d.line} />
        <path d="M82 40 C90 52 110 52 118 40" {...d.line} />
        <path d="M58 182 H142 M32 152 L50 156 M168 152 L150 156" {...d.line} />
        <path d="M68 60 V180 M76 58 V180 M84 60 V180 M92 62 V180 M100 62 V180 M108 62 V180 M116 60 V180 M124 58 V180 M132 60 V180" {...d.fold} />
      </>
    ),
  },
  coat: {
    body: 'M76 28 L46 42 L30 178 L48 182 L58 100 L56 216 L144 216 L142 100 L152 182 L170 178 L154 42 L124 28 Z',
    details: (d) => (
      <>
        <path d="M80 30 L100 104 L84 66 L73 60 L82 48 Z M120 30 L100 104 L116 66 L127 60 L118 48 Z" {...d.fillLine} />
        <path d="M100 104 V216" {...d.line} />
        <path d="M57 124 H143 V134 H57 Z" {...d.fillLine} />
        <path d="M96 128 L88 160 M104 128 L112 160" {...d.line} />
        <path d="M64 158 H88 M112 158 H136" {...d.line} />
        <path d="M60 208 H140 M33 170 L49 173 M167 170 L151 173" {...d.stitch} />
      </>
    ),
  },
  blazer: {
    body: 'M76 28 L46 42 L32 170 L50 174 L58 98 L58 184 L100 190 L142 184 L142 98 L150 174 L168 170 L154 42 L124 28 Z',
    details: (d) => (
      <>
        <path d="M80 30 L100 118 L84 66 L73 60 L82 48 Z M120 30 L100 118 L116 66 L127 60 L118 48 Z" {...d.fillLine} />
        <path d="M100 118 L98 190" {...d.line} />
        <circle cx="100" cy="132" r="2.8" {...d.button} />
        <circle cx="100" cy="152" r="2.8" {...d.button} />
        <path d="M64 146 H90 V152 H64 Z M110 146 H136 V152 H110 Z M116 84 H134" {...d.line} />
        <path d="M35 162 L51 165 M165 162 L149 165" {...d.stitch} />
      </>
    ),
  },
  romper: {
    body: 'M76 36 C88 46 112 46 124 36 L146 46 L160 76 L142 84 L136 74 L136 150 C136 182 124 198 108 198 L100 172 L92 198 C76 198 64 182 64 150 L64 74 L58 84 L40 76 L54 46 Z',
    details: (d) => (
      <>
        <path d="M76 36 C88 54 112 54 124 36" {...d.line} />
        {[64, 84, 104, 124].map((y) => (
          <circle key={y} cx="100" cy={y} r="2.6" {...d.button} />
        ))}
        <path d="M70 160 C80 176 90 180 98 176 M102 176 C110 180 120 176 130 160" {...d.stitch} />
        <path d="M66 140 H134" {...d.fold} />
      </>
    ),
  },
  set: {
    body: 'M74 20 C86 28 114 28 126 20 L152 32 L168 62 L148 72 L140 58 L140 112 L60 112 L60 58 L52 72 L32 62 L48 32 Z M64 118 H136 L144 214 L110 214 L100 150 L90 214 L56 214 Z',
    details: (d) => (
      <>
        <path d="M74 20 C86 36 114 36 126 20" {...d.line} />
        <path d="M64 118 H136 V128 H64 Z" {...d.fillLine} />
        <path d="M100 128 V146" {...d.line} />
        <path d="M64 104 H136 M60 206 H88 M112 206 H140" {...d.stitch} />
        {[
          [80, 50], [112, 46], [124, 78], [92, 82], [72, 92], [108, 98], [130, 100],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" {...d.print} />
        ))}
      </>
    ),
  },
};

interface DetailStyle {
  line: React.SVGProps<SVGPathElement>;
  fillLine: React.SVGProps<SVGPathElement>;
  stitch: React.SVGProps<SVGPathElement>;
  fold: React.SVGProps<SVGPathElement>;
  shade: React.SVGProps<SVGPathElement>;
  button: React.SVGProps<SVGCircleElement>;
  print: React.SVGProps<SVGCircleElement>;
}

export function GarmentArt({ art, color, className }: { art: Art | string; color: string; className?: string }) {
  const shape = SHAPES[(art as Art) in SHAPES ? (art as Art) : art === 'pants' ? 'trousers' : 'tee'];
  const dark = luminance(color) < 0.32;
  const ink = '#16161A';
  const detail = dark ? 'rgba(255,255,255,0.75)' : ink;
  const id = `wg-${art}`;

  const d: DetailStyle = {
    line: { fill: 'none', stroke: detail, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
    fillLine: { fill: color, stroke: dark ? ink : ink, strokeWidth: 1.8, strokeLinejoin: 'round' },
    stitch: { fill: 'none', stroke: detail, strokeWidth: 1.2, strokeDasharray: '3 3', strokeLinecap: 'round', opacity: 0.8 },
    fold: { fill: 'none', stroke: detail, strokeWidth: 1, opacity: 0.28, strokeLinecap: 'round' },
    shade: { fill: '#000', opacity: 0.22, stroke: ink, strokeWidth: 1.4 },
    button: { fill: dark ? 'rgba(255,255,255,0.85)' : '#fff', stroke: ink, strokeWidth: 1.2 },
    print: { fill: dark ? 'rgba(255,255,255,0.55)' : 'rgba(22,22,26,0.28)' },
  };

  return (
    <svg viewBox="0 0 200 230" className={className} role="img" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={shape.body} />
        </clipPath>
      </defs>
      {/* soft ground shadow */}
      <ellipse cx="100" cy="222" rx="62" ry="5" fill="#000" opacity="0.08" />
      <path d={shape.body} fill={color} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      {/* light from the left: the right side sits in a shadow plane */}
      <rect x="100" y="0" width="100" height="230" fill="#000" opacity="0.07" clipPath={`url(#${id})`} />
      <rect x="0" y="0" width="38" height="230" fill="#fff" opacity="0.12" clipPath={`url(#${id})`} />
      {shape.details(d)}
    </svg>
  );
}
