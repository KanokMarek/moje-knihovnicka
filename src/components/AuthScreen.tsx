import { useState } from "react";
import { useAppData } from "../data/AppDataContext";

export function AuthScreen() {
  const { signInPassword, signUp, signInMagic } = useAppData();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setMsg(null);
    const err = mode === "in" ? await signInPassword(email, password) : await signUp(email, password);
    setBusy(false);
    if (err) setMsg(err);
    else if (mode === "up") setMsg("Hotovo! Zkontroluj e-mail pro potvrzení a pak se přihlas.");
  };

  const magic = async () => {
    if (!email) {
      setMsg("Zadej e-mail.");
      return;
    }
    setBusy(true);
    const err = await signInMagic(email);
    setBusy(false);
    setMsg(err ?? "Poslali jsme ti přihlašovací odkaz na e-mail.");
  };

  return (
    <div className="app" style={{ ["--wall" as string]: "#1f2a24", ["--ink" as string]: "#f4efe6" }}>
      <div className="app__inner">
        <div className="screen auth">
          <div className="title-row">
            <h1>Moje knihovnička</h1>
            <p className="muted">{mode === "in" ? "Přihlaš se" : "Vytvoř si účet"}</p>
          </div>

          {msg && <div className="banner banner--err">{msg}</div>}

          <label>E-mail</label>
          <input
            className="field"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Heslo</label>
          <input
            className="field"
            type="password"
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div style={{ marginTop: 14 }}>
            <button className="btn btn--primary btn--block" onClick={submit} disabled={busy}>
              {mode === "in" ? "Přihlásit se" : "Zaregistrovat se"}
            </button>
          </div>

          <div style={{ marginTop: 10 }}>
            <button className="btn btn--block" onClick={magic} disabled={busy}>
              <i className="ti ti-mail" /> Poslat přihlašovací odkaz
            </button>
          </div>

          <p className="muted center" style={{ marginTop: 16 }}>
            {mode === "in" ? "Nemáš účet?" : "Už máš účet?"}{" "}
            <button
              className="back-btn"
              style={{ display: "inline", color: "var(--accent)" }}
              onClick={() => {
                setMode(mode === "in" ? "up" : "in");
                setMsg(null);
              }}
            >
              {mode === "in" ? "Zaregistruj se" : "Přihlaš se"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
