import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateCarbonImpact } from "@/lib/carbon/calculator";

const CalcReq = z.object({
  enabledIds: z.array(z.string()),
  currency: z.enum(["USD", "INR"]).default("USD"),
});

export async function POST(req: NextRequest) {
  try {
    const body = CalcReq.parse(await req.json());
    const result = calculateCarbonImpact(body.enabledIds, body.currency);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid calculation payload." },
      { status: 400 }
    );
  }
}
