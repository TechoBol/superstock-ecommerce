import { useCallback, useState } from "react";

/**
 * Para acciones del usuario (guardar, pagar, iniciar sesión):
 * const save = useAction(service.save); save.run(data); save.loading; save.error
 */
export function useAction(fn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        return await fn(...args);
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fn],
  );

  return { run, loading, error, setError };
}
