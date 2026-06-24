import type { Book } from "./types";

export function yearOf(isoDate: string | null): number | null {
  if (!isoDate) return null;
  const d = new Date(isoDate);
  return Number.isNaN(d.getTime()) ? null : d.getFullYear();
}

/** Knihy dokončené v daném roce (řazené od nejnovější). */
export function finishedInYear(books: Book[], year: number): Book[] {
  return books
    .filter((b) => b.status === "finished" && yearOf(b.dateFinished) === year)
    .sort((a, b) => (b.dateFinished ?? "").localeCompare(a.dateFinished ?? ""));
}

export function pagesInYear(books: Book[], year: number): number {
  return finishedInYear(books, year).reduce((sum, b) => sum + (b.pageCount ?? 0), 0);
}

export function booksCurrentlyReading(books: Book[]): Book[] {
  return books.filter((b) => b.status === "reading");
}

/** Roky, ke kterým existují data – plus aktuální rok, vždy alespoň jeden. */
export function availableYears(books: Book[], currentYear: number): number[] {
  const set = new Set<number>([currentYear]);
  for (const b of books) {
    const y = yearOf(b.dateFinished);
    if (y) set.add(y);
  }
  return [...set].sort((a, b) => b - a);
}

export function progressPercent(book: Book): number {
  if (!book.pageCount || book.pageCount <= 0) return 0;
  return Math.min(100, Math.round((book.currentPage / book.pageCount) * 100));
}

/** Počet dokončených knih po měsících v roce (index 0 = leden). */
export function booksPerMonth(books: Book[], year: number): number[] {
  const months = new Array(12).fill(0) as number[];
  for (const b of finishedInYear(books, year)) {
    if (!b.dateFinished) continue;
    const m = new Date(b.dateFinished).getMonth();
    months[m] += 1;
  }
  return months;
}
