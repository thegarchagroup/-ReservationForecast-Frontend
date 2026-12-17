import Icon from "./Icon.jsx";

/** delta: { value, label, goodWhenUp=true, text } */
export default function KpiTile({ label, value, foot, delta, meter, accent, icon }) {
  const dir = delta?.value > 0 ? "up" : delta?.value < 0 ? "down" : null;
  const good = delta && (delta.goodWhenUp === false ? dir === "down" : dir === "up");
  return (
    <div className={`kpi ${accent ? "accent" : ""}`}>
      <div className="kpi-label">{icon && <Icon name={icon} size={14} />}{label}</div>
      <div className="kpi-value tabular">{value}</div>
      {meter != null && (
        <div className="meter" role="img" aria-label={`${Math.round(meter * 100)}%`}>
          <span style={{ width: `${Math.min(100, Math.max(0, meter * 100))}%` }} />
        </div>
      )}
      {(foot || delta) && (
        <div className="kpi-foot">
          {delta && dir && (
            <span className={`delta ${good ? "up" : "down"}`}>
              <Icon name={dir} size={12} stroke={2.5} />
              {delta.text}
            </span>
          )}
          {delta && !dir && <span className="delta">{delta.text}</span>}
          {foot && <span>{foot}</span>}
        </div>
      )}
    </div>
  );
}
