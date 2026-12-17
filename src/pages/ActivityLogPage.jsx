import { useState } from "react";
import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import Card from "../components/ui/Card.jsx";
import Icon from "../components/ui/Icon.jsx";
import Segmented from "../components/ui/Segmented.jsx";
import { ErrorState, Loading } from "../components/ui/States.jsx";
import { ago, dateTime, num } from "../utils/format.js";

const TYPE_ICON = { structure: "layers", data_source: "db", refresh: "refresh", error: "alert" };
const TYPE_LABEL = { structure: "Structure", data_source: "Data source", refresh: "Data refresh", error: "Error" };
const SOURCE_LABEL = { hub: "Hub", rooms: "Rooms", fnb: "F&B" };

export default function ActivityLogPage() {
  const [source, setSource] = useState("");
  const [type, setType] = useState("");
  const { data, error, loading, reload } = useApi(() => api.activity({ source, type, limit: 500 }), [source, type]);
  const sources = useApi(api.sources);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Activity Log</h1>
          <div className="sub">Structural changes and data source changes to this hub: data sources added or moved, sheets or columns changing in the workbooks, new file versions loaded, and failed loads.</div>
        </div>
      </div>

      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <Card title="Hub activity"
          actions={
            <>
              <Segmented size="sm" value={source} onChange={setSource} ariaLabel="Source"
                options={[{ value: "", label: "All" }, { value: "hub", label: "Hub" }, { value: "rooms", label: "Rooms" }, { value: "fnb", label: "F&B" }]} />
              <select className="select" value={type} onChange={(e) => setType(e.target.value)} aria-label="Type">
                <option value="">All changes</option>
                {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </>
          }>
          {loading && !data ? <Loading height={200} /> : error && !data ? <ErrorState error={error} onRetry={reload} /> : (
            data.entries.length === 0 ? <div className="state small">No entries for this filter.</div> : (
              <ul className="timeline">
                {data.entries.map((e) => (
                  <li key={e.id}>
                    <span className={`tl-icon ${e.type}`}><Icon name={TYPE_ICON[e.type]} size={16} /></span>
                    <div>
                      <div className="tl-title">{e.title}</div>
                      {e.detail && <div className="tl-detail">{e.detail}</div>}
                      {e.data?.changes?.length > 0 && (
                        <ul className="tl-detail" style={{ margin: "4px 0 0", paddingLeft: 18 }}>{e.data.changes.map((c) => <li key={c}>{c}</li>)}</ul>
                      )}
                      <div style={{ marginTop: 6, display: "flex", gap: 6 }}>
                        <span className="badge neutral">{SOURCE_LABEL[e.source] || e.source}</span>
                        <span className="badge accent">{TYPE_LABEL[e.type] || e.type}</span>
                      </div>
                    </div>
                    <div className="tl-time" title={e.timestamp}>{dateTime(e.timestamp)}<br /><span className="small">{ago(e.timestamp)}</span></div>
                  </li>
                ))}
              </ul>
            )
          )}
        </Card>

        <div className="grid" style={{ gap: 20 }}>
          <Card title="Data sources" sub="Read only. Checked for a new version every few minutes.">
            {(sources.data || []).map((s) => (
              <div key={s.key} className="source-row">
                <div>
                  <div style={{ fontWeight: 650, display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                    <span className="dot" style={{ background: s.error ? "var(--critical)" : s.file ? "var(--good)" : "var(--ink-3)" }} />
                    {s.label}
                  </div>
                  <dl className="kv">
                    <dt>Source</dt><dd>{s.mode === "dropbox" ? "Dropbox" : "Local file"}</dd>
                    <dt>Location</dt><dd>{s.location.replace(/^(dropbox|local):/, "")}</dd>
                    <dt>File</dt><dd>{s.file?.name || "–"}</dd>
                    <dt>Last modified</dt><dd>{dateTime(s.file?.modified)}</dd>
                    <dt>Size</dt><dd>{s.file ? `${num(s.file.size / 1024, 0)} KB` : "–"}</dd>
                    <dt>Loaded</dt><dd>{dateTime(s.loaded_at)}</dd>
                    {s.error && <><dt>Last error</dt><dd style={{ color: "var(--critical-ink)" }}>{s.error}</dd></>}
                  </dl>
                </div>
              </div>
            ))}
          </Card>

          {data?.workbook_logs?.rooms?.length > 0 && (
            <Card title="Rooms workbook's own log" sub="Rows from the Activity Log tab inside the rooms file.">
              <ul className="timeline">
                {data.workbook_logs.rooms.map((e, i) => (
                  <li key={i} style={{ gridTemplateColumns: "1fr" }}>
                    <div>
                      <div className="tl-title">{e.change}</div>
                      <div className="tl-detail">{e.detail}</div>
                      <div className="small muted" style={{ marginTop: 4 }}>{dateTime(e.timestamp)}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
