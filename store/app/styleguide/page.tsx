import type { Metadata } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import { BasketPanel } from '@/components/BasketPanel';
import { BasketProvider } from '@/components/BasketProvider';
import { Button } from '@/components/Button';
import { Carousel } from '@/components/Carousel';
import { CategoryTile } from '@/components/CategoryTiles';
import { Chip } from '@/components/Chip';
import { DemoBarText } from '@/components/DemoBar';
import { DetailsTable } from '@/components/DetailsTable';
import { SelectField, TextField } from '@/components/Field';
import { Gallery } from '@/components/Gallery';
import { Header } from '@/components/Header';
import { Icon } from '@/components/Icon';
import { iconBodies, type IconName } from '@/components/icons.generated';
import { MakerStamp } from '@/components/MakerStamp';
import { Photo } from '@/components/Photo';
import { ProductCard } from '@/components/ProductCard';
import { ProductCardSkeleton } from '@/components/ProductCardSkeleton';
import { Stepper } from '@/components/Stepper';
import { StockBadge } from '@/components/StockBadge';
import { YardMap } from '@/components/YardMap';
import { catalogue, getProduct, newest } from '@/content/catalogue';
import { maxQuantity, subtotalPence, toLines } from '@/lib/basket';
import { contrastRatio } from '@/lib/contrast';
import { palette, colourPairs } from '@/lib/palette';
import { formatPrice } from '@/lib/price';
import { colourTokens } from '@/lib/tokens';
import '../../styles/styleguide.css';

export const metadata: Metadata = {
  title: 'Styleguide',
  description: 'Design tokens and base components of the Rowe & Lind demo store.',
  robots: { index: false, follow: false },
};

const typeSteps = [
  {
    token: 't-2xl',
    px: '64 / 64',
    role: 'Home hero sign; 40 / 44 below 768 px',
    display: true,
    sample: 'Made upstairs. Sold downstairs.',
  },
  { token: 't-xl', px: '40 / 44', role: 'Page titles', display: true, sample: 'Living room' },
  {
    token: 't-lg',
    px: '28 / 34',
    role: 'Section headings',
    display: true,
    sample: 'Two makers, one mill',
  },
  {
    token: 't-md',
    px: '20 / 28',
    role: 'Product names in grids, lead text',
    display: false,
    sample: 'Ancoats lounge chair',
  },
  {
    token: 't-base',
    px: '16 / 24',
    role: 'Body',
    display: false,
    sample:
      'Solid oiled oak, pegged joints, and a seat and back covered in Lancashire wool. It’s the chair we sit in at the back of the shop when it’s quiet.',
  },
  {
    token: 't-sm',
    px: '14 / 20',
    role: 'Captions, filter chips, demo bar',
    display: false,
    sample: 'Wipe with a damp cloth. Re-oil once a year with the oil we send you.',
  },
  {
    token: 't-xs',
    px: '12 / 16',
    role: 'Dimensions, photo credits',
    display: false,
    sample: '68 × 80 × 98 cm · 14 kg',
  },
] as const;

// Prices from DEMO_DATA.md section 3; the subtotal is basket scenario 1 in section 6.
const prices = [
  { name: 'Pennine sideboard', pence: 129000 },
  { name: 'Ancoats lounge chair', pence: 69500 },
  { name: 'Canal side table', pence: 18500 },
  { name: 'Oak serving board', pence: 3450 },
  { name: 'Mill stripe tea towels, pair', pence: 1800 },
];

const spaces = ['s-1', 's-2', 's-3', 's-4', 's-5', 's-6', 's-7', 's-8', 's-9', 's-10'];
const spacePx = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128];

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section className="sg-section" aria-labelledby={id}>
      <div className="sg-section__head">
        <h2 id={id}>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="sg-state">
      {children}
      <span className="sg-caption">{label}</span>
    </div>
  );
}

const chair = getProduct('ancoats-lounge-chair')!;
const chairPhoto = chair.images[0]!;

// Basket scenario 1 from DEMO_DATA.md section 6.
const basketLines = toLines(
  [
    { slug: 'ancoats-lounge-chair', quantity: 1 },
    { slug: 'fika-mug-set', quantity: 2 },
  ],
  catalogue.products.map((p) => ({ ...p, max: maxQuantity(p), image: p.images[0]! })),
).map(({ product, ...line }) => ({
  ...line,
  product: {
    slug: product.slug,
    name: product.name,
    pricePence: product.pricePence,
    max: product.max,
    image: product.image,
  },
}));

const cardStates = [
  { label: 'Default', slug: 'ancoats-lounge-chair' },
  { label: 'Hover: the second photo', slug: 'ancoats-lounge-chair', force: 'hover' },
  { label: 'Focus', slug: 'ancoats-lounge-chair', force: 'focus' },
  { label: 'Sold out', slug: 'hearth-candle-holders' },
  { label: 'Made to order', slug: 'lind-bench' },
] as const;

export default function StyleguidePage() {
  const hex = colourTokens();
  const v = (token: string): CSSProperties => ({ background: `var(--${token})` });

  return (
    <main id="main" className="container sg">
      <div className="sg__intro">
        <h1>Rowe &amp; Lind: the styleguide</h1>
        <p>
          Every token and base component of the demo store. Colours, sizes and spaces come from
          styles/tokens.css. Hover, pressed and focus states are shown here without the pointer.
        </p>
      </div>

      <Section
        id="palette"
        title="Palette"
        intro="White leads, with strong colour in a few places. Tomato is the one primary; pine and sun are used sparingly."
      >
        <ul className="sg-swatches sg-list">
          {palette.map((p) => (
            <li key={p.token} className="sg-swatch">
              <span className="sg-swatch__chip" style={v(p.token)} />
              <span>
                <code>--{p.token}</code>
                <br />
                <code>{hex[p.token]}</code>
                <br />
                <span className="sg-caption">{p.use}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="sg-scroll">
          <table className="sg-table">
            <caption>Contrast of every colour pair the store uses</caption>
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">Text on background</th>
                <th scope="col">Where</th>
                <th scope="col" className="num">
                  Ratio
                </th>
                <th scope="col" className="num">
                  Needs
                </th>
              </tr>
            </thead>
            <tbody>
              {colourPairs.map((p) => {
                const ratio = contrastRatio(hex[p.fg] ?? '', hex[p.bg] ?? '');
                return (
                  <tr key={`${p.fg}-${p.bg}-${p.where}`}>
                    <td>
                      <span
                        className="sg-pair"
                        style={{ color: `var(--${p.fg})`, background: `var(--${p.bg})` }}
                      >
                        Oiled oak
                      </span>
                    </td>
                    <td>
                      <code className="sg-code">
                        {p.fg} on {p.bg}
                      </code>
                    </td>
                    <td>{p.where}</td>
                    <td className="num">{ratio.toFixed(1)}:1</td>
                    <td className="num">{p.min}:1</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="type"
        title="Type"
        intro="Zilla Slab 600 for headings, like the painted signs on mill walls. Albert Sans for everything else."
      >
        <div className="sg-type">
          {typeSteps.map((s) => (
            <div key={s.token} className="sg-type__row">
              <span className="sg-caption">
                <code className="sg-code">--{s.token}</code> · {s.px} px
                <br />
                {s.display ? 'Zilla Slab 600' : 'Albert Sans'} · {s.role}
              </span>
              <span
                style={{
                  fontFamily: s.display ? 'var(--font-display)' : 'var(--font-text)',
                  fontWeight: s.display ? 'var(--w-semibold)' : 'var(--w-regular)',
                  fontSize: s.token === 't-2xl' ? 'var(--sg-hero-size)' : `var(--${s.token})`,
                  lineHeight:
                    s.token === 't-2xl' ? 'var(--sg-hero-lh)' : `var(--lh-${s.token.slice(2)})`,
                  textWrap: 'balance',
                }}
              >
                {s.sample}
              </span>
            </div>
          ))}
          <div className="sg-type__row">
            <span className="sg-caption">Zilla Slab 600 italic · pull quote only</span>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontWeight: 'var(--w-semibold)',
                fontSize: 'var(--t-lg)',
                lineHeight: 'var(--lh-lg)',
                textWrap: 'balance',
              }}
            >
              “If a chair needs a manual, I’ve made it wrong.”
            </span>
          </div>
          <div className="sg-type__row">
            <span className="sg-caption">Albert Sans weights</span>
            <span>
              <span style={{ fontWeight: 'var(--w-regular)' }}>Regular 400</span> ·{' '}
              <span style={{ fontWeight: 'var(--w-medium)' }}>Medium 500</span> ·{' '}
              <span style={{ fontWeight: 'var(--w-semibold)' }}>Semibold 600</span>
            </span>
          </div>
        </div>

        <div className="sg-figures">
          <table className="sg-table">
            <caption>Prices: Albert Sans 500, tabular numerals</caption>
            <tbody>
              {prices.map((p) => (
                <tr key={p.name}>
                  <th
                    scope="row"
                    style={{ fontWeight: 'var(--w-regular)', borderBottomColor: 'var(--rule)' }}
                  >
                    {p.name}
                  </th>
                  <td className="num" style={{ fontWeight: 'var(--w-medium)' }}>
                    {formatPrice(p.pence)}
                  </td>
                </tr>
              ))}
              <tr>
                <th scope="row" style={{ borderBottomColor: 'var(--rule)' }}>
                  Subtotal
                </th>
                <td className="num" style={{ fontWeight: 'var(--w-semibold)' }}>
                  {formatPrice(77100, 'always')}
                </td>
              </tr>
            </tbody>
          </table>
          <table className="sg-table">
            <caption>Dimensions in cm, W × D × H</caption>
            <tbody>
              <tr>
                <th
                  scope="row"
                  style={{ fontWeight: 'var(--w-regular)', borderBottomColor: 'var(--rule)' }}
                >
                  Lind bench
                </th>
                <td className="num">140 × 36 × 45</td>
              </tr>
              <tr>
                <th
                  scope="row"
                  style={{ fontWeight: 'var(--w-regular)', borderBottomColor: 'var(--rule)' }}
                >
                  Fika stool
                </th>
                <td className="num">34 × 34 × 70</td>
              </tr>
              <tr>
                <th
                  scope="row"
                  style={{ fontWeight: 'var(--w-regular)', borderBottomColor: 'var(--rule)' }}
                >
                  Pennine sideboard
                </th>
                <td className="num">160 × 45 × 78</td>
              </tr>
              <tr>
                <th
                  scope="row"
                  style={{ fontWeight: 'var(--w-regular)', borderBottomColor: 'var(--rule)' }}
                >
                  Weaver’s desk lamp
                </th>
                <td className="num">18 × 45 × 60</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="space"
        title="Spacing, radius and shadow"
        intro="A 4 px scale. Small radii only: buttons, inputs and chips at 4 px, cards and the drawer at 8 px. Photos have square corners."
      >
        <div className="sg-space">
          {spaces.map((s, i) => (
            <div key={s} className="sg-space__row">
              <code className="sg-code">--{s}</code>
              <span className="sg-caption num">{spacePx[i]} px</span>
              <span className="sg-space__bar" style={{ width: `var(--${s})` }} />
            </div>
          ))}
        </div>
        <div className="sg-boxes">
          <div className="sg-box" style={{ borderRadius: 'var(--r-sm)' }}>
            --r-sm · 4 px
          </div>
          <div className="sg-box" style={{ borderRadius: 'var(--r-md)' }}>
            --r-md · 8 px
          </div>
          <div className="sg-box" style={{ boxShadow: 'var(--shadow-1)' }}>
            --shadow-1 · card hover
          </div>
          <div
            className="sg-box"
            style={{ boxShadow: 'var(--shadow-2)', borderRadius: 'var(--r-md)' }}
          >
            --shadow-2 · basket drawer
          </div>
        </div>
      </Section>

      <Section
        id="buttons"
        title="Buttons"
        intro="Tomato for the main action on a page, the outlined button for everything else."
      >
        <h3 className="sg-sub">Primary</h3>
        <div className="sg-states">
          <State label="Default">
            <Button>Shop the living room</Button>
          </State>
          <State label="Hover">
            <Button force="hover">Shop the living room</Button>
          </State>
          <State label="Pressed">
            <Button force="active">Shop the living room</Button>
          </State>
          <State label="Focus">
            <Button force="focus">Shop the living room</Button>
          </State>
          <State label="Disabled">
            <Button disabled>Shop the living room</Button>
          </State>
        </div>
        <h3 className="sg-sub">Secondary</h3>
        <div className="sg-states">
          <State label="Default">
            <Button variant="secondary">Our story</Button>
          </State>
          <State label="Hover">
            <Button variant="secondary" force="hover">
              Our story
            </Button>
          </State>
          <State label="Pressed">
            <Button variant="secondary" force="active">
              Our story
            </Button>
          </State>
          <State label="Focus">
            <Button variant="secondary" force="focus">
              Our story
            </Button>
          </State>
          <State label="Disabled">
            <Button variant="secondary" disabled>
              Our story
            </Button>
          </State>
        </div>
        <h3 className="sg-sub">Add to basket</h3>
        <div className="sg-states sg-states--wide">
          <State label="Default">
            <Button block>
              <Icon name="shopping-bag" />
              Add to basket
            </Button>
          </State>
          <State label="Loading">
            <Button block status="loading">
              Adding
            </Button>
          </State>
          <State label="Added, shown for 2 seconds">
            <Button block status="added">
              Added to basket
            </Button>
          </State>
          <State label="Sold out: disabled, with text">
            <Button block disabled>
              Sold out
            </Button>
          </State>
          <State label="Demo checkout: disabled">
            <Button block disabled>
              Checkout is switched off in this demo store.
            </Button>
          </State>
        </div>
      </Section>

      <Section
        id="chips"
        title="Filter chips"
        intro="Toggle buttons for the material filter. Selected chips are filled with ink and carry aria-pressed."
      >
        <div className="sg-states">
          <State label="Default">
            <Chip label="Oak" pressed={false} />
          </State>
          <State label="Hover">
            <Chip label="Oak" pressed={false} force="hover" />
          </State>
          <State label="Selected">
            <Chip label="Ash" pressed />
          </State>
          <State label="Focus">
            <Chip label="Ash" pressed={false} force="focus" />
          </State>
          <State label="Disabled: no products">
            <Chip label="Steel" pressed={false} disabled />
          </State>
        </div>
      </Section>

      <Section
        id="fields"
        title="Select and input"
        intro="Native controls with a white fill, an ink-muted border and a label above."
      >
        <div className="sg-states sg-states--wide">
          {(['Default', 'Hover', 'Focus', 'Disabled'] as const).map((state) => (
            <State key={state} label={state}>
              <SelectField
                label="Sort by"
                defaultValue="newest"
                disabled={state === 'Disabled'}
                force={state === 'Hover' ? 'hover' : state === 'Focus' ? 'focus' : undefined}
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </SelectField>
            </State>
          ))}
        </div>
        <div className="sg-states sg-states--wide">
          <State label="Default">
            <TextField
              label="Letters from the mill, four times a year"
              type="email"
              placeholder="name@example.com"
            />
          </State>
          <State label="Hover">
            <TextField
              label="Letters from the mill, four times a year"
              type="email"
              placeholder="name@example.com"
              force="hover"
            />
          </State>
          <State label="Focus">
            <TextField
              label="Letters from the mill, four times a year"
              type="email"
              placeholder="name@example.com"
              force="focus"
            />
          </State>
          <State label="Disabled, as in the footer">
            <TextField
              label="Letters from the mill, four times a year"
              type="email"
              placeholder="name@example.com"
              hint="Sign-up is switched off in this demo."
              disabled
            />
          </State>
          <State label="Error">
            <TextField
              label="Letters from the mill, four times a year"
              type="email"
              defaultValue="kath@"
              error="Enter an email address, like name@example.com."
            />
          </State>
        </div>
      </Section>

      <Section
        id="status"
        title="Stock and maker"
        intro="Stock status is always written out; the colour and mark repeat it. Stamps mark where a piece was made."
      >
        <div className="sg-states">
          <State label="in_stock">
            <StockBadge stock="in_stock" />
          </State>
          <State label="low">
            <StockBadge stock="low" left={2} />
          </State>
          <State label="made_to_order">
            <StockBadge stock="made_to_order" leadTimeWeeks={6} />
          </State>
          <State label="sold_out">
            <StockBadge stock="sold_out" />
          </State>
        </div>
        <div className="sg-states">
          <State label="Lancashire">
            <MakerStamp place="Lancashire" />
          </State>
          <State label="Småland">
            <MakerStamp place="Småland" />
          </State>
          <State label="Manchester: made upstairs">
            <MakerStamp place="Manchester" />
          </State>
        </div>
      </Section>

      <Section
        id="shell"
        title="Demo bar and header"
        intro="Both demo bar texts take the same height. Below 1024 px the links move into the menu."
      >
        <div className="sg-frame">
          <div className="demo-bar">
            <DemoBarText variant="before" />
          </div>
          <div className="demo-bar">
            <DemoBarText variant="after" />
          </div>
          <BasketProvider products={[]}>
            <Header
              links={catalogue.categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name }))}
            />
          </BasketProvider>
        </div>
      </Section>

      <Section
        id="photos"
        title="Photo crops"
        intro="One product at each crop: 4:5 for cards, 1:1 for thumbnails, 3:2 for wide shots."
      >
        <div className="sg-crops">
          <State label="4:5">
            <Photo image={chairPhoto} crop="4x5" width={{ base: '100vw', md: '400px' }} />
          </State>
          <State label="1:1">
            <Photo image={chairPhoto} crop="1x1" width={{ base: '100vw', md: '400px' }} />
          </State>
          <State label="3:2">
            <Photo image={chairPhoto} crop="3x2" width={{ base: '100vw', md: '400px' }} />
          </State>
        </div>
      </Section>

      <Section id="cards" title="Product card" intro="The whole card is one link.">
        <div className="sg-cards">
          {cardStates.map((c) => (
            <State key={c.label} label={c.label}>
              <ProductCard
                product={getProduct(c.slug)!}
                force={'force' in c ? c.force : undefined}
              />
            </State>
          ))}
        </div>
      </Section>

      <Section
        id="tiles"
        title="Category tile"
        intro="The name sits on a white tab cut into the photo."
      >
        <div className="sg-crops">
          <State label="Default">
            <CategoryTile category={catalogue.categories[0]!} />
          </State>
          <State label="Hover">
            <CategoryTile category={catalogue.categories[1]!} force="hover" />
          </State>
          <State label="Focus">
            <CategoryTile category={catalogue.categories[2]!} force="focus" />
          </State>
        </div>
      </Section>

      <Section
        id="gallery"
        title="Product gallery"
        intro="First thumbnail selected. The second one shows hover, then focus."
      >
        <div className="sg-pairs">
          <Gallery images={chair.images} name={chair.name} force="hover" />
          <Gallery images={chair.images} name={chair.name} force="focus" />
        </div>
      </Section>

      <Section
        id="stepper"
        title="Quantity stepper"
        intro="Stops at one, and at ten or the stock that is left."
      >
        <div className="sg-states">
          <State label="Default">
            <Stepper value={2} max={10} name="Fika mugs, set of 4" />
          </State>
          <State label="Minimum reached">
            <Stepper value={1} max={10} name="Fika mugs, set of 4" />
          </State>
          <State label="Maximum reached">
            <Stepper value={10} max={10} name="Fika mugs, set of 4" />
          </State>
        </div>
      </Section>

      <Section
        id="basket"
        title="Basket drawer"
        intro="400 px wide on a desktop, the full screen on a phone."
      >
        <div className="sg-pairs">
          <State label="With items">
            <div className="sg-frame">
              <BasketPanel lines={basketLines} subtotal={subtotalPence(basketLines)} />
            </div>
          </State>
          <State label="Empty">
            <div className="sg-frame">
              <BasketPanel lines={[]} subtotal={0} />
            </div>
          </State>
        </div>
      </Section>

      <Section
        id="details"
        title="Details and map"
        intro="Details are set like a museum label, with the outside size drawn to scale."
      >
        <DetailsTable product={chair} />
        <YardMap />
      </Section>

      <Section
        id="carousel"
        title="Carousel"
        intro="Moves by swipe, keyboard or the two buttons. It never moves by itself."
      >
        <div className="sg-frame">
          <Carousel heading="New in the mill">
            {newest(8).map((p) => (
              <div key={p.slug} role="listitem" className="carousel__item">
                <ProductCard product={p} />
              </div>
            ))}
          </Carousel>
        </div>
      </Section>

      <Section
        id="skeleton"
        title="Product card skeleton"
        intro="Shown while a grid loads. Shaped like the card: a 4:5 photo, the name and the price."
      >
        <div className="sg-skeletons">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </Section>

      <Section
        id="icons"
        title="Icons"
        intro="The 12 Lucide icons the store uses, at 20 px, from one small sprite in the page."
      >
        <ul className="sg-icons sg-list">
          {(Object.keys(iconBodies) as IconName[]).map((name) => (
            <li key={name}>
              <Icon name={name} />
              <code className="sg-code">{name}</code>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
