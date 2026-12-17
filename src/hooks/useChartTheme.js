import { createContext, useContext, useMemo } from "react";

export const ThemeContext = createContext("light");

const PALETTE = {
  light: {
    ink: "#191919", ink2: "#666666", ink3: "#8f8f8f", line: "#e7e7e7", axis: "#c2c2c2",
    surface: "#ffffff", surface2: "#f9f9fb", accent: "#6a4ce2",
    hotel1: "#257de0", hotel2: "#f47230", hotel3: "#00b894", hotel4: "#f2a600",
    mOtb: "#6a4ce2", mPickup: "#c3b6f6", mForecast: "#6a4ce2", mLy: "#9a9a9a", mOtbLine: "#191919",
    pos: "#257de0", neg: "#ec4647", good: "#0aac23", warning: "#fbb315", critical: "#dc3c3d",
    holiday: "rgba(236, 70, 71, 0.07)",
  },
  dark: {
    ink: "#efefef", ink2: "#9c9c9c", ink3: "#777777", line: "#303030", axis: "#474747",
    surface: "#191919", surface2: "#1f1f1f", accent: "#9887ef",
    hotel1: "#338ced", hotel2: "#e76624", hotel3: "#00a888", hotel4: "#d28e05",
    mOtb: "#9887ef", mPickup: "#4a3f86", mForecast: "#9887ef", mLy: "#8a8a8a", mOtbLine: "#efefef",
    pos: "#338ced", neg: "#eb6263", good: "#0aac23", warning: "#fbb315", critical: "#dc3c3d",
    holiday: "rgba(235, 98, 99, 0.12)",
  },
};

/** Colour tokens for Recharts (SVG attributes can't read CSS var()); mirrors index.css. */
export function useChartTheme() {
  const theme = useContext(ThemeContext);
  return useMemo(() => ({ theme, ...PALETTE[theme === "dark" ? "dark" : "light"] }), [theme]);
}

const HOTEL_ORDER = ["Maxwell", "Serangoon House", "Vagabond"];

/** Colour follows the hotel, never its position in a filtered list. */
export function hotelVar(name, hotels = HOTEL_ORDER) {
  let i = HOTEL_ORDER.indexOf(name);
  if (i < 0) i = hotels.indexOf(name);
  return `var(--hotel-${(Math.max(i, 0) % 4) + 1})`;
}

export function hotelColor(t, name, hotels = HOTEL_ORDER) {
  let i = HOTEL_ORDER.indexOf(name);
  if (i < 0) i = hotels.indexOf(name);
  return [t.hotel1, t.hotel2, t.hotel3, t.hotel4][Math.max(i, 0) % 4];
}
