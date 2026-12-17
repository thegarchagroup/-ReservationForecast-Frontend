import { useState } from "react";
import Icon from "../ui/Icon.jsx";
import { hotelVar } from "../../hooks/useChartTheme.js";
import { dayDate, num, pct, shortDate } from "../../utils/format.js";

const KIND = {
  low: { badge: "low", label: "Rooms low", icon: "down" },
  high: { badge: "high", label: "Rooms high", icon: "up" },
  behind: { badge: "low", label: "Behind last year", icon: "down" },
  over: { badge: "error", label: "Over capacity", icon: "users" },
  busy: { badge: "accent", label: "Nearly full", icon: "users" },
};

function cellStyle(flag) {
  if (flag === "Low") return { background: "var(--warn-bg)", color: "var(--warn-ink)" };
  if (flag === "High") return { background: "color-mix(in srgb, var(--good) 16%, transparent)", color: "var(--good-ink)" };
  return { background: "var(--surface-2)" };
}

export default function ThisWeek({ week, hotels }) {
  const [showAll, setShowAll] = useState(false);
  if (!week?.days?.length) return null;
  const actions = showAll ? week.actions : week.actions.slice(0, 8);
  const t = week.thresholds;

  // group actions by date
  const groups = [];
  actions.forEach((a) => {
    const g = groups.at(-1);
    if (g && g.date === a.date) g.items.push(a);
    else groups.push({ date: a.date, day: a.day, items: [a] });
  });

  return (
    <section className="card" style={{ borderTop: "4px solid var(--accent)" }}>
      <div className="card-head">
        <div>
          <h2 className="card-title" style={{ fontSize: 17 }}>This week: what needs attention</h2>
          <div className="card-sub">
            {dayDate(week.days[0].date, week.days[0].day)} to {dayDate(week.days.at(-1).date, week.days.at(-1).day)}.
            Rooms flagged below {pct(t.low)} or at {pct(t.high)}+, or {Math.abs(t.behind_ly_pts)}+ pts behind last year.
            F&B services projected at {pct(t.fnb_full)}+ of seats.
          </div>
        </div>
      </div>

      <div className="grid" style={{ gap: 18 }}>
        {/* 7-night grid */}
        <div className="heat-wrap">
          <table className="heat" style={{ borderSpacing: 4 }}>
            <thead>
              <tr>
                <th />
                {week.days.map((d) => (
                  <th key={d.date} className={`col-h ${["Fri", "Sat"].includes(d.day) ? "wkend" : ""}`} style={{ fontSize: 11.5 }}>
                    {d.day}<br />{shortDate(d.date)}
                    {d.note && <span className="holiday-tick" title={d.note} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hotels.map((h) => (
                <tr key={h}>
                  <th className="row-h">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <span className="dot" style={{ background: hotelVar(h) }} />{h}
                    </span>
                  </th>
                  {week.days.map((d) => {
                    const c = d.hotels[h] || {};
                    return (
                      <td key={d.date} style={{ ...cellStyle(c.flag), height: "auto", padding: "6px 4px", minWidth: 92, verticalAlign: "top" }}
                        title={`${h} · ${d.day} ${shortDate(d.date)}\nRooms: ${num(c.otb)} on the books, ${num(c.forecast)} forecast (${pct(c.fc_occ)}), last year ${pct(c.ly_occ)}\nF&B: ${num(c.covers)} covers for ${num(c.seats)} seats (${pct(c.fnb_occ)})`}>
                        <div style={{ fontSize: 14, fontWeight: 700 }}>
                          {c.fc_occ != null ? pct(c.fc_occ) : "–"}
                          {c.flag === "Low" && " ▼"}{c.flag === "High" && " ▲"}
                        </div>
                        {c.covers != null && (
                          <div className="small" style={{ fontWeight: 500, color: "var(--ink-2)", marginTop: 2 }}>
                            {num(c.covers)} cov
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="small muted" style={{ marginTop: 6 }}>
            Big number: rooms forecast occupancy. Small: F&B covers projected. ▼ low, ▲ high. Hover a cell for detail.
          </div>
        </div>

        {/* action list */}
        <div>
          {week.actions.length === 0 ? (
            <div className="notice ok"><Icon name="check" /> Nothing flagged for the next 7 nights.</div>
          ) : (
            <>
              <div style={{ columns: "2 380px", columnGap: 18 }}>
                {groups.map((g) => (
                  <div key={g.date} style={{ breakInside: "avoid", marginBottom: 12 }}>
                    <div className="stat-label" style={{ marginBottom: 6 }}>{dayDate(g.date, g.day)}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {g.items.map((a, i) => {
                        const k = KIND[a.kind] || KIND.low;
                        return (
                          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 10px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface-2)" }}>
                            <span className="dot" style={{ background: hotelVar(a.hotel), marginTop: 6 }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                                <b style={{ fontSize: 13.5 }}>{a.title}</b>
                                <span className={`badge ${k.badge}`}><Icon name={k.icon} size={11} stroke={2.5} />{k.label}</span>
                                <span className="badge neutral">{a.area}</span>
                              </div>
                              <div className="small muted" style={{ marginTop: 2 }}>{a.detail}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {week.actions.length > 8 && (
                <button className="btn" style={{ marginTop: 12 }} onClick={() => setShowAll((s) => !s)}>
                  {showAll ? "Show fewer" : `Show all ${week.actions.length} items`}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}