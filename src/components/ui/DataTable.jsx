import { useMemo, useState } from "react";
import Icon from "./Icon.jsx";
import { downloadCsv } from "../../utils/csv.js";

/**
 * columns: [{ key, label, num?, render?(row), sortValue?(row), csv?(row), width? }]
 * total: optional row object rendered at the bottom (not sorted)
 */
export default function DataTable({
  columns, rows, total, filename, searchable = false, pageSize = 0, maxHeight, initialSort,
}) {
  const [sort, setSort] = useState(initialSort || null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    if (!query) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) => columns.some((c) => String(c.csv ? c.csv(r) : r[c.key] ?? "").toLowerCase().includes(q)));
  }, [rows, query, columns]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const col = columns.find((c) => c.key === sort.key);
    const val = (r) => (col?.sortValue ? col.sortValue(r) : r[sort.key]);
    return [...filtered].sort((a, b) => {
      const x = val(a), y = val(b);
      if (x == null) return 1;
      if (y == null) return -1;
      const cmp = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sort, columns]);

  const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const shown = pageSize ? sorted.slice(page * pageSize, page * pageSize + pageSize) : sorted;

  const toggle = (key) =>
    setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));

  return (
    <div>
      {(searchable || filename) && (
        <div className="table-foot" style={{ marginTop: 0, marginBottom: 10 }}>
          {searchable && (
            <input className="search" placeholder="Search…" value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(0); }} aria-label="Search table" />
          )}
          <span>{sorted.length} rows</span>
          {filename && (
            <button className="btn" style={{ marginLeft: "auto" }} onClick={() => downloadCsv(filename, columns, sorted)}>
              <Icon name="download" size={14} /> Export CSV
            </button>
          )}
        </div>
      )}
      <div className="table-wrap" style={{ maxHeight }}>
        <table className="data">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={c.num ? "num" : ""} onClick={() => toggle(c.key)} style={{ width: c.width }}
                  aria-sort={sort?.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                  {c.label}
                  <span className="sort-ind">{sort?.key === c.key ? (sort.dir === "asc" ? "▲" : "▼") : ""}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={r.id ?? i}>
                {columns.map((c) => (
                  <td key={c.key} className={c.num ? "num" : ""}>{c.render ? c.render(r) : r[c.key]}</td>
                ))}
              </tr>
            ))}
            {total && (
              <tr className="total">
                {columns.map((c) => (
                  <td key={c.key} className={c.num ? "num" : ""}>{c.render ? c.render(total) : total[c.key]}</td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pageSize > 0 && pages > 1 && (
        <div className="table-foot">
          <button className="btn" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span>Page {page + 1} of {pages}</span>
          <button className="btn" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

export function CellBar({ value, max = 1, label, color }) {
  const w = value == null ? 0 : Math.min(100, (value / max) * 100);
  return (
    <span className="cell-bar">
      <span>{label}</span>
      <span className="track"><span style={{ width: `${w}%`, background: color }} /></span>
    </span>
  );
}
