import Icon from "../ui/Icon.jsx";
import { hotelVar } from "../../hooks/useChartTheme.js";

export const NAV = [
  { id: "overview", label: "Overview", icon: "overview" },
  { id: "rooms", label: "Rooms", icon: "bed" },
  { id: "fnb", label: "F&B", icon: "fnb" },
  { id: "activity", label: "Activity Log", icon: "activity" },
];

export default function Sidebar({ route, go }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Icon name="layers" size={18} /></div>
        <div>
          <div className="brand-name">Forecast Hub</div>
          <div className="brand-sub">Rolling 30 days · Rooms & F&B</div>
        </div>
      </div>
      <div className="nav-section">Dashboards</div>
      {NAV.slice(0, 3).map((n) => (
        <button key={n.id} className={`nav-btn ${route === n.id ? "active" : ""}`} onClick={() => go(n.id)}>
          <Icon name={n.icon} size={17} /> {n.label}
        </button>
      ))}
      <div className="nav-section">Hub</div>
      <button className={`nav-btn ${route === "activity" ? "active" : ""}`} onClick={() => go("activity")}>
        <Icon name="activity" size={17} /> Activity Log
      </button>
      <div className="nav-section">Hotels</div>
      <div className="hotel-key">
        {["Maxwell", "Serangoon House", "Vagabond"].map((h) => (
          <span key={h}><span className="dot" style={{ background: hotelVar(h) }} />{h}</span>
        ))}
      </div>
      <div className="sidebar-foot">Read-only view of the Dropbox workbooks.</div>
    </aside>
  );
}
