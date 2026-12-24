/**
 * What each colour token is for, and every pair whose contrast must pass.
 * Hex values live only in styles/tokens.css.
 */
export const palette = [
  { token: 'page', use: 'Page, cards and inputs: white leads' },
  { token: 'blush', use: 'Alternate section' },
  { token: 'butter', use: 'Filter chips, basket header, the made-to-order row' },
  { token: 'ink', use: 'Text and headings, selected chip' },
  { token: 'ink-muted', use: 'Secondary text, captions, input borders' },
  { token: 'rule', use: 'Dividers, card borders, disabled fills (decorative)' },
  { token: 'primary', use: 'Tomato. Buttons, links, sale price' },
  { token: 'primary-dark', use: 'Button and link hover, pressed' },
  { token: 'pine', use: 'Maker stamp, focus ring, the one dark band' },
  {
    token: 'sun',
    use: 'Logo underline, dimension lines, details on pine; never text on a light background',
  },
  { token: 'success', use: 'In stock, added to basket' },
  { token: 'warning', use: 'Low stock, made to order' },
  { token: 'error', use: 'Form errors, sold out; always with an icon or text' },
] as const;

export type ColourPair = { fg: string; bg: string; min: number; where: string };

/** Every colour pair the store uses: 4.5:1 for text, 3:1 for outlines and other non-text. */
export const colourPairs: ColourPair[] = [
  { fg: 'ink', bg: 'page', min: 4.5, where: 'Body text, headings, inputs' },
  { fg: 'ink', bg: 'blush', min: 4.5, where: 'Text on the alternate section' },
  { fg: 'ink', bg: 'butter', min: 4.5, where: 'Chips, basket header, made-to-order row' },
  { fg: 'ink', bg: 'rule', min: 4.5, where: 'Disabled button label' },
  { fg: 'ink-muted', bg: 'page', min: 4.5, where: 'Captions, dimensions, disabled chip' },
  { fg: 'ink-muted', bg: 'butter', min: 4.5, where: 'Secondary text on butter' },
  { fg: 'ink-muted', bg: 'rule', min: 4.5, where: 'Text in a disabled input' },
  { fg: 'page', bg: 'ink', min: 4.5, where: 'Selected chip, skip link' },
  { fg: 'primary', bg: 'page', min: 4.5, where: 'Links, sale price, secondary button' },
  { fg: 'primary', bg: 'blush', min: 4.5, where: 'Links on the alternate section' },
  { fg: 'primary', bg: 'butter', min: 4.5, where: 'Links on butter' },
  { fg: 'primary-dark', bg: 'page', min: 4.5, where: 'Link hover' },
  { fg: 'primary-dark', bg: 'blush', min: 4.5, where: 'Link hover on the alternate section' },
  { fg: 'primary-dark', bg: 'butter', min: 4.5, where: 'Secondary button hover' },
  { fg: 'page', bg: 'primary', min: 4.5, where: 'Primary button label' },
  { fg: 'page', bg: 'primary-dark', min: 4.5, where: 'Primary button hover and pressed' },
  { fg: 'page', bg: 'pine', min: 4.5, where: 'Text on the dark band' },
  { fg: 'sun', bg: 'pine', min: 4.5, where: 'Small details on the dark band' },
  { fg: 'pine', bg: 'page', min: 4.5, where: 'Maker stamp' },
  { fg: 'page', bg: 'success', min: 4.5, where: '“Added” button state' },
  { fg: 'success', bg: 'page', min: 4.5, where: 'In stock' },
  { fg: 'warning', bg: 'page', min: 4.5, where: 'Low stock, made to order' },
  { fg: 'error', bg: 'page', min: 4.5, where: 'Sold out, form errors' },
  { fg: 'ink-muted', bg: 'page', min: 3, where: 'Input border (non-text)' },
  { fg: 'pine', bg: 'page', min: 3, where: 'Focus ring (non-text)' },
  { fg: 'pine', bg: 'blush', min: 3, where: 'Focus ring on blush (non-text)' },
  { fg: 'pine', bg: 'butter', min: 3, where: 'Focus ring on butter (non-text)' },
  { fg: 'sun', bg: 'pine', min: 3, where: 'Focus ring on the dark band (non-text)' },
];
