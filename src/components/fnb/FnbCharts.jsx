import {
  Area, Bar, LabelList, BarChart, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis,
} from "recharts";
import { useChartTheme, hotelColor } from "../../hooks/useChartTheme.js";
import { TooltipBox, axisProps, Legend } from "../charts/ChartTooltip.jsx";
import { dayDate, num, pct, shortDate } from "../../utils/format.js";

const tick = (byDate) => (d) => `${(byDate[d]?.day || "").slice(0, 2)} ${shortDate(d)}`;

export function DailyCoversChart({ days }) {
  const t = useChartTheme();
  const byDate = Object.fromEntries(days.map((d) => [d.date, d]));
  return (
    <>
      <Legend items={[
        { label: "On the books", color: t.mOtb },
        { label: "Expected pickup", color: t.mPickup },
      ]} />
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={days} margin={{ top: 18, right: 12, left: 0, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tick(byDate)} interval={2} />
          <YAxis {...axisProps(t)} axisLine={false} width={44} />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} rows={[
              { label: "On the books", value: num(d.otb), color: t.mOtb },
              { label: "Expected pickup", value: `+${num(d.pickup)}`, color: t.mPickup },
              { label: "Projected covers", value: num(d.projected) },
              { sep: true },
              { label: "Capacity", value: num(d.capacity) },
              { label: "Projected occupancy", value: pct(d.occ, 1) },
              { label: "Reservations", value: num(d.reservations) },
            ]} />;
          }} />
          <Bar dataKey="otb" stackId="c" fill={t.mOtb} stroke={t.surface} strokeWidth={1} />
          <Bar dataKey="pickup" stackId="c" fill={t.mPickup} stroke={t.surface} strokeWidth={1} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

export function OccupancyTrend({ days }) {
  const t = useChartTheme();
  const byDate = Object.fromEntries(days.map((d) => [d.date, d]));
  return (
    <>
      <Legend items={[
        { label: "Projected occupancy", color: t.mForecast, line: true },
        { label: "On the books occupancy", color: t.mOtbLine, line: true },
      ]} />
      <ResponsiveContainer width="100%" height={240}>
        <ComposedChart data={days} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tick(byDate)} interval={4} />
          <YAxis {...axisProps(t)} axisLine={false} width={44} tickFormatter={(v) => pct(v)} domain={[0, (m) => Math.max(0.6, Math.ceil(m * 10) / 10)]} />
          <ReferenceLine y={0.3} stroke={t.critical} strokeDasharray="4 4" strokeOpacity={0.5} />
          <ReferenceLine y={0.6} stroke={t.good} strokeDasharray="4 4" strokeOpacity={0.6} />
          <Tooltip cursor={{ stroke: t.axis }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} rows={[
              { label: "Projected", value: pct(d.occ, 1), color: t.mForecast, line: true },
              { label: "On the books", value: pct(d.otb_occ, 1), color: t.mOtbLine, line: true },
            ]} foot="Dashed lines: 30% and 60%, the workbook's colour bands" />;
          }} />
          <Area dataKey="occ" stroke={t.mForecast} strokeWidth={2.5} fill={t.mForecast} fillOpacity={0.1} dot={false} activeDot={{ r: 5, stroke: t.surface, strokeWidth: 2 }} />
          <Line dataKey="otb_occ" stroke={t.mOtbLine} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </>
  );
}

export function ServiceBars({ services, hotels }) {
  const t = useChartTheme();
  const data = [...services].sort((a, b) => b.projected - a.projected);
  return (
    <>
      <Legend items={[{ label: "On the books", color: t.mOtb }, { label: "Expected pickup", color: t.mPickup }]} />
      <ResponsiveContainer width="100%" height={Math.max(220, data.length * 38 + 30)}>
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 84, left: 0, bottom: 0 }} barCategoryGap="24%">
          <CartesianGrid horizontal={false} stroke={t.line} />
          <XAxis type="number" {...axisProps(t)} />
          <YAxis type="category" dataKey="service" width={160} {...axisProps(t)} axisLine={false}
            tick={({ x, y, payload }) => {
              const s = data.find((d) => d.service === payload.value);
              return (
                <g transform={`translate(${x},${y})`}>
                  <circle cx={-150} cy={0} r={4} fill={hotelColor(t, s?.hotel, hotels)} />
                  <text x={-140} y={4} fill={t.ink} fontSize={12} textAnchor="start">{payload.value}</text>
                </g>
              );
            }} />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={d.service} badge={<span className="badge neutral">{d.hotel}</span>} rows={[
              { label: "On the books", value: num(d.otb), color: t.mOtb },
              { label: "Expected pickup", value: `+${num(d.pickup)}`, color: t.mPickup },
              { label: "Projected", value: num(d.projected) },
              { sep: true },
              { label: "Capacity", value: num(d.capacity) },
              { label: "Projected occupancy", value: pct(d.occ, 1) },
            ]} />;
          }} />
          <Bar dataKey="otb" stackId="s" fill={t.mOtb} stroke={t.surface} strokeWidth={1} />
          <Bar dataKey="pickup" stackId="s" fill={t.mPickup} stroke={t.surface} strokeWidth={1} radius={[0, 4, 4, 0]}>
            <LabelList dataKey="projected" content={({ x, y, width, height, index }) => (
              <text x={x + width + 6} y={y + height / 2 + 4} fill={t.ink2} fontSize={11.5}>
                {num(data[index].projected)} · {pct(data[index].occ)}
              </text>
            )} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function WeekdayCovers({ rows, hotels }) {
  const t = useChartTheme();
  const present = hotels.filter((h) => rows.some((r) => r.hotel === h));
  const data = WD.map((day) => {
    const sel = rows.filter((r) => r.day === day);
    const dates = new Set(sel.map((r) => r.date)).size || 1;
    const row = { day, dates };
    present.forEach((h) => { row[h] = sel.filter((r) => r.hotel === h).reduce((a, r) => a + r.projected, 0) / dates; });
    return row;
  });
  return (
    <>
      <Legend items={present.map((h) => ({ label: h, color: hotelColor(t, h, hotels) }))} />
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }} barGap={2} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="day" {...axisProps(t)} />
          <YAxis {...axisProps(t)} axisLine={false} width={40} />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={`${d.day} · average of ${d.dates} days`} rows={present.map((h) => ({
              label: h, value: `${num(d[h], 0)} covers`, color: hotelColor(t, h, hotels),
            }))} />;
          }} />
          {present.map((h) => <Bar key={h} dataKey={h} fill={hotelColor(t, h, hotels)} radius={[4, 4, 0, 0]} />)}
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

/** Booking pace: covers typically on the books N days out, with this month's actual OTB as dots. */
export function PaceChart({ curve, points }) {
  const t = useChartTheme();
  if (!curve) return <div className="state small">No pickup history for this service and day.</div>;
  const typical = curve.typical ?? curve.curve[curve.curve.length - 1];
  const data = curve.curve.map((p, d) => ({ d, booked: Math.max(0, typical - p), pickup: p }));
  return (
    <>
      <Legend items={[
        { label: "Typically booked by this point", color: t.mForecast, line: true },
        { label: "On the books now (upcoming dates)", color: t.hotel2 },
        { label: `Typical final covers (${num(typical, 1)})`, color: t.ink3, line: true, dashed: true },
      ]} />
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="d" type="number" domain={[0, 30]} reversed ticks={[30, 25, 20, 15, 10, 5, 0]} {...axisProps(t)}
            label={{ value: "Days before the date", position: "insideBottom", offset: -6, fill: t.ink2, fontSize: 11 }} height={40} />
          <YAxis {...axisProps(t)} axisLine={false} width={40} />
          <ReferenceLine y={typical} stroke={t.ink3} strokeDasharray="4 4" />
          <Tooltip cursor={{ stroke: t.axis }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const p = payload.find((x) => x.payload?.date) ;
            if (p) {
              const d = p.payload;
              return <TooltipBox title={dayDate(d.date, d.dayName)} rows={[
                { label: "On the books", value: num(d.otb), color: t.hotel2 },
                { label: "Typical at this point", value: num(d.expected, 1) },
                { label: "Projected", value: num(d.projected) },
              ]} foot={d.otb >= d.expected ? "Ahead of the usual pace" : "Behind the usual pace"} />;
            }
            const d = payload[0].payload;
            return <TooltipBox title={`${d.d} days out`} rows={[
              { label: "Typically booked", value: num(d.booked, 1), color: t.mForecast, line: true },
              { label: "Still to come", value: num(d.pickup, 1) },
            ]} />;
          }} />
          <Area dataKey="booked" type="stepAfter" stroke={t.mForecast} strokeWidth={2} fill={t.mForecast} fillOpacity={0.08} dot={false} isAnimationActive={false} />
          <Scatter data={points} dataKey="otb" fill={t.hotel2} stroke={t.surface} strokeWidth={2} shape="circle" r={6} />
        </ComposedChart>
      </ResponsiveContainer>
    </>
  );
}
