import { useState } from "react";
import { useAppData } from "./data/AppDataContext";
import { getTheme } from "./theme/themes";
import { themeVars } from "./theme/vars";
import { BottomNav, type Screen } from "./components/BottomNav";
import { Bookshelf } from "./components/Bookshelf";
import { Library } from "./components/Library";
import { AddBook } from "./components/AddBook";
import { BookDetail } from "./components/BookDetail";
import { Stats } from "./components/Stats";
import { Settings } from "./components/Settings";
import { AuthScreen } from "./components/AuthScreen";

export default function App() {
  const { mode, authReady, session, loading, settings, error } = useAppData();
  const [screen, setScreen] = useState<Screen>("shelf");
  const [bookId, setBookId] = useState<string | null>(null);

  const theme = getTheme(settings.activeTheme);

  if (mode === "cloud" && !authReady) {
    return (
      <div className="app" style={themeVars(theme)}>
        <div className="app__inner">
          <div className="spinner">Načítám…</div>
        </div>
      </div>
    );
  }

  if (mode === "cloud" && !session) {
    return <AuthScreen />;
  }

  const openBook = (id: string) => {
    setBookId(id);
    setScreen("detail");
  };

  const navigate = (s: Screen) => {
    setBookId(null);
    setScreen(s);
  };

  return (
    <div className="app" style={themeVars(theme)}>
      <div className="app__inner">
        {error && <div className="banner banner--err" style={{ margin: 12 }}>{error}</div>}

        {loading ? (
          <div className="spinner">Načítám knihovničku…</div>
        ) : screen === "shelf" ? (
          <Bookshelf onOpenBook={openBook} />
        ) : screen === "library" ? (
          <Library onOpenBook={openBook} onAdd={() => navigate("add")} />
        ) : screen === "add" ? (
          <AddBook onDone={() => navigate("shelf")} />
        ) : screen === "stats" ? (
          <Stats />
        ) : screen === "settings" ? (
          <Settings />
        ) : screen === "detail" && bookId ? (
          <BookDetail bookId={bookId} onBack={() => navigate("shelf")} />
        ) : (
          <Bookshelf onOpenBook={openBook} />
        )}

        <BottomNav active={screen} onNavigate={navigate} />
      </div>
    </div>
  );
}
