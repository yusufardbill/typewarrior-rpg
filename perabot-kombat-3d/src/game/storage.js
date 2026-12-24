// Pembungkus localStorage yang aman: mode privat, kuota penuh atau Node tidak melempar error.
const store = () => { try { return globalThis.window?.localStorage ?? null; } catch { return null; } };
const read = (k) => { try { return store()?.getItem(k) ?? null; } catch { return null; } };
const write = (k, v) => { try { store()?.setItem(k, v); } catch { /* tidak tersimpan, game tetap jalan */ } };

const RECORDS = 'pk3d_records';

export const loadFlag = (key) => read(key) === '1';
export const saveFlag = (key, on) => write(key, on ? '1' : '0');

export function loadRecords() {
  try {
    const v = JSON.parse(read(RECORDS) ?? '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}

/** Menggabungkan hasil menang dengan rekor lama. Murni. */
export function mergeRecord(old, run) {
  const next = {
    avgWpm: Math.max(old?.avgWpm ?? 0, run.avgWpm),
    accuracy: Math.max(old?.accuracy ?? 0, run.accuracy),
    timeMs: Math.min(old?.timeMs ?? Infinity, run.timeMs),
    score: Math.max(old?.score ?? 0, run.score),
  };
  const improved = Object.keys(next).filter((k) => next[k] !== old?.[k]);
  return { next, improved };
}

export function saveRecord(charId, run) {
  const all = loadRecords();
  const { next, improved } = mergeRecord(all[charId], run);
  all[charId] = next;
  write(RECORDS, JSON.stringify(all));
  return improved;
}
