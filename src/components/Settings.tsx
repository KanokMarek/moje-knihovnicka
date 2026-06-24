import { useRef, useState } from "react";
import { useAppData } from "../data/AppDataContext";
import { THEME_LIST } from "../theme/themes";
import type { AppData } from "../data/types";

export function Settings() {
  const {
    mode,
    email,
    settings,
    setTheme,
    setDisplayName,
    exportData,
    importData,
    signOut,
  } = useAppData();
  const [name, setName] = useState(settings.displayName);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `knihovnicka-zaloha-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const doImport = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text) as AppData;
      if (!Array.isArray(data.books)) throw new Error("Neplatný soubor");
      if (confirm("Tím se přepíšou současná data zálohou. Pokračovat?")) {
        await importData(data);
        setMsg("Záloha byla obnovena.");
      }
    } catch {
      setMsg("Soubor se nepodařilo načíst.");
    }
  };

  return (
    <div className="screen">
      <div className="title-row">
        <h1>Nastavení</h1>
      </div>

      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>
          Vzhled knihovničky (žánr)
        </div>
        <div className="chips">
          {THEME_LIST.map((t) => (
            <div
              key={t.key}
              className={`theme-card ${settings.activeTheme === t.key ? "active" : ""}`}
              style={{ background: t.wall }}
              onClick={() => void setTheme(t.key)}
            >
              <div style={{ color: t.lightWall ? "#2c2a26" : "#fff", fontWeight: 600 }}>{t.name}</div>
              <div className="theme-swatch">
                {t.spines.slice(0, 5).map((c, i) => (
                  <span key={i} style={{ background: c }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <label>Jméno (ukáže se v záhlaví)</label>
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => void setDisplayName(name)}
        />
      </div>

      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>
          Záloha dat
        </div>
        <p className="muted">Stáhni si zálohu, ať o své poznámky a hodnocení nikdy nepřijdeš.</p>
        {msg && <div className="banner">{msg}</div>}
        <div className="row-actions">
          <button className="btn" onClick={doExport}>
            <i className="ti ti-download" /> Exportovat
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            <i className="ti ti-upload" /> Importovat
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void doImport(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>
          Účet
        </div>
        {mode === "cloud" ? (
          <>
            <p className="muted">Přihlášena jako {email}. Data se synchronizují do cloudu.</p>
            <button className="btn btn--block" onClick={() => void signOut()}>
              <i className="ti ti-logout" /> Odhlásit se
            </button>
          </>
        ) : (
          <p className="muted">
            Lokální režim – data jsou uložená jen na tomto zařízení. Pravidelně si stahuj zálohu.
            Cloud s účty zapneš nastavením Supabase (viz README).
          </p>
        )}
      </div>

      <p className="muted center">Moje knihovnička · v1</p>
    </div>
  );
}
