import { useEffect, useState } from "react";

const read = () => (window.location.hash.replace(/^#\/?/, "") || "overview").split("?")[0];

export function useHashRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const go = (r) => {
    window.location.hash = `/${r}`;
    window.scrollTo({ top: 0 });
  };
  return [route, go];
}
