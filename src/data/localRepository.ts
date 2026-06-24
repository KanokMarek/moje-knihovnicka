import type { AppData, Book, NewBookInput, Note, ReadingYear, Settings } from "./types";
import { DEFAULT_SETTINGS } from "./types";
import { buildBook, type Repository } from "./repository";
import { uuid, nowIso } from "../lib/id";

const STORAGE_KEY = "moje-knihovnicka:v1";

function emptyData(): AppData {
  return { books: [], years: [], settings: { ...DEFAULT_SETTINGS } };
}

function read(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      books: parsed.books ?? [],
      years: parsed.years ?? [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return emptyData();
  }
}

function write(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Datová vrstva pro lokální režim – vše v localStorage na zařízení. */
export class LocalRepository implements Repository {
  async loadAll(): Promise<AppData> {
    return read();
  }

  async addBook(input: NewBookInput): Promise<Book> {
    const data = read();
    const book = buildBook(input);
    data.books.push(book);
    write(data);
    return book;
  }

  async updateBook(id: string, patch: Partial<Book>): Promise<Book> {
    const data = read();
    const idx = data.books.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error("Kniha nenalezena");
    const updated: Book = { ...data.books[idx], ...patch, id, updatedAt: nowIso() };
    data.books[idx] = updated;
    write(data);
    return updated;
  }

  async deleteBook(id: string): Promise<void> {
    const data = read();
    data.books = data.books.filter((b) => b.id !== id);
    write(data);
  }

  async addNote(bookId: string, body: string, page: number | null): Promise<Note> {
    const data = read();
    const book = data.books.find((b) => b.id === bookId);
    if (!book) throw new Error("Kniha nenalezena");
    const note: Note = { id: uuid(), body, page, createdAt: nowIso() };
    book.notes.push(note);
    book.updatedAt = nowIso();
    write(data);
    return note;
  }

  async deleteNote(bookId: string, noteId: string): Promise<void> {
    const data = read();
    const book = data.books.find((b) => b.id === bookId);
    if (!book) return;
    book.notes = book.notes.filter((n) => n.id !== noteId);
    book.updatedAt = nowIso();
    write(data);
  }

  async saveSettings(settings: Settings): Promise<Settings> {
    const data = read();
    data.settings = settings;
    write(data);
    return settings;
  }

  async saveYear(year: ReadingYear): Promise<ReadingYear> {
    const data = read();
    const idx = data.years.findIndex((y) => y.year === year.year);
    if (idx === -1) data.years.push(year);
    else data.years[idx] = year;
    write(data);
    return year;
  }

  async replaceAll(data: AppData): Promise<void> {
    write({
      books: data.books ?? [],
      years: data.years ?? [],
      settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
    });
  }
}
