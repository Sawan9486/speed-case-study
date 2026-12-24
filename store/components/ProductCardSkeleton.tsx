/** Loading placeholder shaped like a product card: 4:5 photo, name, price. */
export function ProductCardSkeleton() {
  return (
    <div className="card-skeleton" aria-hidden="true">
      <div className="card-skeleton__photo" />
      <div className="card-skeleton__line card-skeleton__line--name" />
      <div className="card-skeleton__line card-skeleton__line--price" />
    </div>
  );
}
