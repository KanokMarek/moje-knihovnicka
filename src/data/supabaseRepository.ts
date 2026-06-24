import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppData, Book, NewBookInput, Note, ReadingYear, Settings } from "./types";
import { DEFAULT_SETTINGS } from "./types";
import { buildBook, type Repository } from "./repository";
import { uuid, nowIso } from "../lib/id";

interface BookRow {
  id: string;
  title: string;
  author: string;
  cover_url: string | null;
  page_count: number | null;
  genre: string;
  rating: number | null;
  review: string | null;
  favorite: boolean;
  status: Book["status"];
  current_page: number;
  date_started: string | null;
  date_finished: string | null;
  created_at: string;
  updated_at: string;
}

interface NoteRow {
  id: string;
  book_id: string;
  body: string;
  page: number | null;
  created_at: string;
}

function rowToBook(row: BookRow, notes: Note[]): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    coverUrl: row.cover_url,
    pageCount: row.page_count,
    genre: row.genre,
    rating: row.rating,
    review: row.review,
    favorite: row.favorite,
    status: row.status,
    currentPage: row.current_page,
    dateStarted: row.date_started,
    dateFinished: row.date_finished,
    notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function bookToRow(book: Book, userId: string): BookRow & { user_id: string } {
  return {
    id: book.id,
    user_id: userId,
    title: book.title,
    author: book.author,
    cover_url: book.coverUrl,
    page_count: book.pageCount,
    genre: book.genre,
    rating: book.rating,
    review: book.review,
    favorite: book.favorite,
    status: book.status,
    current_page: book.currentPage,
    date_started: book.dateStarted,
    date_finished: book.dateFinished,
    created_at: book.createdAt,
    updated_at: book.updatedAt,
  };
}

/** Datová vrstva pro cloudový režim – Supabase Postgres + RLS na uživatele. */
export class SupabaseRepository implements Repository {
  constructor(
    private readonly client: SupabaseClient,
    private readonly userId: string,
  ) {}

  async loadAll(): Promise<AppData> {
    const [booksRes, notesRes, yearsRes, profileRes] = await Promise.all([
      this.client.from("books").select("*").order("created_at", { ascending: true }),
      this.client.from("notes").select("*").order("created_at", { ascending: true }),
      this.client.from("reading_years").select("*"),
      this.client.from("profiles").select("*").eq("user_id", this.userId).maybeSingle(),
    ]);

    if (booksRes.error) throw booksRes.error;

    const notesByBook = new Map<string, Note[]>();
    for (const n of (notesRes.data as NoteRow[] | null) ?? []) {
      const note: Note = { id: n.id, body: n.body, page: n.page, createdAt: n.created_at };
      const list = notesByBook.get(n.book_id) ?? [];
      list.push(note);
      notesByBook.set(n.book_id, list);
    }

    const books = ((booksRes.data as BookRow[] | null) ?? []).map((row) =>
      rowToBook(row, notesByBook.get(row.id) ?? []),
    );

    const years: ReadingYear[] = ((yearsRes.data as
      | { year: number; target_books: number | null; target_pages: number | null }[]
      | null) ?? []).map((y) => ({
      year: y.year,
      targetBooks: y.target_books,
      targetPages: y.target_pages,
    }));

    const profile = profileRes.data as
      | { active_theme: string | null; display_name: string | null }
      | null;
    const settings: Settings = {
      activeTheme: profile?.active_theme ?? DEFAULT_SETTINGS.activeTheme,
      displayName: profile?.display_name ?? DEFAULT_SETTINGS.displayName,
    };

    return { books, years, settings };
  }

  async addBook(input: NewBookInput): Promise<Book> {
    const book = buildBook(input);
    const { error } = await this.client.from("books").insert(bookToRow(book, this.userId));
    if (error) throw error;
    return book;
  }

  async updateBook(id: string, patch: Partial<Book>): Promise<Book> {
    const updatedAt = nowIso();
    const row: Record<string, unknown> = { updated_at: updatedAt };
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.author !== undefined) row.author = patch.author;
    if (patch.coverUrl !== undefined) row.cover_url = patch.coverUrl;
    if (patch.pageCount !== undefined) row.page_count = patch.pageCount;
    if (patch.genre !== undefined) row.genre = patch.genre;
    if (patch.rating !== undefined) row.rating = patch.rating;
    if (patch.review !== undefined) row.review = patch.review;
    if (patch.favorite !== undefined) row.favorite = patch.favorite;
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.currentPage !== undefined) row.current_page = patch.currentPage;
    if (patch.dateStarted !== undefined) row.date_started = patch.dateStarted;
    if (patch.dateFinished !== undefined) row.date_finished = patch.dateFinished;

    const { data, error } = await this.client
      .from("books")
      .update(row)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;

    const notesRes = await this.client.from("notes").select("*").eq("book_id", id);
    const notes: Note[] = ((notesRes.data as NoteRow[] | null) ?? []).map((n) => ({
      id: n.id,
      body: n.body,
      page: n.page,
      createdAt: n.created_at,
    }));
    return rowToBook(data as BookRow, notes);
  }

  async deleteBook(id: string): Promise<void> {
    const { error } = await this.client.from("books").delete().eq("id", id);
    if (error) throw error;
  }

  async addNote(bookId: string, body: string, page: number | null): Promise<Note> {
    const note: Note = { id: uuid(), body, page, createdAt: nowIso() };
    const { error } = await this.client.from("notes").insert({
      id: note.id,
      user_id: this.userId,
      book_id: bookId,
      body: note.body,
      page: note.page,
      created_at: note.createdAt,
    });
    if (error) throw error;
    return note;
  }

  async deleteNote(_bookId: string, noteId: string): Promise<void> {
    const { error } = await this.client.from("notes").delete().eq("id", noteId);
    if (error) throw error;
  }

  async saveSettings(settings: Settings): Promise<Settings> {
    const { error } = await this.client.from("profiles").upsert({
      user_id: this.userId,
      active_theme: settings.activeTheme,
      display_name: settings.displayName,
    });
    if (error) throw error;
    return settings;
  }

  async saveYear(year: ReadingYear): Promise<ReadingYear> {
    const { error } = await this.client.from("reading_years").upsert({
      user_id: this.userId,
      year: year.year,
      target_books: year.targetBooks,
      target_pages: year.targetPages,
    });
    if (error) throw error;
    return year;
  }

  async replaceAll(data: AppData): Promise<void> {
    await this.client.from("notes").delete().eq("user_id", this.userId);
    await this.client.from("books").delete().eq("user_id", this.userId);
    for (const book of data.books) {
      await this.client.from("books").insert(bookToRow(book, this.userId));
      if (book.notes.length > 0) {
        await this.client.from("notes").insert(
          book.notes.map((n) => ({
            id: n.id,
            user_id: this.userId,
            book_id: book.id,
            body: n.body,
            page: n.page,
            created_at: n.createdAt,
          })),
        );
      }
    }
    await this.saveSettings(data.settings);
    for (const y of data.years) await this.saveYear(y);
  }
}
