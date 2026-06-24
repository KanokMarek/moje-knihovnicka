interface Props {
  value: number | null;
  onChange?: (value: number | null) => void;
  size?: number;
}

export function StarRating({ value, onChange, size = 22 }: Props) {
  const v = value ?? 0;
  const readOnly = !onChange;

  return (
    <span className="stars" style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= v;
        const star = (
          <span className={filled ? undefined : "star-empty"}>{filled ? "★" : "☆"}</span>
        );
        if (readOnly) return <span key={i}>{star}</span>;
        return (
          <button
            key={i}
            type="button"
            aria-label={`${i} z 5`}
            onClick={() => onChange?.(value === i ? null : i)}
          >
            {star}
          </button>
        );
      })}
    </span>
  );
}
