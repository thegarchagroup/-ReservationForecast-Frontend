import { useMemo, useState } from "react";
import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { hotelVar } from "../hooks/useChartTheme.js";
import Card from "../components/ui/Card.jsx";
import KpiTile from "../components/ui/KpiTile.jsx";
import Segmented from "../components/ui/Segmented.jsx";
import Insights from "../components/ui/Insights.jsx";
import Icon from "../components/ui/Icon.jsx";
import DataTable, { CellBar } from "../components/ui/DataTable.jsx";
import { ErrorState, Loading, SourceWarning } from "../components/ui/States.jsx";
import { DailyCoversChart, OccupancyTrend, PaceChart, ServiceBars, WeekdayCovers } from "../components/fnb/FnbCharts.jsx";
import ServiceHeatmap from "../components/fnb/ServiceHeatmap.jsx";
import { dayDate, num, pct, shortDate } from "../utils/format.js";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function sumRows(rows) {
  const a = { otb: 0, pickup: 0, projected: 0, capacity: 0, reservations: 0 };
  rows.forEach((r) => {
    a.otb += r.otb;
    a.projected += r.projected;
    a.capacity += r.capacity;
    a.reservations += r.reservations;
  });
  a.pickup = a.projected - a.otb;
  a.occ = a.capacity ? a.projected / a.capacity : null;
  a.otb_occ = a.capacity ? a.otb / a.capacity : null;
  return a;
}

function groupBy(rows, keyFn, extra = () => ({})) {
  const m = new Map();
  rows.forEach((r) => {
    const k = keyFn(r);
    if (!m.has(k)) m.set(k, { key: k, rows: [], ...extra(r) });
    m.get(k).rows.push(r);
  });
  return [...m.values()].map((g) => ({ ...g, ...sumRows(g.rows) }));
}

export default function FnbPage() {
  const { data, error, loading, reload } = useApi(api.fnb);
  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  return <FnbView fnb={data} />;
}

function FnbView({ fnb }) {
  const [hotel, setHotel] = useState("all");
  const [meal, setMeal] = useState("all");
  const [outlets, setOutlets] = useState([]); // empty = all

  const outletList = useMemo(
    () => [...new Set(fnb.services.filter((s) => hotel === "all" || s.hotel === hotel).map((s) => s.outlet))],
    [fnb, hotel]
  );
  const meals = useMemo(() => [...new Set(fnb.services.map((s) => s.meal))], [fnb]);

  const rows = useMemo(() => fnb.rows.filter((r) =>
    (hotel === "all" || r.hotel === hotel) &&
    (meal === "all" || r.meal === meal) &&
    (!outlets.length || outlets.includes(r.outlet))
  ), [fnb, hotel, meal, outlets]);

  const services = useMemo(() => fnb.services.filter((s) =>
    (hotel === "all" || s.hotel === hotel) && (meal === "all" || s.meal === meal) && (!outlets.length || outlets.includes(s.outlet))
  ), [fnb, hotel, meal, outlets]);

  const tot = sumRows(rows);
  const days = useMemo(() => groupBy(rows, (r) => r.date, (r) => ({ date: r.date, day: r.day })), [rows]);
  const byService = useMemo(() => groupBy(rows, (r) => r.service, (r) => ({ service: r.service, outlet: r.outlet, meal: r.meal, hotel: r.hotel })), [rows]);
  const busiest = days.reduce((a, b) => (b.projected > (a?.projected ?? -1) ? b : a), null);
  const quietest = days.reduce((a, b) => (b.projected < (a?.projected ?? Infinity) ? b : a), null);

  const toggleOutlet = (o) => setOutlets((cur) => (cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]));
  const changeHotel = (h) => { setHotel(h); setOutlets([]); };

  const filterLabel = [
    hotel === "all" ? "All hotels" : hotel,
    meal === "all" ? null : meal,
    outlets.length ? outlets.join(", ") : null,
  ].filter(Boolean).join(" · ");

  const check = fnb.engine_check;

  return (
    <>
      <SourceWarning source={fnb.source} />
      <div className="page-head">
        <div>
          <h1>F&B covers: next 30 days</h1>
          <div className="sub">
            OTB as at {shortDate(fnb.as_of)} (SevenRooms pull) · {shortDate(fnb.window.start)} to {shortDate(fnb.window.end)} · {fnb.services.length} services across {new Set(fnb.services.map((s) => s.outlet)).size} outlets
          </div>
        </div>
        <div className="actions">
          {check?.status === "ok" && (
            <span className="badge high" title="The dashboard recomputes the forecast from the input tabs and compares it with the workbook's Calc tab">
              <Icon name="check" size={12} stroke={3} /> Matches workbook ({check.compared}/{check.compared} rows)
            </span>
          )}
          {check?.status === "mismatch" && <span className="badge error">{check.mismatched} rows differ from the workbook's Calc tab</span>}
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <span className="filter-label">Hotel</span>
          <Segmented size="sm" value={hotel} onChange={changeHotel} ariaLabel="Hotel"
            options={[{ value: "all", label: "All" }, ...fnb.hotels.map((h) => ({ value: h, label: h, color: hotelVar(h) }))]} />
        </div>
        <div className="filter-group">
          <span className="filter-label">Meal</span>
          <Segmented size="sm" value={meal} onChange={setMeal} ariaLabel="Meal period"
            options={[{ value: "all", label: "All" }, ...meals.map((m) => ({ value: m, label: m }))]} />
        </div>
        <div className="filter-group">
          <span className="filter-label">Outlets</span>
          <div className="chips">
            {outletList.map((o) => (
              <button key={o} className={`chip ${outlets.includes(o) ? "on" : ""}`} onClick={() => toggleOutlet(o)}>
                <span className="dot" style={{ background: hotelVar(fnb.services.find((s) => s.outlet === o)?.hotel) }} />{o}
              </button>
            ))}
            {outlets.length > 0 && <button className="chip" onClick={() => setOutlets([])}>Clear</button>}
          </div>
        </div>
      </div>

      {rows.length === 0 ? <div className="card state">No services match these filters.</div> : (
        <>
          <div className="kpis">
            <KpiTile accent label={`Projected covers · ${filterLabel}`} value={num(tot.projected)} meter={tot.occ}
              foot={`${pct(tot.occ, 1)} of ${num(tot.capacity)} seats`} />
            <KpiTile icon="cal" label="On the books" value={num(tot.otb)} foot={`${pct(tot.projected ? tot.otb / tot.projected : 0)} of the projection booked`} />
            <KpiTile icon="target" label="Expected pickup" value={num(tot.pickup)} foot="late bookings + walk-ins, net of no-shows" />
            <KpiTile icon="users" label="Reservations on the books" value={num(tot.reservations)}
              foot={tot.reservations ? `${num(tot.otb / tot.reservations, 1)} covers per booking` : "–"} />
            <KpiTile icon="up" label="Busiest day" value={busiest ? dayDate(busiest.date, busiest.day) : "–"} foot={busiest ? `${num(busiest.projected)} covers projected` : ""} />
            <KpiTile icon="down" label="Quietest day" value={quietest ? dayDate(quietest.date, quietest.day) : "–"} foot={quietest ? `${num(quietest.projected)} covers projected` : ""} />
          </div>

          <div className="grid g-2-1">
            <Card title="Covers by day" sub="On the books today plus the pickup the forecast expects, all selected services.">
              <DailyCoversChart days={days} />
            </Card>
            <Card title="What stands out" sub="All outlets, from the latest file.">
              <Insights items={fnb.insights} />
            </Card>
          </div>

          <div className="grid g-2">
            <Card title="Projected seat occupancy" sub="Projected covers ÷ seats × turns for open services.">
              <OccupancyTrend days={days} />
            </Card>
            <Card title="Average covers by weekday" sub="Projected covers per day, averaged across the 30 days.">
              <WeekdayCovers rows={rows} hotels={fnb.hotels} />
            </Card>
          </div>

          <Card title="Day × service grid" sub="Every service on every day. Colour shows how full it is projected to be.">
            <ServiceHeatmap rows={rows} services={services} />
          </Card>

          <div className="grid g-2" style={{ alignItems: "start" }}>
            <Card title="Services ranked" sub="30-day projected covers; label shows covers · occupancy.">
              <ServiceBars services={byService} hotels={fnb.hotels} />
            </Card>
            <BookingPace fnb={fnb} services={services} />
          </div>

          <Card title="By outlet and meal period" sub="30-day totals. Sort any column or export.">
            <DataTable
              filename="fnb_by_service_30_days.csv"
              initialSort={{ key: "projected", dir: "desc" }}
              columns={[
                { key: "service", label: "Service", render: (r) => r.service === "Total" ? "Total" : <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><span className="dot" style={{ background: hotelVar(r.hotel) }} />{r.service}</span>, csv: (r) => r.service },
                { key: "hotel", label: "Hotel" },
                { key: "seats", label: "Seats", num: true },
                { key: "open", label: "Open days", render: (r) => r.open_days ? <OpenDays days={r.open_days} /> : "", csv: (r) => r.open_days ? WEEKDAYS.filter((d) => r.open_days[d]).join(" ") : "" },
                { key: "otb", label: "On the books", num: true, render: (r) => num(r.otb) },
                { key: "pickup", label: "Pickup", num: true, render: (r) => `+${num(r.pickup)}` },
                { key: "projected", label: "Projected", num: true, render: (r) => <b>{num(r.projected)}</b> },
                { key: "capacity", label: "Capacity", num: true, render: (r) => num(r.capacity) },
                { key: "occ", label: "Occupancy", num: true, render: (r) => <CellBar value={r.occ} label={pct(r.occ, 1)} />, csv: (r) => r.occ?.toFixed(4) },
                { key: "booked", label: "Booked share", num: true, sortValue: (r) => (r.projected ? r.otb / r.projected : 0), render: (r) => pct(r.projected ? r.otb / r.projected : 0), csv: (r) => (r.projected ? (r.otb / r.projected).toFixed(4) : "") },
              ]}
              rows={byService.map((g) => {
                const s = fnb.services.find((x) => x.service === g.service);
                return { ...g, id: g.service, seats: s?.seats, open_days: s?.open_days };
              })}
              total={{ service: "Total", hotel: "", ...tot }}
            />
          </Card>

          <Card title="Day × service detail" sub="Every row behind the charts (the workbook's Calc tab), with the filters above applied.">
            <DataTable
              filename="fnb_day_by_service.csv" searchable pageSize={25}
              columns={[
                { key: "date", label: "Date", render: (r) => dayDate(r.date, r.day), sortValue: (r) => r.date, csv: (r) => r.date },
                { key: "service", label: "Service" },
                { key: "hotel", label: "Hotel" },
                { key: "days_out", label: "Days out", num: true },
                { key: "open", label: "Open", render: (r) => (r.open ? "Yes" : <span className="badge neutral">Closed</span>), csv: (r) => (r.open ? "Yes" : "No") },
                { key: "reservations", label: "Bookings", num: true },
                { key: "otb", label: "On the books", num: true },
                { key: "pickup", label: "Pickup", num: true, render: (r) => num(r.pickup, 1) },
                { key: "projected", label: "Projected", num: true },
                { key: "capacity", label: "Capacity", num: true },
                { key: "occ", label: "Occupancy", num: true, render: (r) => pct(r.occ), csv: (r) => r.occ?.toFixed(4) },
              ]}
              rows={rows.map((r) => ({ ...r, id: r.date + r.service }))}
            />
          </Card>

          <Card>
            <details className="notes">
              <summary>Notes, method and data checks</summary>
              <ul>
                {fnb.notes.map((n, i) => <li key={`n${i}`}>{n}</li>)}
                {fnb.settings_notes.map((n, i) => <li key={`s${i}`}>{n}</li>)}
                <li>
                  OTB Input: {fnb.data_quality.rows} rows read, {fnb.data_quality.outside_window} outside the 30-day window (ignored)
                  {fnb.data_quality.unmatched.length ? `, ${fnb.data_quality.unmatched.length} with an outlet/meal not on the Settings tab: ${fnb.data_quality.unmatched.join("; ")}` : ", all outlets and meal periods recognised"}.
                </li>
              </ul>
            </details>
          </Card>
        </>
      )}
    </>
  );
}

function OpenDays({ days }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {WEEKDAYS.map((d) => (
        <span key={d} title={`${d}: ${days[d] ? "open" : "closed"}`}
          style={{
            width: 16, height: 16, borderRadius: 4, fontSize: 9.5, display: "grid", placeItems: "center", fontWeight: 700,
            background: days[d] ? "var(--accent-soft)" : "var(--surface-2)", color: days[d] ? "var(--accent-ink)" : "var(--ink-3)",
            textDecoration: days[d] ? "none" : "line-through",
          }}>
          {d[0]}
        </span>
      ))}
    </span>
  );
}

function BookingPace({ fnb, services }) {
  const list = services.length ? services : fnb.services;
  const [service, setService] = useState(list[0]?.service);
  const [day, setDay] = useState("Sat");
  const svc = list.find((s) => s.service === service) || list[0];
  const curve = fnb.pickup_curves.find((c) => c.outlet === svc?.outlet && c.meal === svc?.meal && c.day === day);
  const points = fnb.rows
    .filter((r) => r.service === svc?.service && r.day === day && r.open)
    .map((r) => {
      const typical = curve ? (curve.typical ?? curve.curve.at(-1)) : 0;
      const p = curve ? curve.curve[Math.min(r.days_out, curve.curve.length - 1)] : 0;
      return { d: r.days_out, otb: r.otb, date: r.date, dayName: r.day, projected: r.projected, expected: Math.max(0, typical - p) };
    });
  const closed = svc && !svc.open_days[day];

  return (
    <Card title="Booking pace" sub="How covers usually build up before a date (Pickup tab). Dots are upcoming dates' covers on the books today: above the line = ahead of pace."
      actions={
        <>
          <select className="select" value={svc?.service} onChange={(e) => setService(e.target.value)} aria-label="Service">
            {list.map((s) => <option key={s.service} value={s.service}>{s.service}</option>)}
          </select>
          <Segmented size="sm" value={day} onChange={setDay} ariaLabel="Weekday" options={WEEKDAYS.map((d) => ({ value: d, label: d }))} />
        </>
      }>
      {closed ? <div className="state small">{svc.service} is closed on {day}s.</div> : (
        <div className="grid" style={{ gap: 14 }}>
          <div><PaceChart curve={curve} points={points} /></div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Date</th><th className="num">On books</th><th className="num">Usual by now</th><th className="num">Projected</th></tr></thead>
              <tbody>
                {points.map((p) => (
                  <tr key={p.date}>
                    <td>{dayDate(p.date, p.dayName)} <span className="muted small">· {p.d}d out</span></td>
                    <td className="num">{num(p.otb)}</td>
                    <td className="num">
                      {num(p.expected, 1)}{" "}
                      <span className={`delta ${p.otb >= p.expected ? "up" : "down"}`} style={{ fontSize: 11 }}>{p.otb >= p.expected ? "▲" : "▼"}</span>
                    </td>
                    <td className="num"><b>{num(p.projected)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {curve && <div className="small muted" style={{ padding: "8px 12px" }}>Based on {num(curve.sample_days)} past {day}s · typical final {num(curve.typical, 1)} covers.</div>}
          </div>
        </div>
      )}
    </Card>
  );
}
