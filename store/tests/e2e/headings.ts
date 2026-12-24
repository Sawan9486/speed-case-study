import type { Page } from '@playwright/test';

/** Viewport widths every heading is checked at. */
export const headingWidths = [320, 375, 768, 1280, 1440] as const;

export type HeadingProblem = { text: string; lastLine: string };

/**
 * Finds headings and other large text whose last line holds one word alone. Each word is measured with a
 * DOM Range, and words are grouped into lines by their top edge.
 */
export async function orphanedHeadings(page: Page): Promise<HeadingProblem[]> {
  return page.evaluate(() => {
    const problems: { text: string; lastLine: string }[] = [];
    for (const h of document.querySelectorAll<HTMLElement>(
      'h1, h2, h3, h4, h5, h6, blockquote p, .tile__name, .grid__break strong',
    )) {
      if (!h.offsetParent && getComputedStyle(h).position !== 'fixed') continue;
      const words: { word: string; top: number }[] = [];
      const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (const m of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const rect = range.getClientRects()[0];
          if (rect) words.push({ word: m[0], top: Math.round(rect.top) });
        }
      }
      const lines: string[][] = [];
      let lastTop: number | null = null;
      for (const w of words) {
        if (lastTop === null || Math.abs(w.top - lastTop) > 4) lines.push([]);
        lines[lines.length - 1]!.push(w.word);
        lastTop = w.top;
      }
      const last = lines[lines.length - 1];
      if (lines.length > 1 && last && last.length === 1) {
        problems.push({ text: h.innerText.replace(/\s+/g, ' '), lastLine: last.join(' ') });
      }
    }
    return problems;
  });
}
