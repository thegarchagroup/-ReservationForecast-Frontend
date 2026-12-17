/** options: [{ value, label, color? }] */
export default function Segmented({ options, value, onChange, size, ariaLabel }) {
  return (
    <div className={`segmented ${size === "sm" ? "sm" : ""}`} role="tablist" aria-label={ariaLabel}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value}
          className={value === o.value ? "active" : ""} onClick={() => onChange(o.value)}>
          {o.color && <span className="dot" style={{ background: o.color }} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}
