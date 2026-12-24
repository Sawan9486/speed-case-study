type Props = { place: 'Lancashire' | 'Småland' | 'Manchester' };

/** The pine-green maker stamp (DESIGN.md B.6). */
export function MakerStamp({ place }: Props) {
  return (
    <span className="stamp">
      <span className="stamp__small">Made in</span>
      {place}
    </span>
  );
}
