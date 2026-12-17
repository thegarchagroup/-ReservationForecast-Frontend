import { useContext, useState } from "react";
import Segmented from "../ui/Segmented.jsx";
import { ThemeContext, hotelVar } from "../../hooks/useChartTheme.js";
import { heatColor, heatGradient } from "../../utils/heat.js";
import { isWeekend, num, pct, shortDate } from "../../utils/format.js";

const SHOW = [
  { value: "projected", label: "Projected covers" },
  { value: "otb", label: "On the books" },
  { value: "occ", label: "Occupancy %" },
];

export default function ServiceHeatmap({ rows, services }) {
  const theme = useContext(ThemeContext);
  const [show, setShow] = useState("projected");
  const dates = [...new Set(rows.map((r) => r.date))];
  const dayOf = Object.fromEntries(rows.map((r) => [r.date, r.day]));
  const cell = Object.fromEntries(rows.map((r) => [`${r.date}|${r.service}`, r]));
  return (
    <div>
      <div className="card-head" style={{ marginBottom: 10 }}>
        <Segmented size="sm" options={SHOW} value={show} onChange={setShow} ariaLabel="Cell value" />
        <div className="card-actions">
          <div className="scale">Colour = projected occupancy 0%<span className="scale-bar" style={{ background: heatGradient(theme) }} />100%+</div>
        </div>
      </div>
      <div className="heat-wrap">
        <table className="heat">
          <thead>
            <tr>
              <th />
              {dates.map((d) => (
                <th key={d} className={`col-h ${["Fri", "Sat", "Sun"].includes(dayOf[d]) ? "wkend" : ""}`}>
                  {dayOf[d].slice(0, 2)}<br />{shortDate(d).split(" ")[0]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.service}>
                <th className="row-h">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span className="dot" style={{ background: hotelVar(s.hotel) }} />{s.service}
                  </span>
                </th>
                {dates.map((d) => {
                  const r = cell[`${d}|${s.service}`];
                  if (!r) return <td key={d} />;
                  if (!r.open) return <td key={d} className="closed" title={`${s.service} closed on ${r.day}s`}>—</td>;
                  const c = heatColor(r.occ, theme);
                  const v = show === "occ" ? Math.round((r.occ ?? 0) * 100) : r[show];
                  return (
                    <td key={d} style={{ background: c.bg, color: c.fg }}
                      title={`${s.service} · ${r.day} ${shortDate(d)}\nOn the books ${num(r.otb)} · pickup +${num(r.pickup, 1)}\nProjected ${num(r.projected)} of ${num(r.capacity)} seats (${pct(r.occ)})`}>
                      {v}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="small muted" style={{ marginTop: 8 }}>Striped cells: service closed that day. Bold headers: Fri to Sun. Hover any cell for the full breakdown.</div>
    </div>
  );
}
