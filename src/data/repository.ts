import type { AppData, Book, NewBookInput, Note, ReadingYear, Settings } from "./types";
import { uuid, nowIso } from "../lib/id";

export interface Repository {
  loadAll(): Promise<AppData>;
  addBook(input: NewBookInput): Promise<Book>;
  updateBook(id: string, patch: Partial<Book>): Promise<Book>;
  deleteBook(id: string): Promise<void>;
  addNote(bookId: string, body: string, page: number | null): Promise<Note>;
  deleteNote(bookId: string, noteId: string): Promise<void>;
  saveSettings(settings: Settings): Promise<Settings>;
  saveYear(year: ReadingYear): Promise<ReadingYear>;
  replaceAll(data: AppData): Promise<void>;
}

/** Vytvoří kompletní Book ze vstupu z formuláře. */
export function buildBook(input: NewBookInput): Book {
  const ts = nowIso();
  return {
    id: uuid(),
    title: input.title,
    author: input.author,
    coverUrl: input.coverUrl ?? null,
    pageCount: input.pageCount ?? null,
    genre: input.genre,
    rating: input.rating ?? null,
    review: input.review ?? null,
    favorite: input.favorite ?? false,
    status: input.status ?? "want",
    currentPage: input.currentPage ?? 0,
    dateStarted: input.dateStarted ?? null,
    dateFinished: input.dateFinished ?? null,
    notes: [],
    createdAt: ts,
    updatedAt: ts,
  };
}
