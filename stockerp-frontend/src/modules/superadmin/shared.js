import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext.jsx";

// charge des données et exécute des actions avec notification
export function useData(loader) {
  const { notify } = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setData(await loader());
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [loader]);

  useEffect(() => { reload(); }, [reload]);

  const run = async (action, success) => {
    try {
      await action();
      notify(success);
      await reload();
      return true;
    } catch (err) {
      notify(err.message, "error");
      return false;
    }
  };

  return { data, error, run };
}

export const rows = (items = [], map = () => ({})) => items.map((item) => ({ ...item, id: item._id, ...map(item) }));
export const tnd = (millis) => (millis ?? 0) / 1000;
