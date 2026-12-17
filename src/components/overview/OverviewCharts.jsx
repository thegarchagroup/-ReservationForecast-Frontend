import { Bar, BarChart, CartesianGrid, ComposedChart, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceArea } from "recharts";
import { useChartTheme, hotelColor } from "../../hooks/useChartTheme.js";
import { TooltipBox, axisProps, Legend } from "../charts/ChartTooltip.jsx";
import { dayDate, num, pct, shortDate } from "../../utils/format.js";
import { holidayRanges } from "../rooms/RoomsCharts.jsx";

const tick = (daily) => (d) => {
  const r = daily.find((x) => x.date === d);
  return `${(r?.day || "").slice(0, 2)} ${shortDate(d)}`;
};

export function HotelOccLines({ daily, hotels }) {
  const t = useChartTheme();
  return (
    <>
      <Legend items={[...hotels.map((h) => ({ label: h, color: hotelColor(t, h, hotels), line: true })), { label: "All hotels", color: t.ink, line: true, dashed: true }]} />
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={daily} margin={{ top: 18, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={t.line} />
          {holidayRanges(daily).map(([a, b]) => (
            <ReferenceArea key={a} x1={a} x2={b} fill={t.holiday} strokeOpacity={0} label={{ value: "Holidays", position: "insideTop", fill: t.ink2, fontSize: 11 }} />
          ))}
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tick(daily)} interval={3} />
          <YAxis {...axisProps(t)} axisLine={false} width={44} tickFormatter={(v) => pct(v)} domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} />
          <Tooltip cursor={{ stroke: t.axis }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} badge={d.note && <span className="badge low">{d.note}</span>} rows={[
              ...hotels.map((h) => ({ label: h, value: `${pct(d[`${h}__occ`])} · ${num(d[`${h}__rooms`])} rooms`, color: hotelColor(t, h, hotels), line: true })),
              { sep: true },
              { label: "All hotels", value: `${pct(d.all__occ)} · ${num(d.all__rooms)} rooms`, color: t.ink, line: true, dashed: true },
            ]} />;
          }} />
          {hotels.map((h) => (
            <Line key={h} dataKey={`${h}__occ`} stroke={hotelColor(t, h, hotels)} strokeWidth={2} dot={false} activeDot={{ r: 4, stroke: t.surface, strokeWidth: 2 }} />
          ))}
          <Line dataKey="all__occ" stroke={t.ink} strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 4 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </>
  );
}

export function HotelCoversStack({ daily, hotels }) {
  const t = useChartTheme();
  const present = hotels.filter((h) => daily.some((d) => d[`${h}__covers`] != null));
  return (
    <>
      <Legend items={present.map((h) => ({ label: h, color: hotelColor(t, h, hotels) }))} />
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={daily} margin={{ top: 18, right: 12, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tick(daily)} interval={3} />
          <YAxis {...axisProps(t)} axisLine={false} width={44} />
          <Tooltip cursor={{ fill: t.surface2 }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} rows={[
              ...present.map((h) => ({ label: h, value: num(d[`${h}__covers`]), color: hotelColor(t, h, hotels) })),
              { sep: true }, { label: "All outlets", value: num(d.all__covers) },
            ]} />;
          }} />
          {present.map((h, i) => (
            <Bar key={h} dataKey={`${h}__covers`} stackId="c" fill={hotelColor(t, h, hotels)} stroke={t.surface} strokeWidth={1}
              radius={i === present.length - 1 ? [4, 4, 0, 0] : 0} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

export function FnbOccLines({ daily, hotels }) {
  const t = useChartTheme();
  const present = hotels.filter((h) => daily.some((d) => d[`${h}__fnb_occ`] != null));
  const max = Math.max(0.5, ...daily.flatMap((d) => present.map((h) => d[`${h}__fnb_occ`] ?? 0)));
  const top = Math.ceil(max * 4) / 4;
  const ticks = Array.from({ length: Math.round(top * 4) + 1 }, (_, i) => i / 4);
  return (
    <>
      <Legend items={[...present.map((h) => ({ label: h, color: hotelColor(t, h, hotels), line: true })), { label: "All outlets", color: t.ink, line: true, dashed: true }]} />
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={daily} margin={{ top: 18, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={t.line} />
          <XAxis dataKey="date" {...axisProps(t)} tickFormatter={tick(daily)} interval={3} />
          <YAxis {...axisProps(t)} axisLine={false} width={44} tickFormatter={(v) => pct(v)} domain={[0, top]} ticks={ticks} />
          <ReferenceLine y={1} stroke={t.critical} strokeDasharray="4 4" strokeOpacity={0.6} label={{ value: "All seats", position: "insideTopRight", fill: t.ink2, fontSize: 11 }} />
          <Tooltip cursor={{ stroke: t.axis }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return <TooltipBox title={dayDate(d.date, d.day)} rows={[
              ...present.map((h) => ({ label: h, value: `${pct(d[`${h}__fnb_occ`])} · ${num(d[`${h}__covers`])} covers`, color: hotelColor(t, h, hotels), line: true })),
              { sep: true },
              { label: "All outlets", value: `${pct(d.all__fnb_occ)} · ${num(d.all__covers)} covers`, color: t.ink, line: true, dashed: true },
            ]} foot="Projected covers ÷ seats × turns of the services open that day" />;
          }} />
          {present.map((h) => (
            <Line key={h} dataKey={`${h}__fnb_occ`} stroke={hotelColor(t, h, hotels)} strokeWidth={2} dot={false} activeDot={{ r: 4, stroke: t.surface, strokeWidth: 2 }} />
          ))}
          <Line dataKey="all__fnb_occ" stroke={t.ink} strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </>
  );
}