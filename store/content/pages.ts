import type { CategorySlug, ImageRef } from './schema';

/** Page copy from docs/DEMO_DATA.md sections 1 and 2. */

const photo = (
  file: string,
  alt: string,
  width: number,
  height: number,
  focal: ImageRef['focal'],
): ImageRef => ({ file, alt, width, height, focal });

export const demoBar = {
  before:
    'Demo store. This is the slow ‘before’ version of a speed case study, built slow on purpose.',
  after: 'Demo store. This is the fast ‘after’ version of a speed case study.',
  link: 'Read the case study',
};

export const shop = {
  address: 'Ground floor, Dyehouse Yard, Ancoats, Manchester M4',
  phone: '0161 496 0734',
  email: 'hello@roweandlind.example.com',
  hours: [
    { days: 'Monday', times: 'Closed' },
    { days: 'Tuesday to Saturday', times: '10:00–17:30' },
    { days: 'Sunday', times: '11:00–16:00' },
  ],
};

export const home = {
  // Headline A of the A/B test. The testing script swaps it for headline B,
  // "Made upstairs. Sold downstairs.", which is the one visitors end up seeing.
  headline: 'Furniture and homeware from a Manchester mill',
  subline:
    'Oak and ash furniture from our workshop, wool from Lancashire, stoneware from Småland. Dyehouse Yard, Ancoats.',
  button: 'Shop the living room',
  heroImage: photo(
    'hero-mill-interior.jpg',
    'Bright room with thick red brick pillars, tall windows, a grey sofa and a glass table',
    2400,
    1802,
    '70% 75%',
  ),
  carousel: 'New in the mill',
  founders: {
    heading: 'Two makers, one mill',
    text: [
      'Kath designs the textiles. Henrik makes the furniture.',
      'Between them they’ve spent forty years making things meant to be used every day.',
      'The shop is downstairs, the workshop upstairs, and you’re welcome in both if you ask first.',
    ],
    link: 'Our story',
    image: photo(
      'workbench.jpg',
      'Steel hand plane with wooden handles on a workbench covered in shavings',
      1825,
      2400,
      '50% 30%',
    ),
  },
  categories: 'Around the shop',
  quote: { text: 'If a chair needs a manual, I’ve made it wrong.', by: 'Henrik Lind' },
  visit: {
    heading: 'Come and sit on things',
    text: 'Ground floor, Dyehouse Yard, Ancoats, Manchester M4. Ten minutes’ walk from Piccadilly. Free parking in the yard on Sundays.',
  },
};

export const about = {
  heading: 'Our story',
  image: photo(
    'mill-exterior.jpg',
    'Red brick mill with rows of tall arched windows under a blue sky',
    2400,
    1351,
    '50% 60%',
  ),
  story: [
    'Kath grew up in Rochdale, two streets from a weaving shed that closed when she was nine. She studied textiles in Manchester and spent ten years designing cloth for mills in the Pennines that were still going.',
    'Henrik trained as a joiner in Småland, where every town seems to have a furniture workshop. He came to Manchester in 2014 for a six-month job and stayed.',
    'They met in 2017 at a makers’ market under the railway arches. Kath was selling throws. Henrik was selling stools, and complaining that nobody in Manchester had anything decent to put on them.',
    'In 2019 they took the ground floor of a mill in Dyehouse Yard. The mill was built in 1898 to finish cotton. It still has the iron columns and the floor that slopes towards the old drains. In 2024 the workshop moved upstairs, so most of what you see downstairs was made thirty feet above it.',
    'We sell what we’d have in our own homes. Some of it we make. The rest comes from people we know: a weaver near Haslingden, a pottery outside Växjö, a lighting maker in Jönköping. If we wouldn’t use it, we don’t stock it.',
  ],
  pair: [
    photo(
      'about-loom.jpg',
      'Linen cloth on an old wooden loom, with a wooden shuttle lying on it',
      1600,
      2400,
      '50% 80%',
    ),
    photo(
      'workbench.jpg',
      'Steel hand plane with wooden handles on a workbench covered in shavings',
      1825,
      2400,
      '50% 30%',
    ),
  ],
  timelineHeading: 'The mill, year by year',
  timeline: [
    { year: '1898', text: 'The mill at Dyehouse Yard is built to finish cotton.' },
    { year: '2017', text: 'Kath and Henrik meet at a makers’ market.' },
    { year: '2019', text: 'Rowe & Lind opens on the ground floor.' },
    { year: '2024', text: 'The workshop moves upstairs.' },
  ],
};

export const madeToOrder: Partial<Record<CategorySlug, { heading: string; text: string }>> = {
  living: {
    heading: 'Made to order',
    text: 'Henrik makes the big pieces one at a time, so they take six to eight weeks.',
  },
  textiles: {
    heading: 'Woven to order',
    text: 'The Moorland rug is woven on a wide loom in Lancashire. Four weeks.',
  },
};

export const productPage = {
  delivery:
    'Small items: £5.95, free over £75. Furniture: two-person delivery, £45 in Greater Manchester, £95 elsewhere in mainland UK.',
  returns: '30 days to return stock items. Made-to-order pieces: 14 days, we collect for £45.',
  related: 'You might also like',
};

export const basketCopy = {
  title: 'Your basket',
  empty: 'Your basket is empty. The throws are a good place to start.',
  checkout: 'Checkout is switched off in this demo store.',
};

export const footer = {
  newsletter: 'Letters from the mill, four times a year',
  newsletterNote: 'Sign-up is switched off in this demo.',
  smallPrint:
    'Rowe & Lind is a fictional shop made for a website speed case study. Photos from Unsplash, credited in the README.',
};

export const notFound = {
  heading: 'This one’s not on the shop floor.',
  text: 'The page may have moved, or it never existed. Try one of these:',
  image: photo(
    'empty-floor.jpg',
    'Empty room with a polished wooden floor and three tall windows',
    2400,
    1600,
    '30% 60%',
  ),
};
