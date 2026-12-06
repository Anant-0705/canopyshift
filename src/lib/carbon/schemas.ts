import { z } from "zod";

export const SwapDaySchema = z.object({
  day: z.string(),
  title: z.string().min(4).max(70),
  badge: z.enum(["Energy & Water", "Commute & Mobility", "Food & Waste", "Campus Reuse"]),
  estimatedCo2KgPerYear: z.number().min(1).max(1000),
  zeroCostTip: z.string().min(10).max(180),
});

export const EcoPlanResponseSchema = z.object({
  headline: z.string(),
  days: z.array(SwapDaySchema).length(7),
});

export const PlanRequestSchema = z.object({
  activeHabits: z.array(z.string()).default([]),
  currency: z.enum(["USD", "INR"]).default("USD"),
  context: z.string().max(300).optional(),
});

export const LedgerEntryRequestSchema = z.object({
  studentCampus: z.string().min(2).max(80).default("KIET Campus"),
  habitLabels: z.array(z.string()).min(1).max(10),
  annualCo2Kg: z.number().min(1).max(5000),
});

export type SwapDay = z.infer<typeof SwapDaySchema>;
export type EcoPlanResponse = z.infer<typeof EcoPlanResponseSchema>;
