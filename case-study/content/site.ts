/** Copy for the report, from docs/DEMO_DATA.md section 5. */
export const title = 'Speed case study: Rowe & Lind demo store';

export const honestNote =
  'The ‘before’ store was built slow on purpose to show common problems. It is not a client site. The phone and its slow network are simulated on a Mac. The fixes and measurements are real, and the raw data is linked below.';

export const limits = [
  'These are lab tests on one computer, not data from real visitors. A demo shop has no real visitors, so there is no field data to show.',
  'The slow store is a demonstration, not a client’s site. It has nine common problems at once, which is heavier than most small shops. The photos especially: each is far larger than a phone needs, and nobody made smaller versions.',
  'The chat, analytics and testing scripts are simulated and run from the same computer. Real ones can be heavier or lighter, and add the distance to another company’s server.',
  'The computer is fast, and even slowed down its processor is quicker than that of many phones. Scripts and taps can take longer on a real phone, in both stores.',
  'Lighthouse loads the page at full speed and then calculates how long a phone on a slow connection would have taken. That is an estimate, and it can miss a page jumping about, which mostly happens on slow connections.',
  'The numbers of one fix depend on the order. A later fix can look small because an earlier one already did most of the work, or because it only helps once something else is out of the way.',
  'The tests ran against a local server. The live shops are on Vercel, whose servers add their own caching and distance, so they won’t give exactly these numbers. One known difference: Vercel lets browsers keep the scripts and the stylesheet that Next.js builds for the slow shop, and in the test the slow shop let them keep nothing.',
  'Interaction to Next Paint is a measure from real visitors. Ours comes from three scripted taps with the processor slowed down.',
];
