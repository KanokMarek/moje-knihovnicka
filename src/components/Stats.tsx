import { useMemo, useState } from "react";
import { useAppData } from "../data/AppDataContext";
import { booksPerMonth, finishedInYear, pagesInYear } from "../data/stats";

const MONTHS = ["L", "Ú", "B", "D", "K", "Č", "Č", "S", "Z", "Ř", "L", "P"];

export function Stats() {
  const { books, years, setGoal } = useAppData();
  const year = new Date().getFullYear();

  const finished = useMemo(() => finishedInYear(books, year), [books, year]);
  const pages = useMemo(() => pagesInYear(books, year), [books, year]);
  const perMonth = useMemo(() => booksPerMonth(books, year), [books, year]);
  const maxMonth = Math.max(1, ...perMonth);

  const goal = years.find((y) => y.year === year);
  const [targetBooks, setTargetBooks] = useState(goal?.targetBooks ? String(goal.targetBooks) : "");
  const [targetPages, setTargetPages] = useState(goal?.targetPages ? String(goal.targetPages) : "");

  const avgRating = useMemo(() => {
    const rated = finished.filter((b) => b.rating != null);
    if (rated.length === 0) return null;
    return rated.reduce((s, b) => s + (b.rating ?? 0), 0) / rated.length;
  }, [finished]);

  const longest = useMemo(
    () =>
      finished.reduce<(typeof finished)[number] | null>(
        (best, b) => ((b.pageCount ?? 0) > (best?.pageCount ?? 0) ? b : best),
        null,
      ),
    [finished],
  );

  const bookGoalPct = goal?.targetBooks
    ? Math.min(100, Math.round((finished.length / goal.targetBooks) * 100))
    : null;
  const pageGoalPct = goal?.targetPages
    ? Math.min(100, Math.round((pages / goal.targetPages) * 100))
    : null;

  const saveGoal = () => {
    void setGoal(
      year,
      targetBooks ? parseInt(targetBooks, 10) : null,
      targetPages ? parseInt(targetPages, 10) : null,
    );
  };

  return (
    <div className="screen">
      <div className="title-row">
        <h1>Statistiky {year}</h1>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat__num">{finished.length}</div>
          <div className="stat__label">přečtených knih</div>
        </div>
        <div className="stat">
          <div className="stat__num">{pages.toLocaleString("cs-CZ")}</div>
          <div className="stat__label">přečtených stran</div>
        </div>
      </div>

      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>
          Knihy po měsících
        </div>
        <div className="bars">
          {perMonth.map((n, i) => (
            <div className="bars__col" key={i}>
              <div
                className="bars__bar"
                style={{ height: `${Math.round((n / maxMonth) * 70)}px` }}
                title={`${n}`}
              />
              <div className="bars__m">{MONTHS[i]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>
          Roční cíl
        </div>
        <label>Cíl počtu knih</label>
        <input
          className="field"
          type="number"
          inputMode="numeric"
          value={targetBooks}
          placeholder="např. 30"
          onChange={(e) => setTargetBooks(e.target.value)}
          onBlur={saveGoal}
        />
        {bookGoalPct != null && (
          <p className="muted">
            {finished.length} / {goal?.targetBooks} knih ({bookGoalPct} %)
          </p>
        )}
        <label>Cíl počtu stran</label>
        <input
          className="field"
          type="number"
          inputMode="numeric"
          value={targetPages}
          placeholder="např. 10000"
          onChange={(e) => setTargetPages(e.target.value)}
          onBlur={saveGoal}
        />
        {pageGoalPct != null && (
          <p className="muted">
            {pages.toLocaleString("cs-CZ")} / {goal?.targetPages?.toLocaleString("cs-CZ")} stran (
            {pageGoalPct} %)
          </p>
        )}
      </div>

      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>
          Drobnosti
        </div>
        <p className="muted">
          Průměrné hodnocení: {avgRating != null ? `${avgRating.toFixed(1)} ★` : "–"}
          <br />
          Nejdelší kniha:{" "}
          {longest ? `${longest.title} (${longest.pageCount ?? "?"} s.)` : "–"}
        </p>
      </div>
    </div>
  );
}
