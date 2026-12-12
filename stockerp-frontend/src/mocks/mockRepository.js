import { seedData } from "./seedData.js";
import { createId } from "../utils/format.js";

const STORAGE_PREFIX = "stockerp.mock.";

function readCollection(key) {
  try {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return stored ? JSON.parse(stored) : structuredClone(seedData[key] || []);
  } catch (error) {
    console.error(`Unable to load mock collection "${key}".`, error);
    return structuredClone(seedData[key] || []);
  }
}

function writeCollection(key, records) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(records));
  } catch (error) {
    console.error(`Unable to save mock collection "${key}".`, error);
    throw new Error("Your changes could not be saved in this browser.");
  }
}

export function getMockRecords(key) {
  return readCollection(key);
}

export function createMockRecord(key, values, prefix = "REC") {
  const records = readCollection(key);
  const record = { id: createId(prefix), ...values };
  writeCollection(key, [record, ...records]);
  return record;
}

export function updateMockRecord(key, id, values) {
  const records = readCollection(key);
  const next = records.map((record) =>
    record.id === id ? { ...record, ...values } : record,
  );
  writeCollection(key, next);
  return next.find((record) => record.id === id);
}

export function deleteMockRecord(key, id) {
  const next = readCollection(key).filter((record) => record.id !== id);
  writeCollection(key, next);
  return next;
}

export function resetMockData() {
  Object.keys(seedData).forEach((key) => localStorage.removeItem(`${STORAGE_PREFIX}${key}`));
}
