import { useCallback, useEffect, useState } from "react";
import api, { apiErrorMessage } from "../services/api";

/**
 * Charge une ressource GET et expose son état.
 * `select` transforme la réponse axios (par défaut : response.data.data).
 */
export function useApi(url, { select = (r) => r.data?.data, initial = null } = {}) {
  const [version, setVersion] = useState(0);
  const key = url ? `${url}#${version}` : null;
  const [result, setResult] = useState({ key: null, data: initial, error: null });

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();

    api.get(url, { signal: controller.signal })
      .then((response) => setResult({ key, data: select(response) ?? initial, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, data: initial, error: apiErrorMessage(error) });
      });

    return () => controller.abort();
    // `select` et `initial` sont figés par l'appelant : seule la clé déclenche un rechargement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((updater) => setResult((r) => ({
    ...r,
    data: typeof updater === "function" ? updater(r.data) : updater,
  })), []);

  const loading = key !== null && result.key !== key;
  // Pendant un rechargement, on garde les données précédentes affichées.
  return { data: result.data, error: loading ? null : result.error, loading, reload, setData };
}
