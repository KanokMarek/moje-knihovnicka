import { useMemo, useState } from "react";
import { useAppData } from "../data/AppDataContext";
import { StarRating } from "./StarRating";
import { Cover } from "./Cover";
import type { Book, ReadingStatus } from "../data/types";

interface Props {
  onOpenBook: (id: string) => void;
  onAdd: () => void;
}

const GROUPS: { status: ReadingStatus; label: string }[] = [
  { status: "reading", label: "Právě čtu" },
  { status: "want", label: "Chci si přečíst" },
  { status: "finished", label: "Přečteno" },
  { status: "abandoned", label: "Nedočteno" },
];

export function Library({ onOpenBook, onAdd }: Props) {
  const { books } = useAppData();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(needle) || b.author.toLowerCase().includes(needle),
    );
  }, [books, q]);

  const item = (b: Book) => (
    <div className="list-item" key={b.id} onClick={() => onOpenBook(b.id)}>
      <Cover url={b.coverUrl} alt={b.title} />
      <div className="list-item__main">
        <div className="list-item__title">{b.title}</div>
        <div className="list-item__sub">{b.author || "neznámý autor"}</div>
        {b.rating ? <StarRating value={b.rating} size={14} /> : null}
      </div>
      <i className="ti ti-chevron-right" style={{ opacity: 0.5 }} />
    </div>
  );

  return (
    <div className="screen">
      <div className="title-row">
        <h1>Moje knihy</h1>
      </div>

      <input
        className="field"
        placeholder="Hledat v knihovně…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {books.length === 0 && (
        <div className="card center" style={{ marginTop: 16 }}>
          <p className="muted">Knihovna je zatím prázdná.</p>
          <button className="btn btn--primary" onClick={onAdd}>
            <i className="ti ti-plus" /> Přidat první knihu
          </button>
        </div>
      )}

      {GROUPS.map((g) => {
        const list = filtered.filter((b) => b.status === g.status);
        if (list.length === 0) return null;
        return (
          <div key={g.status}>
            <div className="section-title">
              {g.label} ({list.length})
            </div>
            {list.map(item)}
          </div>
        );
      })}
    </div>
  );
}
