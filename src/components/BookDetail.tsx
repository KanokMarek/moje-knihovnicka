import { useState } from "react";
import { useAppData } from "../data/AppDataContext";
import { THEME_LIST } from "../theme/themes";
import { StarRating } from "./StarRating";
import { Cover } from "./Cover";
import type { ReadingStatus } from "../data/types";

interface Props {
  bookId: string;
  onBack: () => void;
}

const STATUS_LABEL: Record<ReadingStatus, string> = {
  want: "Chci si přečíst",
  reading: "Právě čtu",
  finished: "Přečteno",
  abandoned: "Nedočteno",
};

export function BookDetail({ bookId, onBack }: Props) {
  const { books, updateBook, deleteBook, addNote, deleteNote } = useAppData();
  const book = books.find((b) => b.id === bookId);

  const [review, setReview] = useState(book?.review ?? "");
  const [noteBody, setNoteBody] = useState("");
  const [notePage, setNotePage] = useState("");

  if (!book) {
    return (
      <div className="screen">
        <button className="back-btn" onClick={onBack}>
          <i className="ti ti-arrow-left" /> Zpět
        </button>
        <p className="muted">Kniha nenalezena.</p>
      </div>
    );
  }

  const changeStatus = (status: ReadingStatus) => {
    const patch: Partial<typeof book> = { status };
    if (status === "finished" && !book.dateFinished) {
      patch.dateFinished = new Date().toISOString().slice(0, 10);
    }
    void updateBook(book.id, patch);
  };

  const remove = () => {
    if (confirm(`Opravdu smazat „${book.title}"?`)) {
      void deleteBook(book.id);
      onBack();
    }
  };

  const submitNote = () => {
    if (!noteBody.trim()) return;
    void addNote(book.id, noteBody.trim(), notePage ? parseInt(notePage, 10) : null);
    setNoteBody("");
    setNotePage("");
  };

  return (
    <div className="screen">
      <button className="back-btn" onClick={onBack}>
        <i className="ti ti-arrow-left" /> Zpět na poličku
      </button>

      <div className="card" style={{ display: "flex", gap: 14 }}>
        <Cover url={book.coverUrl} alt={book.title} className="cover" />
        <div className="list-item__main">
          <h1 style={{ fontSize: 18, margin: "2px 0" }}>{book.title}</h1>
          <div className="muted">{book.author || "neznámý autor"}</div>
          <div style={{ marginTop: 8 }}>
            <StarRating value={book.rating} onChange={(v) => void updateBook(book.id, { rating: v })} />
          </div>
          <button
            className="btn"
            style={{ marginTop: 8, padding: "6px 10px" }}
            onClick={() => void updateBook(book.id, { favorite: !book.favorite })}
          >
            <i className={book.favorite ? "ti ti-heart" : "ti ti-heart"} />
            {book.favorite ? " Oblíbená" : " Přidat k oblíbeným"}
          </button>
        </div>
      </div>

      <div className="card">
        <label>Stav</label>
        <div className="chips">
          {(Object.keys(STATUS_LABEL) as ReadingStatus[]).map((s) => (
            <button
              key={s}
              className={`chip ${book.status === s ? "active" : ""}`}
              onClick={() => changeStatus(s)}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>

        <label>Na které jsem straně</label>
        <input
          className="field"
          type="number"
          inputMode="numeric"
          defaultValue={book.currentPage || ""}
          onBlur={(e) =>
            void updateBook(book.id, { currentPage: parseInt(e.target.value, 10) || 0 })
          }
        />

        <label>Počet stran celkem</label>
        <input
          className="field"
          type="number"
          inputMode="numeric"
          defaultValue={book.pageCount ?? ""}
          onBlur={(e) =>
            void updateBook(book.id, {
              pageCount: e.target.value ? parseInt(e.target.value, 10) : null,
            })
          }
        />

        {book.status === "finished" && (
          <>
            <label>Datum dočtení</label>
            <input
              className="field"
              type="date"
              defaultValue={book.dateFinished ?? ""}
              onBlur={(e) => void updateBook(book.id, { dateFinished: e.target.value || null })}
            />
          </>
        )}

        <label>Žánr (vzhled hřbetu)</label>
        <select
          className="field"
          value={book.genre}
          onChange={(e) => void updateBook(book.id, { genre: e.target.value })}
        >
          {THEME_LIST.map((t) => (
            <option key={t.key} value={t.key}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        <label>Moje hodnocení / recenze</label>
        <textarea
          className="field"
          value={review}
          placeholder="Co jsem si o knize myslela…"
          onChange={(e) => setReview(e.target.value)}
          onBlur={() => void updateBook(book.id, { review: review || null })}
        />
      </div>

      <div className="card">
        <div className="section-title" style={{ margin: "0 0 8px" }}>
          Poznámky &amp; citáty
        </div>
        {book.notes.length === 0 && <p className="muted">Zatím žádné poznámky.</p>}
        {book.notes.map((n) => (
          <div className="note" key={n.id}>
            <div>{n.body}</div>
            <div className="note__meta">
              <span>
                {n.page ? `str. ${n.page} · ` : ""}
                {new Date(n.createdAt).toLocaleDateString("cs-CZ")}
              </span>
              <button
                className="btn btn--danger"
                style={{ padding: "2px 8px", fontSize: 12 }}
                onClick={() => void deleteNote(book.id, n.id)}
              >
                <i className="ti ti-trash" />
              </button>
            </div>
          </div>
        ))}

        <label>Nová poznámka</label>
        <textarea
          className="field"
          value={noteBody}
          placeholder="Oblíbená věta, myšlenka…"
          onChange={(e) => setNoteBody(e.target.value)}
        />
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <input
            className="field"
            style={{ maxWidth: 110 }}
            type="number"
            inputMode="numeric"
            placeholder="strana"
            value={notePage}
            onChange={(e) => setNotePage(e.target.value)}
          />
          <button className="btn btn--primary" onClick={submitNote} disabled={!noteBody.trim()}>
            <i className="ti ti-plus" /> Přidat
          </button>
        </div>
      </div>

      <button className="btn btn--danger btn--block" onClick={remove}>
        <i className="ti ti-trash" /> Smazat knihu
      </button>
    </div>
  );
}
