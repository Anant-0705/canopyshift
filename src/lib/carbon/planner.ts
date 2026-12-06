import { GoogleGenAI } from "@google/genai";
import { CANOPYSHIFT_MODEL_ID } from "./constants";
import { EcoPlanResponseSchema, type EcoPlanResponse } from "./schemas";

export async function generateSevenDayEcoPlan(params: {
  activeHabits: string[];
  currency: "USD" | "INR";
  context?: string;
}): Promise<{ plan: EcoPlanResponse; model: string; latencyMs: number }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const start = Date.now();
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Create a practical, zero-cost 7-Day Eco-Swap Plan for a university student or young household.
Currently toggled habits: ${params.activeHabits.join(", ") || "None selected yet"}.
Preferred currency: ${params.currency}.
Additional context: ${params.context || "Campus dorm or shared apartment"}.

Return ONLY raw JSON matching this exact structure (exactly 7 days, Day 1 through Day 7):
{
  "headline": "short 6-10 word encouraging plan summary",
  "days": [
    {
      "day": "Day 1",
      "title": "Concrete 4-7 word action title",
      "badge": "Energy & Water" | "Commute & Mobility" | "Food & Waste" | "Campus Reuse",
      "estimatedCo2KgPerYear": 45,
      "zeroCostTip": "1 concise practical sentence"
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: CANOPYSHIFT_MODEL_ID,
    contents: prompt,
    config: {
      systemInstruction:
        "You are a pragmatic sustainability engineer. Recommend concrete, zero-cost, measurable everyday actions without hype or guilt.",
      responseMimeType: "application/json",
      temperature: 0.35,
    },
  });

  const raw = (response.text || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = EcoPlanResponseSchema.parse(JSON.parse(raw));
  return {
    plan: parsed,
    model: CANOPYSHIFT_MODEL_ID,
    latencyMs: Date.now() - start,
  };
}
