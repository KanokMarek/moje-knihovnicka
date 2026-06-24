export interface BookMetadata {
  title: string;
  author: string;
  coverUrl: string | null;
  pageCount: number | null;
  isbn: string | null;
}

interface OpenLibraryDoc {
  title?: string;
  author_name?: string[];
  cover_i?: number;
  number_of_pages_median?: number;
  isbn?: string[];
}

interface GoogleVolume {
  volumeInfo?: {
    title?: string;
    authors?: string[];
    pageCount?: number;
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    industryIdentifiers?: { type: string; identifier: string }[];
  };
}

function httpsCover(url: string | undefined): string | null {
  if (!url) return null;
  return url.replace(/^http:\/\//, "https://");
}

/**
 * Vyhledá knihy podle textu (název / autor / ISBN). Open Library jako primární,
 * Google Books jako fallback. České tituly bývají v obou databázích děravé –
 * proto je ruční zadání vždy plnohodnotná alternativa.
 */
export async function searchBooks(query: string): Promise<BookMetadata[]> {
  const q = query.trim();
  if (!q) return [];

  try {
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=8&fields=title,author_name,cover_i,number_of_pages_median,isbn`,
    );
    if (res.ok) {
      const data = (await res.json()) as { docs?: OpenLibraryDoc[] };
      const results = (data.docs ?? [])
        .filter((d) => d.title)
        .map<BookMetadata>((d) => ({
          title: d.title as string,
          author: d.author_name?.join(", ") ?? "",
          coverUrl: d.cover_i
            ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
            : null,
          pageCount: d.number_of_pages_median ?? null,
          isbn: d.isbn?.[0] ?? null,
        }));
      if (results.length > 0) return results;
    }
  } catch {
    // přejdeme na Google Books
  }

  try {
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=8`,
    );
    if (res.ok) {
      const data = (await res.json()) as { items?: GoogleVolume[] };
      return (data.items ?? [])
        .filter((v) => v.volumeInfo?.title)
        .map<BookMetadata>((v) => {
          const info = v.volumeInfo!;
          const isbn =
            info.industryIdentifiers?.find((i) => i.type === "ISBN_13")?.identifier ??
            info.industryIdentifiers?.[0]?.identifier ??
            null;
          return {
            title: info.title as string,
            author: info.authors?.join(", ") ?? "",
            coverUrl: httpsCover(info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail),
            pageCount: info.pageCount ?? null,
            isbn,
          };
        });
    }
  } catch {
    // bez sítě – uživatel zadá ručně
  }

  return [];
}
