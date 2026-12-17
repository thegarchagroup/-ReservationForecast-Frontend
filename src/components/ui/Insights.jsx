import Icon from "./Icon.jsx";

export default function Insights({ items }) {
  return (
    <ul className="insights">
      {items.map((t, i) => (
        <li key={i}>
          <span className="ic"><Icon name="spark" size={13} /></span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
