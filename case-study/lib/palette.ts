/** What each colour token is for (DESIGN.md A.3). Hex values live only in app/globals.css. */
export const palette = [
  { token: 'paper', use: 'Page background' },
  { token: 'sheet', use: 'Table cells, title block, code excerpts' },
  { token: 'ink', use: 'Body text, headings, numbers' },
  { token: 'ink-muted', use: 'Labels, captions, “before” values' },
  { token: 'rule', use: 'Hairline table rules and grid lines (decorative)' },
  { token: 'rule-strong', use: 'Section rules, table header underline, input borders' },
  { token: 'grid', use: 'Faint measurement grid on the title block only' },
  { token: 'improve', use: 'The one highlight: improved numbers, delta arrows, focus ring' },
  { token: 'improve-tint', use: 'Background of an improved table cell' },
  { token: 'regress', use: 'Regression: a number that got worse' },
  { token: 'warn', use: '“Within noise” and caveats' },
  { token: 'before-frame', use: 'Filmstrip frame border, before row' },
] as const;

export type TextPair = { fg: string; bg: string; min: number; where: string };

/** Every text/background pair the site uses. 4.5:1 for text, 3:1 for non-text. */
export const textPairs: TextPair[] = [
  { fg: 'ink', bg: 'paper', min: 4.5, where: 'Body text, numbers' },
  { fg: 'ink', bg: 'sheet', min: 4.5, where: 'Table cells, title block' },
  { fg: 'ink-muted', bg: 'paper', min: 4.5, where: 'Labels, captions, before values' },
  { fg: 'ink-muted', bg: 'sheet', min: 4.5, where: 'Labels in the title block' },
  { fg: 'improve', bg: 'paper', min: 4.5, where: 'Improved values, deltas' },
  { fg: 'improve', bg: 'sheet', min: 4.5, where: 'Improved values in tables' },
  { fg: 'improve', bg: 'improve-tint', min: 4.5, where: 'Improved table cell' },
  { fg: 'regress', bg: 'paper', min: 4.5, where: 'Regressed values' },
  { fg: 'regress', bg: 'sheet', min: 4.5, where: 'Removed lines in code excerpts' },
  { fg: 'warn', bg: 'paper', min: 4.5, where: '“Within noise”' },
  { fg: 'warn', bg: 'sheet', min: 4.5, where: '“Within noise” in tables' },
  { fg: 'paper', bg: 'ink', min: 4.5, where: 'Primary button label' },
  { fg: 'paper', bg: 'improve', min: 4.5, where: 'The headline panel, the call to action' },
  { fg: 'paper', bg: 'regress', min: 4.5, where: 'The sample-numbers notice' },
  { fg: 'rule-strong', bg: 'paper', min: 3, where: 'Input borders (non-text)' },
  { fg: 'improve', bg: 'paper', min: 3, where: 'Focus ring (non-text)' },
];
