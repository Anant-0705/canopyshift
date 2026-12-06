import { NextResponse } from "next/server";
import { CANOPYSHIFT_MODEL_ID } from "@/lib/carbon/constants";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "CanopyShift Sustainability Platform",
    version: "1.0.0",
    model: CANOPYSHIFT_MODEL_ID,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
}
