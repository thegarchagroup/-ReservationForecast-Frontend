import { useCallback, useEffect, useRef, useState } from "react";
import { useRefreshKey } from "./refreshContext.jsx";

/** Calls fetcher on mount, whenever deps change, and after a global refresh. */
export function useApi(fetcher, deps = []) {
  const refreshKey = useRefreshKey();
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const alive = useRef(true);

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcher()
      .then((data) => alive.current && setState({ data, error: null, loading: false }))
      .catch((error) => alive.current && setState((s) => ({ data: s.data, error, loading: false })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load, refreshKey]);

  return { ...state, reload: load };
}
