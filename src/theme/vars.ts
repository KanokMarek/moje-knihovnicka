import type { CSSProperties } from "react";
import type { GenreTheme } from "./themes";

/** Převede motiv na sadu CSS proměnných pro kořenový kontejner aplikace. */
export function themeVars(theme: GenreTheme): CSSProperties {
  const light = theme.lightWall;
  return {
    ["--wall" as string]: theme.wall,
    ["--wood" as string]: theme.wood,
    ["--accent" as string]: theme.accent,
    ["--accent-ink" as string]: theme.accentInk,
    ["--ink" as string]: light ? "#2c2a26" : "#f4efe6",
    ["--ink-soft" as string]: light ? "rgba(44,42,38,0.62)" : "rgba(244,239,230,0.66)",
    ["--card" as string]: light ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.07)",
    ["--card-border" as string]: light ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.14)",
    ["--shelf-label" as string]: light ? "rgba(44,42,38,0.6)" : "rgba(255,255,255,0.7)",
  } as CSSProperties;
}

export function spineColor(theme: GenreTheme, index: number): string {
  return theme.spines[index % theme.spines.length];
}
