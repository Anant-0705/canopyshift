import { convertMonthlySavings, formatCurrency, type CurrencyCode } from "./currency";
import { computeImpactEquivalents, type ImpactEquivalents } from "./equivalents";
import { HABIT_FACTORS, type HabitCategory } from "./factors";

export interface CalculationResult {
  enabledHabitIds: string[];
  annualCo2Kg: number;
  monthlySavingsUsd: number;
  monthlySavingsLocal: number;
  monthlySavingsFormatted: string;
  annualWaterLiters: number;
  currency: CurrencyCode;
  byCategory: Record<HabitCategory, number>;
  equivalents: ImpactEquivalents;
}

export function calculateCarbonImpact(enabledIds: string[], currency: CurrencyCode = "USD"): CalculationResult {
  const idSet = new Set(enabledIds);
  const byCategory: Record<HabitCategory, number> = {
    "Energy & Water": 0,
    "Commute & Mobility": 0,
    "Food & Waste": 0,
    "Campus Reuse": 0,
  };

  let annualCo2Kg = 0;
  let monthlySavingsUsd = 0;
  let annualWaterLiters = 0;

  for (const h of HABIT_FACTORS) {
    if (!idSet.has(h.id)) continue;
    annualCo2Kg += h.annualCo2Kg;
    monthlySavingsUsd += h.monthlyUsdSavings;
    annualWaterLiters += h.annualWaterLiters;
    byCategory[h.category] += h.annualCo2Kg;
  }

  const monthlySavingsLocal = convertMonthlySavings(monthlySavingsUsd, currency);
  return {
    enabledHabitIds: Array.from(idSet),
    annualCo2Kg,
    monthlySavingsUsd,
    monthlySavingsLocal,
    monthlySavingsFormatted: formatCurrency(monthlySavingsLocal, currency),
    annualWaterLiters,
    currency,
    byCategory,
    equivalents: computeImpactEquivalents(annualCo2Kg),
  };
}
