import { useCallback, useEffect, useRef, useState } from "react";

/** Runs a request, keeps the last good answer while it reloads, and reports a failure without its details. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const run = useRef(0);

  const reload = useCallback(() => {
    const id = ++run.current;
    setLoading(true);
    setFailed(false);
    load()
      .then((value) => {
        if (id !== run.current) return;
        setData(value);
        setLoading(false);
      })
      .catch(() => {
        if (id !== run.current) return;
        setFailed(true);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(reload, [reload]);
  return { data, failed, loading, reload };
}
