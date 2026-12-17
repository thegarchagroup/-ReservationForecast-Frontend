import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { hotelVar } from "../hooks/useChartTheme.js";
import Card from "../components/ui/Card.jsx";
import KpiTile from "../components/ui/KpiTile.jsx";
import Insights from "../components/ui/Insights.jsx";
import Icon from "../components/ui/Icon.jsx";
import { ErrorState, Loading } from "../components/ui/States.jsx";
import ThisWeek from "../components/overview/ThisWeek.jsx";
import { Bullet, BulletLegend } from "../components/rooms/HotelCompare.jsx";
import { FnbOccLines, HotelCoversStack, HotelOccLines } from "../components/overview/OverviewCharts.jsx";
import { dayDate, num, pct, pts, shortDate, signed } from "../utils/format.js";

export default function OverviewPage({ go }) {
  const { data, error, loading, reload } = useApi(api.overview);
  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;

  const all = data.cards.find((c) => c.hotel === "all") || {};
  const hotelCards = data.cards.filter((c) => c.hotel !== "all");
  const flags = data.flags || [];
  const lows = flags.filter((f) => f.flag === "Low").length;
  const highs = flags.length - lows;

  return (
    <>
      {Object.entries(data.errors || {}).map(([k, v]) => (
        <div key={k} className="notice"><Icon name="alert" /> {k === "fnb" ? "F&B" : "Rooms"} data is unavailable: {v}</div>
      ))}
      <div className="page-head">
        <div>
          <h1>Cluster overview</h1>
          <div className="sub">
            {data.rooms_window && <>Rooms: {shortDate(data.rooms_window.start)} to {shortDate(data.rooms_window.end)}. </>}
            {data.fnb_as_of && <>F&B: OTB as at {shortDate(data.fnb_as_of)}. </>}
            Maxwell, Serangoon House and Vagabond.
          </div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => go("rooms")}><Icon name="bed" size={14} /> Rooms detail</button>
          <button className="btn" onClick={() => go("fnb")}><Icon name="fnb" size={14} /> F&B detail</button>
        </div>
      </div>

      <div className="kpis">
        {all.rooms && <>
          <KpiTile accent label="Rooms forecast occupancy" value={pct(all.rooms.fc_occ, 1)} meter={all.rooms.fc_occ}
            delta={{ value: all.rooms.fc_vs_ly_pts, text: `${pts(all.rooms.fc_vs_ly_pts)} vs last year` }} />
          <KpiTile icon="bed" label="Forecast room nights" value={num(all.rooms.forecast)} foot={`${num(all.rooms.otb)} on the books (${pct(all.rooms.otb_occ)})`} />
          <KpiTile icon="activity" label="Rooms pickup last 7 days" value={signed(all.rooms.pickup7)}
            delta={{ value: all.rooms.pickup7, text: "room nights" }} />
        </>}
        {all.fnb && <>
          <KpiTile icon="fnb" label="F&B projected covers" value={num(all.fnb.projected)} meter={all.fnb.occ}
            foot={`${pct(all.fnb.occ, 1)} of ${num(all.fnb.capacity)} seats`} />
          <KpiTile icon="cal" label="F&B covers on the books" value={num(all.fnb.otb)} foot={`${pct(all.fnb.otb / all.fnb.projected)} of the projection`} />
        </>}
        <KpiTile icon="alert" label="Rooms nights flagged (14 days)" value={num(flags.length)} foot={`${lows} low · ${highs} high`} />
      </div>

      <ThisWeek week={data.this_week} hotels={data.hotels} />

      <div className="grid g-3">
        {hotelCards.map((c) => (
          <div key={c.hotel} className="card hotel-card" style={{ "--hc": hotelVar(c.hotel) }}>
            <h3><span className="dot" style={{ background: hotelVar(c.hotel) }} />{c.hotel}
              {c.rooms && <span className="badge neutral" style={{ marginLeft: "auto" }}>{c.rooms.rooms} rooms</span>}
            </h3>
            {c.rooms && (
              <div>
                <div className="split">
                  <div>
                    <div className="stat-label">Rooms forecast</div>
                    <div className="stat-value tabular">{pct(c.rooms.fc_occ, 1)}</div>
                    <div className={`stat-foot delta ${c.rooms.fc_vs_ly_pts >= 0 ? "up" : "down"}`}>{pts(c.rooms.fc_vs_ly_pts)} vs LY</div>
                  </div>
                  <div>
                    <div className="stat-label">On the books</div>
                    <div className="stat-value tabular">{pct(c.rooms.otb_occ, 1)}</div>
                    <div className="stat-foot">pickup 7d <b className={`delta ${c.rooms.pickup7 >= 0 ? "up" : "down"}`}>{signed(c.rooms.pickup7)}</b></div>
                  </div>
                </div>
                <div style={{ marginTop: 10 }}><Bullet otb={c.rooms.otb_occ} fc={c.rooms.fc_occ} ly={c.rooms.ly_occ} /></div>
              </div>
            )}
            {c.fnb && (
              <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                <div className="split">
                  <div>
                    <div className="stat-label">F&B projected</div>
                    <div className="stat-value tabular">{num(c.fnb.projected)}</div>
                    <div className="stat-foot">covers · {num(c.fnb.otb)} booked</div>
                  </div>
                  <div>
                    <div className="stat-label">Seat occupancy</div>
                    <div className="stat-value tabular">{pct(c.fnb.occ, 1)}</div>
                    <div className="stat-foot">of {num(c.fnb.capacity)} seats</div>
                  </div>
                </div>
                <div className="chips" style={{ marginTop: 10 }}>
                  {c.fnb.outlets.map((o) => <span key={o} className="badge neutral">{o}</span>)}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <BulletLegend />

      <div className="grid g-2-1">
        <Card title="Rooms: forecast occupancy by night" sub="Each hotel against the cluster average.">
          <HotelOccLines daily={data.daily} hotels={data.hotels} />
        </Card>
        <Card title="What stands out" sub="From the latest rooms and F&B files.">
          <Insights items={data.insights} />
        </Card>
      </div>

      <div className="grid g-2">
        <Card title="F&B: projected covers by day" sub="All outlets, stacked by hotel.">
          <HotelCoversStack daily={data.daily} hotels={data.hotels} />
        </Card>
        <Card title="F&B: projected seat occupancy by day" sub="How full each hotel's outlets are projected to be, against all outlets together.">
          <FnbOccLines daily={data.daily} hotels={data.hotels} />
        </Card>
      </div>

    </>
  );
}