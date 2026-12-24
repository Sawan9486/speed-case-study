export type Stock = 'in_stock' | 'low' | 'made_to_order' | 'sold_out';

type Props = { stock: Stock; left?: number; leadTimeWeeks?: number };

/** Stock status as text first; the colour and mark only repeat it. */
export function StockBadge({ stock, left, leadTimeWeeks }: Props) {
  const text = {
    in_stock: 'In stock',
    low: left ? `Only ${left} left` : 'Low stock',
    made_to_order: leadTimeWeeks ? `Made to order: ${leadTimeWeeks}\u00a0weeks` : 'Made to order',
    sold_out: 'Sold out',
  }[stock];
  return <span className={`badge badge--${stock.replaceAll('_', '-')}`}>{text}</span>;
}
