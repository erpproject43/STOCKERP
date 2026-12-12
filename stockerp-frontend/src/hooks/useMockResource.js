import { useCallback, useEffect, useState } from "react";
import {
  createMockRecord,
  deleteMockRecord,
  getMockRecords,
  updateMockRecord,
} from "../mocks/mockRepository.js";

export function useMockResource(resourceKey) {
  const [records, setRecords] = useState(() => getMockRecords(resourceKey));

  useEffect(() => {
    setRecords(getMockRecords(resourceKey));
  }, [resourceKey]);

  const create = useCallback(
    (values, prefix) => {
      const record = createMockRecord(resourceKey, values, prefix);
      setRecords((items) => [record, ...items]);
      return record;
    },
    [resourceKey],
  );

  const update = useCallback(
    (id, values) => {
      const record = updateMockRecord(resourceKey, id, values);
      setRecords(getMockRecords(resourceKey));
      return record;
    },
    [resourceKey],
  );

  const remove = useCallback(
    (id) => {
      setRecords(deleteMockRecord(resourceKey, id));
    },
    [resourceKey],
  );

  return { records, create, update, remove, refresh: () => setRecords(getMockRecords(resourceKey)) };
}
