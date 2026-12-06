import { KG_CO2_PER_MATURE_TREE_YEAR, KM_DRIVEN_PER_KG_CO2 } from "./constants";

export interface ImpactEquivalents {
  treesPlantedEquivalent: number;
  carKmAvoided: number;
  smartphoneChargesEquivalent: number;
}

export function computeImpactEquivalents(annualCo2Kg: number): ImpactEquivalents {
  const safeKg = Math.max(0, annualCo2Kg);
  return {
    treesPlantedEquivalent: Number((safeKg / KG_CO2_PER_MATURE_TREE_YEAR).toFixed(1)),
    carKmAvoided: Math.round(safeKg * KM_DRIVEN_PER_KG_CO2),
    smartphoneChargesEquivalent: Math.round(safeKg * 121.6),
  };
}
