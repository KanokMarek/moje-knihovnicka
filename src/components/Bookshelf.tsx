import { useMemo, useState } from "react";
import { useAppData } from "../data/AppDataContext";
import { getTheme } from "../theme/themes";
import { spineColor } from "../theme/vars";
import {
  availableYears,
  booksCurrentlyReading,
  finishedInYear,
  pagesInYear,
  progressPercent,
} from "../data/stats";
import type { Book } from "../data/types";

function spineHeight(pages: number | null): number {
  if (!pages) return 92;
  const clamped = Math.max(60, Math.min(950, pages));
  return Math.round(64 + ((clamped - 60) / (950 - 60)) * 86);
}

function spineWidth(pages: number | null): number {
  if (!pages) return 26;
  const clamped = Math.max(60, Math.min(950, pages));
  return Math.round(22 + ((clamped - 60) / (950 - 60)) * 10);
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

interface Props {
  onOpenBook: (id: string) => void;
}

export function Bookshelf({ onOpenBook }: Props) {
  const { books, settings } = useAppData();
  const theme = getTheme(settings.activeTheme);
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState<number>(thisYear);

  const years = useMemo(() => availableYears(books, thisYear), [books, thisYear]);
  const finished = useMemo(() => finishedInYear(books, year), [books, year]);
  const pages = useMemo(() => pagesInYear(books, year), [books, year]);
  const reading = useMemo(() => booksCurrentlyReading(books), [books]);

  const idx = years.indexOf(year);
  const rows = chunk(finished, 6);

  const renderSpine = (book: Book, globalIndex: number) => (
    <div
      key={book.id}
      className="spine"
      style={{
        height: spineHeight(book.pageCount),
        width: spineWidth(book.pageCount),
        background: spineColor(theme, globalIndex),
      }}
      onClick={() => onOpenBook(book.id)}
      title={`${book.title} – ${book.author}`}
    >
      <span className="spine__title">{book.title}</span>
    </div>
  );

  let counter = 0;

  return (
    <div className="screen">
      <div className="title-row">
        <h1>{settings.displayName ? `Knihovnička – ${settings.displayName}` : "Moje knihovnička"}</h1>
        <div className="plate year-switch">
          <button
            aria-label="Předchozí rok"
            disabled={idx >= years.length - 1}
            onClick={() => setYear(years[idx + 1])}
          >
            ‹
          </button>
          <span>{year}</span>
          <button
            aria-label="Další rok"
            disabled={idx <= 0}
            onClick={() => setYear(years[idx - 1])}
          >
            ›
          </button>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat__num">{finished.length}</div>
          <div className="stat__label">knih{year === thisYear ? " letos" : ""}</div>
        </div>
        <div className="stat">
          <div className="stat__num">{pages.toLocaleString("cs-CZ")}</div>
          <div className="stat__label">stran{year === thisYear ? " letos" : ""}</div>
        </div>
      </div>

      <div className="shelf">
        {finished.length === 0 && (
          <div className="shelf__empty">
            Zatím prázdná polička pro rok {year}.
            <br />
            Až dočteš knihu, přibude sem její hřbet. 🌱
          </div>
        )}
        {rows.map((rowBooks, r) => (
          <div className="shelf__row" key={r}>
            {rowBooks.map((b) => renderSpine(b, counter++))}
            {r === rows.length - 1 && <div className="plant" aria-hidden="true" />}
          </div>
        ))}

        {reading.length > 0 && (
          <div className="shelf__row">
            {reading.slice(0, 1).map((b) => (
              <div key={b.id} style={{ display: "flex", alignItems: "center" }}>
                <div
                  className="shelf__flat"
                  style={{ background: spineColor(theme, 3) }}
                  onClick={() => onOpenBook(b.id)}
                >
                  <span className="shelf__flat-ribbon" style={{ right: 14 }} />
                </div>
                <span className="shelf__label">
                  právě čtu · {progressPercent(b)} %
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
