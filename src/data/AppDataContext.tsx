import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import type { AppData, Book, NewBookInput, ReadingYear, Settings } from "./types";
import { DEFAULT_SETTINGS } from "./types";
import type { Repository } from "./repository";
import { LocalRepository } from "./localRepository";
import { SupabaseRepository } from "./supabaseRepository";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

type Mode = "local" | "cloud";

export interface AppContextValue {
  mode: Mode;
  loading: boolean;
  error: string | null;
  books: Book[];
  years: ReadingYear[];
  settings: Settings;

  authReady: boolean;
  session: Session | null;
  email: string | null;
  signInPassword: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signInMagic: (email: string) => Promise<string | null>;
  signOut: () => Promise<void>;

  addBook: (input: NewBookInput) => Promise<Book>;
  updateBook: (id: string, patch: Partial<Book>) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  addNote: (bookId: string, body: string, page: number | null) => Promise<void>;
  deleteNote: (bookId: string, noteId: string) => Promise<void>;
  setTheme: (key: string) => Promise<void>;
  setDisplayName: (name: string) => Promise<void>;
  setGoal: (year: number, targetBooks: number | null, targetPages: number | null) => Promise<void>;
  exportData: () => AppData;
  importData: (data: AppData) => Promise<void>;
}

const AppDataContext = createContext<AppContextValue | null>(null);

const MODE: Mode = isSupabaseConfigured ? "cloud" : "local";

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(MODE === "local");
  const [data, setData] = useState<AppData>({
    books: [],
    years: [],
    settings: { ...DEFAULT_SETTINGS },
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const repoRef = useRef<Repository | null>(null);

  useEffect(() => {
    if (MODE !== "cloud" || !supabase) return;
    supabase.auth.getSession().then(({ data: d }) => {
      setSession(d.session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const repo = useMemo<Repository | null>(() => {
    if (MODE === "cloud") {
      if (session && supabase) return new SupabaseRepository(supabase, session.user.id);
      return null;
    }
    return new LocalRepository();
  }, [session]);

  useEffect(() => {
    repoRef.current = repo;
    if (!repo) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    repo
      .loadAll()
      .then((d) => {
        if (active) {
          setData(d);
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : "Chyba načtení dat");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repo]);

  const refresh = useCallback(async () => {
    const r = repoRef.current;
    if (!r) return;
    const d = await r.loadAll();
    setData(d);
  }, []);

  const run = useCallback(
    async <T,>(op: (r: Repository) => Promise<T>): Promise<T> => {
      const r = repoRef.current;
      if (!r) throw new Error("Úložiště není připravené");
      try {
        const result = await op(r);
        await refresh();
        return result;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Akce selhala");
        throw e;
      }
    },
    [refresh],
  );

  const value: AppContextValue = {
    mode: MODE,
    loading,
    error,
    books: data.books,
    years: data.years,
    settings: data.settings,

    authReady,
    session,
    email: session?.user.email ?? null,

    signInPassword: async (em, pw) => {
      if (!supabase) return "Cloud není nakonfigurovaný";
      const { error: e } = await supabase.auth.signInWithPassword({ email: em, password: pw });
      return e?.message ?? null;
    },
    signUp: async (em, pw) => {
      if (!supabase) return "Cloud není nakonfigurovaný";
      const { error: e } = await supabase.auth.signUp({ email: em, password: pw });
      return e?.message ?? null;
    },
    signInMagic: async (em) => {
      if (!supabase) return "Cloud není nakonfigurovaný";
      const { error: e } = await supabase.auth.signInWithOtp({ email: em });
      return e?.message ?? null;
    },
    signOut: async () => {
      if (supabase) await supabase.auth.signOut();
    },

    addBook: (input) => run((r) => r.addBook(input)),
    updateBook: async (id, patch) => {
      await run((r) => r.updateBook(id, patch));
    },
    deleteBook: async (id) => {
      await run((r) => r.deleteBook(id));
    },
    addNote: async (bookId, body, page) => {
      await run((r) => r.addNote(bookId, body, page));
    },
    deleteNote: async (bookId, noteId) => {
      await run((r) => r.deleteNote(bookId, noteId));
    },
    setTheme: async (key) => {
      await run((r) => r.saveSettings({ ...data.settings, activeTheme: key }));
    },
    setDisplayName: async (name) => {
      await run((r) => r.saveSettings({ ...data.settings, displayName: name }));
    },
    setGoal: async (year, targetBooks, targetPages) => {
      await run((r) => r.saveYear({ year, targetBooks, targetPages }));
    },
    exportData: () => data,
    importData: async (incoming) => {
      await run((r) => r.replaceAll(incoming));
    },
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData musí být uvnitř AppDataProvider");
  return ctx;
}
