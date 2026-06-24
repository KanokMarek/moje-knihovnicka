export interface GenreTheme {
  key: string;
  name: string;
  /** Pozadí za poličkou (zeď). */
  wall: string;
  /** Barva dřeva poličky. */
  wood: string;
  /** Akcentní barva (zlato, neon, mosaz…). */
  accent: string;
  /** Barva textu na akcentu / štítku. */
  accentInk: string;
  /** Je pozadí světlé? (kvůli barvě textu na poličce) */
  lightWall: boolean;
  /** Paleta hřbetů knih – cyklí se podle pořadí knihy. */
  spines: string[];
}

export const THEMES: Record<string, GenreTheme> = {
  fantasy: {
    key: "fantasy",
    name: "Fantasy",
    wall: "#1f2a24",
    wood: "#3b2a1d",
    accent: "#c9a24a",
    accentInk: "#3a2c0c",
    lightWall: false,
    spines: ["#3f5e4e", "#5b4a78", "#7a6a3a", "#8a5a3c", "#4a6b57", "#6b4f7a", "#9c8348"],
  },
  scifi: {
    key: "scifi",
    name: "Sci-fi",
    wall: "#0c1424",
    wood: "#2a3340",
    accent: "#3fd0c9",
    accentInk: "#04282a",
    lightWall: false,
    spines: ["#1d9e75", "#185fa5", "#378add", "#5dcaa5", "#2a4a6a", "#1a6e6a", "#3a5a8a"],
  },
  detektivka: {
    key: "detektivka",
    name: "Detektivka",
    wall: "#20242a",
    wood: "#2e2420",
    accent: "#b08d57",
    accentInk: "#241a0c",
    lightWall: false,
    spines: ["#7a1f1f", "#5f5e5a", "#b08d57", "#4a4441", "#8a3b3b", "#6b5a3a", "#444441"],
  },
  romance: {
    key: "romance",
    name: "Romance",
    wall: "#fbeaf0",
    wood: "#caa27a",
    accent: "#d4537e",
    accentInk: "#4b1528",
    lightWall: true,
    spines: ["#d4537e", "#ed93b1", "#e3a857", "#b6c79a", "#c98fb0", "#e0b07a", "#cf6f93"],
  },
  klasika: {
    key: "klasika",
    name: "Klasika",
    wall: "#efe9da",
    wood: "#9c7a4a",
    accent: "#8a6a2a",
    accentInk: "#3a2c0c",
    lightWall: true,
    spines: ["#7a1f1f", "#3f5e4e", "#2c2c2a", "#8a6a2a", "#5b4a3a", "#4a4441", "#6b4f3a"],
  },
  literatura: {
    key: "literatura",
    name: "Literatura faktu",
    wall: "#eef1f3",
    wood: "#c8b89a",
    accent: "#377",
    accentInk: "#0c447c",
    lightWall: true,
    spines: ["#185fa5", "#1d9e75", "#d85a30", "#639922", "#888780", "#0f6e56", "#854f0b"],
  },
};

export const DEFAULT_THEME_KEY = "fantasy";

export function getTheme(key: string): GenreTheme {
  return THEMES[key] ?? THEMES[DEFAULT_THEME_KEY];
}

export const THEME_LIST: GenreTheme[] = Object.values(THEMES);
