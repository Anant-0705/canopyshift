export type HabitCategory = "Energy & Water" | "Commute & Mobility" | "Food & Waste" | "Campus Reuse";

export interface HabitFactor {
  id: string;
  label: string;
  category: HabitCategory;
  annualCo2Kg: number;
  monthlyUsdSavings: number;
  annualWaterLiters: number;
  defaultEnabled: boolean;
}

export const HABIT_FACTORS: HabitFactor[] = [
  {
    id: "led-ac-shift",
    label: "LED/AC temperature shift",
    category: "Energy & Water",
    annualCo2Kg: 85,
    monthlyUsdSavings: 14,
    annualWaterLiters: 420,
    defaultEnabled: true,
  },
  {
    id: "transit-bike",
    label: "Transit/bike commute",
    category: "Commute & Mobility",
    annualCo2Kg: 75,
    monthlyUsdSavings: 15,
    annualWaterLiters: 180,
    defaultEnabled: true,
  },
  {
    id: "plant-forward",
    label: "Plant-forward meals",
    category: "Food & Waste",
    annualCo2Kg: 110,
    monthlyUsdSavings: 50,
    annualWaterLiters: 18500,
    defaultEnabled: false,
  },
  {
    id: "cold-laundry",
    label: "Cold-water laundry",
    category: "Energy & Water",
    annualCo2Kg: 45,
    monthlyUsdSavings: 12,
    annualWaterLiters: 1200,
    defaultEnabled: true,
  },
  {
    id: "repair-over-buy",
    label: "Repair-over-buy",
    category: "Campus Reuse",
    annualCo2Kg: 45,
    monthlyUsdSavings: 36,
    annualWaterLiters: 3400,
    defaultEnabled: true,
  },
];
