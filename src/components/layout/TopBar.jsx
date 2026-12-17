import { useState } from "react";
import Icon from "../ui/Icon.jsx";
import { api } from "../../api/client.js";
import { useApi } from "../../hooks/useApi.js";
import { ago, dateTime } from "../../utils/format.js";

const THEMES = [
  { value: "light", icon: "sun", label: "Light" },
  { value: "dark", icon: "moon", label: "Dark" },
  { value: "auto", icon: "auto", label: "Auto" },
];

export default function TopBar({ title, onRefreshed, themeMode, setThemeMode }) {
  const { data: sources } = useApi(api.sources);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const refresh = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await api.refresh("all");
      const errs = Object.keys(r.errors || {});
      setMsg(errs.length ? `Couldn't refresh: ${errs.join(", ")}` : "Up to date");
      onRefreshed();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
      setTimeout(() => setMsg(null), 4000);
    }
  };

  const next = THEMES[(THEMES.findIndex((t) => t.value === themeMode) + 1) % THEMES.length];
  const current = THEMES.find((t) => t.value === themeMode) || THEMES[2];

  return (
    <header className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-spacer" />
      {(sources || []).map((s) => (
        <span key={s.key} className="pill" title={`${s.location}\nFile modified ${dateTime(s.file?.modified)}`}>
          <span className="dot" style={{ background: s.error ? "var(--critical)" : s.file ? "var(--good)" : "var(--ink-3)" }} />
          {s.key === "fnb" ? "F&B" : "Rooms"} file · {s.file ? `updated ${ago(s.file.modified)}` : "not loaded"}
        </span>
      ))}
      {msg && <span className="small muted">{msg}</span>}
      <button className="btn" onClick={refresh} disabled={busy} title="Check Dropbox for a newer file now">
        <Icon name="refresh" size={14} className={busy ? "spin" : ""} /> Refresh data
      </button>
      <button className="btn icon" onClick={() => setThemeMode(next.value)} title={`Theme: ${current.label} (click for ${next.label})`} aria-label="Change theme">
        <Icon name={current.icon} size={16} />
      </button>
    </header>
  );
}
