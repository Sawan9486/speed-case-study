/** Copy for the report, from docs/DEMO_DATA.md section 5. */
export const title = 'Speed case study: Rowe & Lind demo store';

export const honestNote =
  'The ‘before’ store was built slow on purpose to show common problems. It is not a client site. The phone and its slow network are simulated on a Mac. The fixes and measurements are real, and the raw data is linked below.';

export const approach = [
  {
    step: 'Measure.',
    text: 'Real-user data from PageSpeed Insights if your site has enough traffic, then lab tests on a mid-range phone profile.',
  },
  {
    step: 'Find what delays the main content.',
    text: 'Usually the hero image, a font, or a script that blocks the page.',
  },
  {
    step: 'List the fixes by impact and effort.',
    text: 'You see the list before I change anything.',
  },
  {
    step: 'Fix one thing at a time and re-measure.',
    text: 'So we know what each change did.',
  },
  {
    step: 'Send you a short note.',
    text: 'What was wrong, what changed, the before and after numbers.',
  },
];

export const youSend =
  'Your URL, the platform (Shopify, WordPress, Next.js, other), and access to a staging copy or the code.';
export const youGet = 'The numbers and the note.';

export const limits = [
  'These are lab tests on one computer, not data from real visitors. A demo shop has no real visitors, so there is no field data to show.',
  'The slow store is a demonstration, not a client’s site. It has nine common problems at once, which is heavier than most small shops. The photos especially: each is far larger than a phone needs, and nobody made smaller versions.',
  'The chat, analytics and testing scripts are simulated and run from the same computer. Real ones can be heavier or lighter, and add the distance to another company’s server.',
  'The computer is fast, and even slowed down its processor is quicker than that of many phones. Scripts and taps can take longer on a real phone, in both stores.',
  'Lighthouse loads the page at full speed and then calculates how long a phone on a slow connection would have taken. That is an estimate, and it can miss a page jumping about, which mostly happens on slow connections.',
  'The numbers of one fix depend on the order. A later fix can look small because an earlier one already did most of the work, or because it only helps once something else is out of the way.',
  'The tests run against a local server that sends the same cache headers as the live site. The live site is on Vercel, whose servers add their own caching and distance.',
  'Interaction to Next Paint is a measure from real visitors. Ours comes from three scripted taps with the processor slowed down.',
];
