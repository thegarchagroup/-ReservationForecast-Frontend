import { hotelVar } from "../../hooks/useChartTheme.js";
import { num, pct, pts, signed } from "../../utils/format.js";

export function Bullet({ otb, fc, ly }) {
  return (
    <div>
      <div className="bullet" role="img" aria-label={`On the books ${pct(otb)}, forecast ${pct(fc)}, last year ${pct(ly)}`}>
        <span className="fc" style={{ width: `${Math.min(100, fc * 100)}%` }} />
        <span className="otb" style={{ width: `${Math.min(100, otb * 100)}%` }} />
        {ly != null && <span className="ly" style={{ left: `calc(${Math.min(100, ly * 100)}% - 1px)` }} />}
      </div>
    </div>
  );
}

export function BulletLegend() {
  return (
    <div className="bullet-legend">
      <span><span className="swatch" style={{ background: "var(--m-otb)" }} />On the books</span>
      <span><span className="swatch" style={{ background: "var(--m-pickup)" }} />Forecast</span>
      <span><span style={{ width: 2, height: 12, background: "var(--ink)", display: "inline-block" }} />Last year</span>
    </div>
  );
}

export default function HotelCompare({ rooms, selected, onSelect }) {
  return (
    <div className="grid g-3">
      {rooms.hotels.map((h) => {
        const s = rooms.summary[h];
        const up = s.fc_vs_ly_pts >= 0;
        return (
          <button key={h} className="card hotel-card" onClick={() => onSelect(h)}
            style={{ "--hc": hotelVar(h), textAlign: "left", cursor: "pointer", outline: selected === h ? "2px solid var(--accent)" : "none" }}>
            <h3><span className="dot" style={{ background: hotelVar(h) }} />{h}<span className="badge neutral" style={{ marginLeft: "auto" }}>{s.rooms} rooms</span></h3>
            <div className="split">
              <div>
                <div className="stat-label">Forecast occ</div>
                <div className="stat-value tabular">{pct(s.fc_occ, 1)}</div>
                <div className={`stat-foot delta ${up ? "up" : "down"}`}>{pts(s.fc_vs_ly_pts)} vs LY</div>
              </div>
              <div>
                <div className="stat-label">On the books</div>
                <div className="stat-value tabular">{pct(s.otb_occ, 1)}</div>
                <div className="stat-foot">{num(s.otb)} room nights</div>
              </div>
            </div>
            <Bullet otb={s.otb_occ} fc={s.fc_occ} ly={s.ly_occ} />
            <div className="split small">
              <div><span className="muted">To pick up</span><br /><b className="tabular">{num(s.to_pick_up)}</b> room nights</div>
              <div><span className="muted">Pickup last 7 days</span><br /><b className={`tabular delta ${s.pickup7 >= 0 ? "up" : "down"}`}>{signed(s.pickup7)}</b></div>
              <div><span className="muted">Weekend forecast</span><br /><b className="tabular">{pct(s.weekend_fc_occ)}</b></div>
              <div><span className="muted">Weekday forecast</span><br /><b className="tabular">{pct(s.weekday_fc_occ)}</b></div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
