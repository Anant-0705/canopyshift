export interface LedgerEntry {
  id: string;
  campus: string;
  habitsCount: number;
  annualCo2Kg: number;
  timestamp: string;
}

const BASELINE_SEMESTER_CO2_KG = 38_420_560;
const entries: LedgerEntry[] = [
  {
    id: "ldg_seed_1",
    campus: "KIET Ghaziabad",
    habitsCount: 4,
    annualCo2Kg: 250,
    timestamp: "2026-12-06T08:00:00.000Z",
  },
];

export function getLedgerSnapshot() {
  const loggedSum = entries.reduce((acc, e) => acc + e.annualCo2Kg, 0);
  return {
    totalCo2Kg: BASELINE_SEMESTER_CO2_KG + loggedSum - 250,
    recentEntries: entries.slice(0, 10),
    entriesCount: entries.length,
  };
}

export function appendLedgerEntry(params: { campus: string; habitsCount: number; annualCo2Kg: number }): LedgerEntry {
  const entry: LedgerEntry = {
    id: `ldg_${Date.now().toString(36)}`,
    campus: params.campus.trim(),
    habitsCount: params.habitsCount,
    annualCo2Kg: Math.round(params.annualCo2Kg),
    timestamp: new Date().toISOString(),
  };
  entries.unshift(entry);
  if (entries.length > 50) entries.pop();
  return entry;
}
