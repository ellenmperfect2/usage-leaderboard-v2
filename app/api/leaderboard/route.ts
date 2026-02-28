import { NextResponse } from "next/server";
import { fetchLicenseUsage } from "@/lib/orb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const leaderboard = await fetchLicenseUsage();
    return NextResponse.json({ data: leaderboard });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
