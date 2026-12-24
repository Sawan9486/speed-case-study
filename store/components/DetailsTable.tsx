import type { Product } from '@/content/schema';
import { DimensionDrawing } from './DimensionDrawing';
import { Icon } from './Icon';

/** The product details, set like a museum label. */
export function DetailsTable({ product: p }: { product: Product }) {
  return (
    <div className="label">
      <table>
        <caption className="visually-hidden">Details of the {p.name}</caption>
        <tbody>
          <tr>
            <th scope="row">Material</th>
            <td>{p.material.charAt(0).toUpperCase() + p.material.slice(1)}</td>
          </tr>
          <tr>
            <th scope="row">Made by</th>
            <td>{p.maker === 'Manchester workshop' ? p.maker : `Makers in ${p.maker}`}</td>
          </tr>
          <tr>
            <th scope="row">Size in cm</th>
            <td className="num">{p.sizeLabel}</td>
          </tr>
          {p.weightKg !== null && (
            <tr>
              <th scope="row">Weight</th>
              <td className="num">{p.weightKg} kg</td>
            </tr>
          )}
          <tr>
            <th scope="row">Care</th>
            <td>{p.care}</td>
          </tr>
        </tbody>
      </table>
      {p.dimensionsCm && (
        <figure className="label__drawing">
          <DimensionDrawing {...p.dimensionsCm} round={p.round} />
          <figcaption>
            <Icon name="ruler" />
            The space it takes up, in cm
          </figcaption>
        </figure>
      )}
    </div>
  );
}
