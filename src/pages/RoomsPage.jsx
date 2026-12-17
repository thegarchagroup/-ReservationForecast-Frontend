import { useMemo, useState } from "react";
import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { hotelVar } from "../hooks/useChartTheme.js";
import Card from "../components/ui/Card.jsx";
import KpiTile from "../components/ui/KpiTile.jsx";
import Segmented from "../components/ui/Segmented.jsx";
import Insights from "../components/ui/Insights.jsx";
import DataTable, { CellBar } from "../components/ui/DataTable.jsx";
import { ErrorState, Loading, SourceWarning } from "../components/ui/States.jsx";
import HotelCompare, { Bullet, BulletLegend } from "../components/rooms/HotelCompare.jsx";
import RoomsHeatmap from "../components/rooms/RoomsHeatmap.jsx";
import {
  AccuracyChart, OccupancyChart, PickupChart, RoomNightsChart, WeekdayChart,
} from "../components/rooms/RoomsCharts.jsx";
import { dayDate, num, pct, pts, shortDate, signed } from "../utils/format.js";

export default function RoomsPage() {
  const { data, error, loading, reload } = useApi(api.rooms);
  const [hotel, setHotel] = useState("all");

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  return <RoomsView rooms={data} hotel={hotel} setHotel={setHotel} />;
}

function RoomsView({ rooms, hotel, setHotel }) {
  const s = rooms.summary[hotel];
  const inv = rooms.inventory[hotel];
  const label = hotel === "all" ? "All three hotels" : hotel;
  const options = [
    { value: "all", label: "All hotels" },
    ...rooms.hotels.map((h) => ({ value: h, label: h, color: hotelVar(h) })),
  ];
  const flags = hotel === "all" ? rooms.flags : rooms.flags.filter((f) => f.hotel === hotel);

  const dailyRows = useMemo(() => rooms.nights.map((n) => ({ id: n.date, date: n.date, day: n.day, note: n.note, ...n.hotels[hotel] })), [rooms, hotel]);

  return (
    <>
      <SourceWarning source={rooms.source} />
      <div className="page-head">
        <div>
          <h1>Rooms: rolling 30 days</h1>
          <div className="sub">{rooms.subtitle || rooms.report_note}</div>
        </div>
        <div className="actions">
          <Segmented options={options} value={hotel} onChange={setHotel} ariaLabel="Hotel" />
        </div>
      </div>

      <div className="kpis">
        <KpiTile accent label={`Forecast occupancy · ${label}`} value={pct(s.fc_occ, 1)} meter={s.fc_occ}
          delta={{ value: s.fc_vs_ly_pts, text: `${pts(s.fc_vs_ly_pts)} vs last year` }} />
        <KpiTile icon="bed" label="Forecast room nights" value={num(s.forecast)}
          delta={{ value: s.fc_vs_ly_rooms, text: `${signed(s.fc_vs_ly_rooms)} vs LY` }} foot={`of ${num(s.capacity)} available`} />
        <KpiTile icon="cal" label="On the books" value={num(s.otb)} meter={s.otb_occ} foot={`${pct(s.otb_occ, 1)} occupancy today`} />
        <KpiTile icon="target" label="Still to pick up" value={num(s.to_pick_up)} foot="room nights between OTB and forecast" />
        <KpiTile icon="activity" label="Pickup last 7 days" value={signed(s.pickup7)}
          delta={{ value: s.pickup7, text: s.pickup7 >= 0 ? "net new room nights" : "net cancellations" }} />
        <KpiTile icon="cal" label="Last year occupancy" value={pct(s.ly_occ, 1)} foot={`${num(s.ly)} room nights, same weekday`} />
      </div>

      <Card title="Hotels at a glance" sub="Click a hotel to focus every chart on it; click again for all hotels.">
        <HotelCompare rooms={rooms} selected={hotel} onSelect={(h) => setHotel(h === hotel ? "all" : h)} />
        <BulletLegend />
      </Card>

      <div className="grid g-2-1">
        <Card title={`Occupancy by night · ${label}`} sub={`${rooms.window.nights} nights from ${shortDate(rooms.window.start)} to ${shortDate(rooms.window.end)}. Shaded nights are holidays.`}>
          <OccupancyChart nights={rooms.nights} hotelKey={hotel} thresholds={rooms.thresholds} />
        </Card>
        <Card title="What stands out" sub="Generated from the latest file.">
          <Insights items={rooms.insights} />
        </Card>
      </div>

      <div className="grid g-2">
        <Card title={`Room nights · ${label}`} sub="What is on the books today, plus the pickup the forecast expects.">
          <RoomNightsChart nights={rooms.nights} hotelKey={hotel} inventory={inv} />
        </Card>
        <Card title={`Pickup in the last 7 days · ${label}`} sub="Change in rooms on the books per night vs the report a week ago. Below zero = cancellations.">
          <PickupChart nights={rooms.nights} hotels={rooms.hotels} hotelKey={hotel} />
        </Card>
      </div>

      <Card title="Occupancy heatmap" sub="Every hotel and night in one grid: spot the soft and the sold-out nights at a glance.">
        <RoomsHeatmap nights={rooms.nights} hotels={rooms.hotels} />
      </Card>

      <div className="grid g-2-1">
        <Card title="Nights to act on" sub={`Next 14 nights with forecast below ${pct(rooms.thresholds.low)} (low) or at ${pct(rooms.thresholds.high)}+ (high).`}>
          <FlagList flags={flags} />
        </Card>
        <Card title="Forecast occupancy by weekday" sub="Average across the 30 nights, per hotel.">
          <WeekdayChart nights={rooms.nights} hotels={rooms.hotels} inventory={rooms.inventory} />
        </Card>
      </div>

      <div className="grid g-2">
        <Card title="How far off the forecast has been" sub={`${rooms.accuracy.description} Bars: average miss in occupancy points.`}>
          <AccuracyChart accuracy={rooms.accuracy} hotels={rooms.hotels} />
          <AccuracyTable accuracy={rooms.accuracy} />
        </Card>
        <Card title="Pickup used by the forecast" sub="Average rooms gained from now to arrival, by days out and night type.">
          <PickupUsedTable accuracy={rooms.accuracy} />
        </Card>
      </div>

      <Card title={`Night-by-night detail · ${label}`} sub="Sort any column, search, or export to CSV.">
        <DataTable
          filename={`rooms_${hotel === "all" ? "all_hotels" : hotel.replace(/\s+/g, "_")}_30_days.csv`}
          searchable maxHeight={520}
          columns={[
            { key: "date", label: "Night", render: (r) => r.date === "Total" ? "30 nights" : dayDate(r.date, r.day), sortValue: (r) => r.date },
            { key: "note", label: "Note", render: (r) => r.note ? <span className="badge low">{r.note}</span> : "" },
            { key: "otb", label: "On the books", num: true, render: (r) => num(r.otb) },
            { key: "pickup7", label: "Pickup 7d", num: true, render: (r) => <span className={`delta ${r.pickup7 >= 0 ? "up" : "down"}`}>{signed(r.pickup7)}</span>, csv: (r) => r.pickup7 },
            { key: "forecast", label: "Forecast", num: true, render: (r) => num(r.forecast) },
            { key: "ly", label: "Last year", num: true, render: (r) => num(r.ly) },
            { key: "otb_occ", label: "OTB occ", num: true, render: (r) => pct(r.otb_occ, 1), csv: (r) => r.otb_occ?.toFixed(4) },
            { key: "fc_occ", label: "Forecast occ", num: true, render: (r) => <CellBar value={r.fc_occ} label={pct(r.fc_occ, 1)} />, csv: (r) => r.fc_occ?.toFixed(4) },
            { key: "ly_occ", label: "Last year occ", num: true, render: (r) => pct(r.ly_occ, 1), csv: (r) => r.ly_occ?.toFixed(4) },
            { key: "vs", label: "Fcst vs LY", num: true, sortValue: (r) => r.fc_occ - r.ly_occ, render: (r) => <span className={`delta ${r.fc_occ >= r.ly_occ ? "up" : "down"}`}>{pts((r.fc_occ - r.ly_occ) * 100)}</span>, csv: (r) => ((r.fc_occ - r.ly_occ) * 100).toFixed(1) },
          ]}
          rows={dailyRows}
          total={{ date: "Total", ...s, pickup7: s.pickup7 }}
        />
      </Card>

      <Card>
        <details className="notes">
          <summary>How this forecast works (from the workbook's Method tab)</summary>
          <ul>{rooms.method.map((m, i) => <li key={i}>{m}</li>)}</ul>
        </details>
      </Card>
    </>
  );
}

function FlagList({ flags }) {
  if (!flags.length) return <div className="state small">No nights flagged in the next 14 days.</div>;
  return (
    <div className="table-wrap" style={{ maxHeight: 330 }}>
      <table className="data">
        <thead><tr><th>Night</th><th>Hotel</th><th className="num">Forecast</th><th>vs last year</th><th>Flag</th></tr></thead>
        <tbody>
          {flags.map((f) => (
            <tr key={f.date + f.hotel}>
              <td>{dayDate(f.date, f.day)}{f.note && <span className="badge low" style={{ marginLeft: 6 }}>{f.note}</span>}</td>
              <td><span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><span className="dot" style={{ background: hotelVar(f.hotel) }} />{f.hotel}</span></td>
              <td className="num">{pct(f.fc_occ)} <span className="muted small">({num(f.forecast)})</span></td>
              <td style={{ minWidth: 120 }}><Bullet otb={f.otb_occ} fc={f.fc_occ} ly={f.ly_occ} /></td>
              <td>
                {f.flag === "Low"
                  ? <span className="badge low" title="Time left for rate or channel action">▼ Low</span>
                  : <span className="badge high" title="Room to hold or raise rate">▲ High</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AccuracyTable({ accuracy }) {
  return (
    <div className="table-wrap" style={{ marginTop: 12 }}>
      <table className="data">
        <thead><tr><th>Hotel</th><th className="num">Average miss</th><th className="num">Bias</th><th className="num">Nights checked</th></tr></thead>
        <tbody>
          {accuracy.miss.map((m) => (
            <tr key={m.hotel}>
              <td><span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><span className="dot" style={{ background: hotelVar(m.hotel) }} />{m.hotel}</span></td>
              <td className="num">{num(m.all, 1)} pts</td>
              <td className="num">{m.bias > 0 ? "+" : ""}{num(m.bias, 1)} pts <span className="muted small">{Math.abs(m.bias) < 1 ? "(no lean)" : m.bias > 0 ? "(runs high)" : "(runs low)"}</span></td>
              <td className="num">{num(m.nights_checked)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PickupUsedTable({ accuracy }) {
  const max = Math.max(1, ...accuracy.pickup_used.flatMap((r) => Object.values(r.by_bucket)));
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr><th>Hotel</th><th>Nights</th>{accuracy.buckets.map((b) => <th key={b} className="num">{b.replace(" days out", "d")}</th>)}</tr>
        </thead>
        <tbody>
          {accuracy.pickup_used.map((r) => (
            <tr key={r.hotel + r.night_type}>
              <td><span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><span className="dot" style={{ background: hotelVar(r.hotel) }} />{r.hotel}</span></td>
              <td>{r.night_type}</td>
              {accuracy.buckets.map((b) => {
                const v = r.by_bucket[b];
                return (
                  <td key={b} className="num" style={{ background: `color-mix(in srgb, var(--accent) ${Math.round((v / max) * 38)}%, transparent)` }}>
                    {num(v, 1)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="small muted" style={{ padding: "8px 12px" }}>Rooms typically still to come. Further out = more pickup, so a low OTB 3 weeks out is normal.</div>
    </div>
  );
}
