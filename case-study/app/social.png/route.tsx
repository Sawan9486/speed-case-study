import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

import { loadSummary } from '@/lib/results';
import { social } from '@/lib/social';
import { colourTokens } from '@/lib/tokens';

export const dynamic = 'force-static';

const font = (weight: 300 | 500) => ({
  name: 'Fira',
  weight,
  data: readFileSync(
    join(
      process.cwd(),
      `node_modules/@fontsource/fira-sans-extra-condensed/files/fira-sans-extra-condensed-latin-${weight}-normal.woff`,
    ),
  ),
});

/** The picture shown when somebody shares the link. Drawn when the site is built. */
export function GET() {
  const { summary, isSample } = loadSummary();
  const { rows, note } = social(summary);
  const { paper, ink, improve } = colourTokens();
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 64,
        background: paper,
        color: ink,
        fontFamily: 'Fira',
        fontWeight: 500,
      }}
    >
      <div style={{ display: 'flex', fontSize: 60 }}>
        {isSample ? 'Sample numbers' : 'Speed case study: eleven fixes'}
      </div>
      <div style={{ display: 'flex', gap: 48 }}>
        {rows.map((r) => (
          <div
            key={r.label}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              borderTop: `4px solid ${ink}`,
              paddingTop: 20,
            }}
          >
            <div style={{ display: 'flex', fontSize: 36 }}>{r.label}</div>
            <div style={{ display: 'flex', fontSize: 170, fontWeight: 300, color: improve }}>
              {r.after}
            </div>
            <div style={{ display: 'flex', fontSize: 36 }}>{`before: ${r.before}`}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', fontSize: 34 }}>{note}</div>
    </div>,
    { width: 1200, height: 630, fonts: [font(300), font(500)] },
  );
}
