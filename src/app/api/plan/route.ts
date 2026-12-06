import { NextRequest, NextResponse } from "next/server";
import { generateSevenDayEcoPlan } from "@/lib/carbon/planner";
import { planLimiter } from "@/lib/carbon/rateLimit";
import { PlanRequestSchema } from "@/lib/carbon/schemas";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = planLimiter.allow(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const parsed = PlanRequestSchema.parse(await req.json());
    const result = await generateSevenDayEcoPlan(parsed);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate eco plan." },
      { status: 400 }
    );
  }
}
