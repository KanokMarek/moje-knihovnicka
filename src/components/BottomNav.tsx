export type Screen = "shelf" | "library" | "add" | "stats" | "settings" | "detail";

interface Props {
  active: Screen;
  onNavigate: (s: Screen) => void;
}

const ITEMS: { key: Screen; icon: string; label: string }[] = [
  { key: "shelf", icon: "ti-books", label: "Polička" },
  { key: "library", icon: "ti-list", label: "Knihy" },
  { key: "add", icon: "ti-circle-plus", label: "Přidat" },
  { key: "stats", icon: "ti-chart-bar", label: "Statistiky" },
  { key: "settings", icon: "ti-settings", label: "Nastavení" },
];

export function BottomNav({ active, onNavigate }: Props) {
  return (
    <nav className="bottom-nav">
      {ITEMS.map((it) => (
        <button
          key={it.key}
          className={active === it.key ? "active" : ""}
          onClick={() => onNavigate(it.key)}
        >
          <span className="ico">
            <i className={`ti ${it.icon}`} />
          </span>
          {it.label}
        </button>
      ))}
    </nav>
  );
}
