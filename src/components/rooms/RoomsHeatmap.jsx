import { useContext, useState } from "react";
import Segmented from "../ui/Segmented.jsx";
import { ThemeContext, hotelVar } from "../../hooks/useChartTheme.js";
import { heatColor, heatGradient } from "../../utils/heat.js";
import { isWeekend, pct, shortDate } from "../../utils/format.js";

const METRICS = [
  { value: "fc_occ", label: "Forecast" },
  { value: "otb_occ", label: "On the books" },
  { value: "ly_occ", label: "Last year" },
];

export default function RoomsHeatmap({ nights, hotels }) {
  const theme = useContext(ThemeContext);
  const [metric, setMetric] = useState("fc_occ");
  const rows = [...hotels, "all"];
  return (
    <div>
      <div className="card-head" style={{ marginBottom: 10 }}>
        <Segmented size="sm" options={METRICS} value={metric} onChange={setMetric} ariaLabel="Heatmap metric" />
        <div className="card-actions">
          <div className="scale">0%<span className="scale-bar" style={{ background: heatGradient(theme) }} />100%</div>
          <span className="small muted"><span className="holiday-tick" style={{ display: "inline-block", margin: "0 4px 0 0" }} />Holiday</span>
        </div>
      </div>
      <div className="heat-wrap">
        <table className="heat">
          <thead>
            <tr>
              <th />
              {nights.map((n) => (
                <th key={n.date} className={`col-h ${isWeekend(n.day) ? "wkend" : ""}`}>
                  {n.day.slice(0, 2)}<br />{shortDate(n.date).split(" ")[0]}
                  {n.note && <span className="holiday-tick" title={n.note} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((h) => (
              <tr key={h}>
                <th className="row-h">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {h !== "all" && <span className="dot" style={{ background: hotelVar(h) }} />}
                    {h === "all" ? "All hotels" : h}
                  </span>
                </th>
                {nights.map((n) => {
                  const v = n.hotels[h]?.[metric];
                  const c = heatColor(v, theme);
                  return (
                    <td key={n.date} style={{ background: c.bg, color: c.fg }}
                      title={`${h === "all" ? "All hotels" : h} · ${n.day} ${shortDate(n.date)}\n${METRICS.find((m) => m.value === metric).label}: ${pct(v, 1)}`}>
                      {Math.round((v ?? 0) * 100)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="small muted" style={{ marginTop: 8 }}>Cell values are occupancy %. Bold column headers are Fri/Sat nights.</div>
    </div>
  );
}
