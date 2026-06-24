import { useState } from "react";
import { useAppData } from "../data/AppDataContext";
import { THEME_LIST } from "../theme/themes";
import { searchBooks, type BookMetadata } from "../lib/metadata";
import { Cover } from "./Cover";
import type { ReadingStatus } from "../data/types";

interface Props {
  onDone: () => void;
}

export function AddBook({ onDone }: Props) {
  const { settings, addBook } = useAppData();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookMetadata[]>([]);
  const [searching, setSearching] = useState(false);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pageCount, setPageCount] = useState("");
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [genre, setGenre] = useState(settings.activeTheme);
  const [status, setStatus] = useState<ReadingStatus>("reading");
  const [saving, setSaving] = useState(false);

  const doSearch = async () => {
    setSearching(true);
    try {
      setResults(await searchBooks(query));
    } finally {
      setSearching(false);
    }
  };

  const pick = (m: BookMetadata) => {
    setTitle(m.title);
    setAuthor(m.author);
    setPageCount(m.pageCount ? String(m.pageCount) : "");
    setCoverUrl(m.coverUrl);
    setResults([]);
    setQuery("");
  };

  const save = async () => {
    if (!title.trim()) return;
    setSaving(true);
    const today = new Date().toISOString().slice(0, 10);
    try {
      await addBook({
        title: title.trim(),
        author: author.trim(),
        pageCount: pageCount ? parseInt(pageCount, 10) : null,
        coverUrl,
        genre,
        status,
        dateFinished: status === "finished" ? today : null,
        dateStarted: status === "reading" || status === "finished" ? today : null,
      });
      onDone();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="screen">
      <button className="back-btn" onClick={onDone}>
        <i className="ti ti-arrow-left" /> Zpět
      </button>
      <div className="title-row">
        <h1>Přidat knihu</h1>
      </div>

      <div className="card">
        <label>Vyhledat (název, autor nebo ISBN)</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            className="field"
            value={query}
            placeholder="např. Pán prstenů"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") doSearch();
            }}
          />
          <button className="btn" onClick={doSearch} disabled={searching || !query.trim()}>
            <i className="ti ti-search" />
          </button>
        </div>
        {searching && <p className="muted">Hledám…</p>}
        {results.map((m, i) => (
          <div className="search-result" key={i} onClick={() => pick(m)}>
            <Cover url={m.coverUrl} alt={m.title} />
            <div className="list-item__main">
              <div className="list-item__title">{m.title}</div>
              <div className="list-item__sub">
                {m.author || "neznámý autor"}
                {m.pageCount ? ` · ${m.pageCount} s.` : ""}
              </div>
            </div>
          </div>
        ))}
        <p className="muted">
          U českých vydání bývají výsledky neúplné – klidně vyplň údaje ručně níže.
        </p>
      </div>

      <div className="card">
        <label>Název *</label>
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />

        <label>Autor</label>
        <input className="field" value={author} onChange={(e) => setAuthor(e.target.value)} />

        <label>Počet stran</label>
        <input
          className="field"
          type="number"
          inputMode="numeric"
          value={pageCount}
          onChange={(e) => setPageCount(e.target.value)}
        />

        <label>Žánr (vzhled hřbetu)</label>
        <select className="field" value={genre} onChange={(e) => setGenre(e.target.value)}>
          {THEME_LIST.map((t) => (
            <option key={t.key} value={t.key}>
              {t.name}
            </option>
          ))}
        </select>

        <label>Stav</label>
        <select
          className="field"
          value={status}
          onChange={(e) => setStatus(e.target.value as ReadingStatus)}
        >
          <option value="want">Chci si přečíst</option>
          <option value="reading">Právě čtu</option>
          <option value="finished">Přečteno</option>
        </select>

        <div className="row-actions">
          <button className="btn btn--primary btn--block" onClick={save} disabled={saving || !title.trim()}>
            <i className="ti ti-check" /> Uložit knihu
          </button>
        </div>
      </div>
    </div>
  );
}
