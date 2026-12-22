import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Carga datos de un service y expone { data, error, loading, reload, setData }.
 * deps: cuándo volver a pedir (como en useEffect). Ignora respuestas viejas.
 */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true });
  const call = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  const reload = useCallback(async () => {
    const id = ++call.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await run();
      if (id === call.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (id === call.current) setState((s) => ({ ...s, error, loading: false }));
    }
  }, [run]);

  useEffect(() => {
    reload();
  }, [reload]);

  const setData = useCallback((data) => setState((s) => ({ ...s, data: typeof data === "function" ? data(s.data) : data })), []);

  return { ...state, reload, setData };
}
