interface Props {
  url: string | null;
  alt: string;
  className?: string;
}

export function Cover({ url, alt, className = "cover" }: Props) {
  if (url) {
    return <img className={className} src={url} alt={alt} loading="lazy" />;
  }
  return (
    <div className={`${className} cover--ph`} aria-hidden="true">
      <i className="ti ti-book-2" />
    </div>
  );
}
