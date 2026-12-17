import {
  Bar, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Cell,
} from "recharts";
import { useChartTheme, hotelColor } from "../../hooks/useChartTheme.js";
import { TooltipBox, axisProps, Legend } from "../charts/ChartTooltip.jsx";
import { dayDate, num, pct, pts, shortDate, signed } from "../../utils/format.js";

/** contiguous holiday ranges -> [[firstDate, lastDate], ...] */
export function holidayRanges(nights) {
  const out = [];
  let start = null;
  nights.forEach((n, i) => {
    const hol = !!n.note;
    if (hol && start == null) start = n.date;
    if ((!hol || i === nights.length - 1) && start != null) {
      out.push([start, hol ? n.date : nights[i - 1].date]);
      start = null;
    }
  });
  return out;
}

const tickDate = (nights) => (d) => {
  const n = nights.find((x) => x.date === d);
  return n ? `${n.day.slice(0, 2)} ${shortDate(d)}` : d;
};

const holidayAreas = (nights, t) =>
  holidayRanges(nights).map(([a, b]) => (
    <ReferenceArea key={a} x1={a} x2={b} fill={t.holiday} strokeOpacity={0}
      label={{ value: "Holidays", position: "insideTop", fill: t.ink2, fontSize: 11 }} />
  ));

export function OccupancyChart({ nights, hotelKey, thresholds }) {
  const t = useChartTheme();
  const data = nights.map((n) => ({ date: n.date, day: n.day, note: n.note, ...n.hotels[hotelKey] }));
  return (
    <>
      <Legend items={[
        { label: "Forecast occ", color: t.mForecast, line: true },
        { label: "On the books occ", color: t.mOtbLine, line: true },
        { label: "Last year occ", color: t.mLy, line: true, dashed: true },
        { label: `Flag lines ${pct(thresholds.low)} / ${pct(thresholds.high)}`, color: t.ink3, line: true, dashed: true },
      ]} />
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 18, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={t.line} />
          {holidayAreas(nights, t)}
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tickDate(nights)} interval={2} />
          <YAxis {...axisProps(t)} axisLine={false} tickFormatter={(v) => pct(v)} domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} width={44} />
          <ReferenceLine y={thresholds.low} stroke={t.critical} strokeDasharray="4 4" strokeOpacity={0.6} />
          <ReferenceLine y={thresholds.high} stroke={t.good} strokeDasharray="4 4" strokeOpacity={0.7} />
          <Tooltip cursor={{ stroke: t.axis }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} badge={d.note && <span className="badge low">{d.note}</span>} rows={[
              { label: "Forecast", value: `${pct(d.fc_occ, 1)} · ${num(d.forecast)} rooms`, color: t.mForecast, line: true },
              { label: "On the books", value: `${pct(d.otb_occ, 1)} · ${num(d.otb)}`, color: t.mOtbLine, line: true },
              { label: "Last year", value: `${pct(d.ly_occ, 1)} · ${num(d.ly)}`, color: t.mLy, line: true, dashed: true },
              { sep: true },
              { label: "Forecast vs last year", value: pts((d.fc_occ - d.ly_occ) * 100) },
            ]} />;
          }} />
          <Line dataKey="ly_occ" stroke={t.mLy} strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 4 }} />
          <Line dataKey="otb_occ" stroke={t.mOtbLine} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          <Line dataKey="fc_occ" stroke={t.mForecast} strokeWidth={2.5} dot={{ r: 2.5, fill: t.mForecast, strokeWidth: 0 }} activeDot={{ r: 5, stroke: t.surface, strokeWidth: 2 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </>
  );
}

export function RoomNightsChart({ nights, hotelKey, inventory }) {
  const t = useChartTheme();
  const data = nights.map((n) => {
    const h = n.hotels[hotelKey];
    return { date: n.date, day: n.day, note: n.note, otb: h.otb, pickup: Math.max(0, h.forecast - h.otb), forecast: h.forecast, ly: h.ly };
  });
  return (
    <>
      <Legend items={[
        { label: "On the books", color: t.mOtb },
        { label: "Expected pickup to forecast", color: t.mPickup },
        { label: "Last year", color: t.mLy, line: true, dashed: true },
        { label: `Rooms available (${num(inventory)})`, color: t.ink3, line: true, dashed: true },
      ]} />
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 18, right: 12, left: 0, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke={t.line} />
          {holidayAreas(nights, t)}
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tickDate(nights)} interval={4} />
          <YAxis {...axisProps(t)} axisLine={false} width={44} />
          <ReferenceLine y={inventory} stroke={t.ink3} strokeDasharray="4 4" ifOverflow="extendDomain" />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} badge={d.note && <span className="badge low">{d.note}</span>} rows={[
              { label: "On the books", value: num(d.otb), color: t.mOtb },
              { label: "Expected pickup", value: `+${num(d.pickup)}`, color: t.mPickup },
              { label: "Forecast", value: num(d.forecast) },
              { label: "Last year", value: num(d.ly), color: t.mLy, line: true, dashed: true },
              { sep: true },
              { label: "Forecast vs last year", value: signed(d.forecast - d.ly) },
            ]} />;
          }} />
          <Bar dataKey="otb" stackId="a" fill={t.mOtb} stroke={t.surface} strokeWidth={1} />
          <Bar dataKey="pickup" stackId="a" fill={t.mPickup} stroke={t.surface} strokeWidth={1} radius={[4, 4, 0, 0]} />
          <Line dataKey="ly" stroke={t.mLy} strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 4 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </>
  );
}

export function PickupChart({ nights, hotels, hotelKey }) {
  const t = useChartTheme();
  const keys = hotelKey === "all" ? hotels : [hotelKey];
  const data = nights.map((n) => {
    const row = { date: n.date, day: n.day, note: n.note };
    keys.forEach((h) => { row[h] = n.hotels[h].pickup7; });
    row.total = keys.reduce((a, h) => a + row[h], 0);
    return row;
  });
  return (
    <>
      {keys.length > 1 && <Legend items={keys.map((h) => ({ label: h, color: hotelColor(t, h, hotels) }))} />}
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} stackOffset="sign" margin={{ top: 12, right: 12, left: 0, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tickDate(nights)} interval={4} />
          <YAxis {...axisProps(t)} axisLine={false} width={40} />
          <ReferenceLine y={0} stroke={t.axis} />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} rows={[
              ...keys.map((h) => ({ label: h, value: signed(d[h]), color: hotelColor(t, h, hotels) })),
              ...(keys.length > 1 ? [{ sep: true }, { label: "Total", value: signed(d.total) }] : []),
            ]} foot="Rooms gained on the books vs the report 7 days ago" />;
          }} />
          {keys.map((h, i) => (
            <Bar key={h} dataKey={h} stackId="p" fill={hotelColor(t, h, hotels)} stroke={t.surface} strokeWidth={1}>
              {keys.length === 1 && data.map((d) => <Cell key={d.date} fill={d[h] < 0 ? t.neg : hotelColor(t, h, hotels)} />)}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function WeekdayChart({ nights, hotels, inventory }) {
  const t = useChartTheme();
  const data = WD.map((day) => {
    const sel = nights.filter((n) => n.day === day);
    const row = { day, nights: sel.length };
    hotels.forEach((h) => {
      const cap = inventory[h] * sel.length;
      row[h] = cap ? sel.reduce((a, n) => a + n.hotels[h].forecast, 0) / cap : null;
      row[`${h}__ly`] = cap ? sel.reduce((a, n) => a + n.hotels[h].ly, 0) / cap : null;
    });
    return row;
  });
  return (
    <>
      <Legend items={hotels.map((h) => ({ label: h, color: hotelColor(t, h, hotels) }))} />
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }} barGap={2} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="day" {...axisProps(t)} />
          <YAxis {...axisProps(t)} axisLine={false} tickFormatter={(v) => pct(v)} domain={[0, 1]} width={44} />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={`${d.day} · ${d.nights} nights`} rows={hotels.map((h) => ({
              label: h, value: `${pct(d[h])} (LY ${pct(d[`${h}__ly`])})`, color: hotelColor(t, h, hotels),
            }))} foot="Average forecast occupancy for this weekday" />;
          }} />
          {hotels.map((h) => <Bar key={h} dataKey={h} fill={hotelColor(t, h, hotels)} radius={[4, 4, 0, 0]} />)}
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

export function AccuracyChart({ accuracy, hotels }) {
  const t = useChartTheme();
  const data = accuracy.buckets.map((b) => {
    const row = { bucket: b.replace(" days out", "") };
    accuracy.miss.forEach((m) => { row[m.hotel] = m.by_bucket[b]; });
    return row;
  });
  const names = accuracy.miss.map((m) => m.hotel);
  return (
    <>
      <Legend items={names.map((h) => ({ label: h, color: hotelColor(t, h, hotels) }))} />
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }} barGap={2} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="bucket" {...axisProps(t)} label={{ value: "Days before arrival", position: "insideBottom", offset: -2, fill: t.ink2, fontSize: 11 }} height={36} />
          <YAxis {...axisProps(t)} axisLine={false} width={40} tickFormatter={(v) => `${v}`} />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={`${d.bucket} days out`} rows={names.map((h) => ({
              label: h, value: `${num(d[h], 1)} pts`, color: hotelColor(t, h, hotels),
            }))} foot="Average miss in occupancy points, either direction" />;
          }} />
          {names.map((h) => <Bar key={h} dataKey={h} fill={hotelColor(t, h, hotels)} radius={[4, 4, 0, 0]} />)}
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}
