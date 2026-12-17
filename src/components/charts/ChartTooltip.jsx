/** Generic tooltip body. rows: [{ label, value, color, dashed }] */
export function TooltipBox({ title, badge, rows, foot }) {
  return (
    <div className="tt">
      <div className="tt-title">{title}{badge}</div>
      {rows.map((r, i) =>
        r.sep ? <div key={i} className="tt-sep" /> : (
          <div key={i} className="tt-row">
            <span className="k">
              {r.color && (r.line
                ? <span style={{ width: 12, borderTop: `2px ${r.dashed ? "dashed" : "solid"} ${r.color}` }} />
                : <span className="swatch" style={{ background: r.color }} />)}
              {r.label}
            </span>
            <span className="v">{r.value}</span>
          </div>
        )
      )}
      {foot && <div className="tt-sep" />}
      {foot && <div className="small muted">{foot}</div>}
    </div>
  );
}

/** Axis + grid defaults so every chart looks the same */
export function axisProps(t) {
  return {
    tick: { fill: t.ink2, fontSize: 11.5 },
    axisLine: { stroke: t.axis },
    tickLine: false,
  };
}

export function Legend({ items }) {
  return (
    <div className="legend">
      {items.map((i) => (
        <span key={i.label}>
          {i.line
            ? <span className="line-key" style={{ borderColor: i.color, borderTopStyle: i.dashed ? "dashed" : "solid" }} />
            : <span className="swatch" style={{ background: i.color }} />}
          {i.label}
        </span>
      ))}
    </div>
  );
}
