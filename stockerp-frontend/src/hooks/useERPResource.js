import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../context/ToastContext.jsx";
import { managerService } from "../services/managerService.js";

export function useERPResource(resourceKey, params = {}) {
  const { notify } = useToast();
  const paramsKey = JSON.stringify(params);
  const stableParams = useMemo(() => JSON.parse(paramsKey), [paramsKey]);
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 7, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await managerService.list(resourceKey, stableParams);
      setRecords(result.items || []);
      setPagination({
        page: result.page || 1,
        limit: result.limit || 7,
        total: result.total || 0,
      });
    } catch (requestError) {
      const message = requestError.message || "Impossible de charger les données.";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  }, [notify, resourceKey, stableParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    managerService.list(resourceKey, stableParams)
      .then((result) => {
        if (!active) return;
        setRecords(result.items || []);
        setPagination({
          page: result.page || 1,
          limit: result.limit || 7,
          total: result.total || 0,
        });
      })
      .catch((requestError) => {
        if (!active) return;
        const message = requestError.message || "Impossible de charger les données.";
        setError(message);
        notify(message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [notify, resourceKey, stableParams]);

  const create = useCallback(async (values) => {
    try {
      const record = await managerService.create(resourceKey, values);
      setError("");
      await refresh();
      return record;
    } catch (requestError) {
      const message = requestError.message || "Impossible de créer cet élément.";
      setError(message);
      notify(message, "error");
      return null;
    }
  }, [notify, refresh, resourceKey]);

  const update = useCallback(async (id, values) => {
    try {
      const record = await managerService.update(resourceKey, id, values);
      setError("");
      await refresh();
      return record;
    } catch (requestError) {
      const message = requestError.message || "Impossible de mettre à jour cet élément.";
      setError(message);
      notify(message, "error");
      return null;
    }
  }, [notify, refresh, resourceKey]);

  return { records, pagination, loading, error, create, update, refresh };
}
