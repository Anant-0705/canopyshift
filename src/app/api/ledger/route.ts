import { NextRequest, NextResponse } from "next/server";
import { appendLedgerEntry, getLedgerSnapshot } from "@/lib/carbon/ledger";
import { LedgerEntryRequestSchema } from "@/lib/carbon/schemas";

export async function GET() {
  return NextResponse.json(getLedgerSnapshot());
}

export async function POST(req: NextRequest) {
  try {
    const parsed = LedgerEntryRequestSchema.parse(await req.json());
    const entry = appendLedgerEntry({
      campus: parsed.studentCampus,
      habitsCount: parsed.habitLabels.length,
      annualCo2Kg: parsed.annualCo2Kg,
    });
    return NextResponse.json({ entry, snapshot: getLedgerSnapshot() }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid ledger submission." },
      { status: 400 }
    );
  }
}
