export type ReadingStatus = "want" | "reading" | "finished" | "abandoned";

export interface Note {
  id: string;
  body: string;
  page: number | null;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string | null;
  pageCount: number | null;
  /** Klíč žánru – odpovídá motivu v src/theme/themes.ts (např. "fantasy"). */
  genre: string;
  rating: number | null; // 0–5, po půl hvězdičce
  review: string | null;
  favorite: boolean;
  status: ReadingStatus;
  currentPage: number;
  dateStarted: string | null; // ISO datum
  dateFinished: string | null; // ISO datum – určuje rok, do kterého se kniha počítá
  notes: Note[];
  createdAt: string;
  updatedAt: string;
}

export type NewBookInput = Pick<
  Book,
  "title" | "author" | "coverUrl" | "pageCount" | "genre"
> &
  Partial<Pick<Book, "status" | "rating" | "review" | "favorite" | "currentPage" | "dateStarted" | "dateFinished">>;

export interface ReadingYear {
  year: number;
  targetBooks: number | null;
  targetPages: number | null;
}

export interface Settings {
  activeTheme: string;
  displayName: string;
}

export interface AppData {
  books: Book[];
  years: ReadingYear[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  activeTheme: "fantasy",
  displayName: "",
};
