// Sequential blue ramp (light -> dark) for magnitude encodings.
const LIGHT = ["#eef5fe", "#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"];
const DARK = ["#1c2633", "#17345a", "#1b4b86", "#1d5fae", "#2a77d6", "#519ced", "#84b9f3", "#cce3fd"];

/** Background + text colour for a 0..1 value. */
export function heatColor(value, theme = "light") {
  if (value == null) return { bg: "transparent", fg: "inherit" };
  const ramp = theme === "dark" ? DARK : LIGHT;
  const v = Math.max(0, Math.min(1, value));
  const i = Math.min(ramp.length - 1, Math.floor(v * ramp.length));
  const darkText = theme === "dark" ? i >= 6 : i < 4;
  return { bg: ramp[i], fg: darkText ? (theme === "dark" ? "#0b0b0b" : "#191919") : "#ffffff" };
}

export function heatGradient(theme = "light") {
  const ramp = theme === "dark" ? DARK : LIGHT;
  return `linear-gradient(90deg, ${ramp.join(", ")})`;
}
