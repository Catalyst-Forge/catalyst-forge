import { NextResponse } from "next/server";

// UptimeRobot requests this route to see whether the server runs, so it must
// never be served from a cache.
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    { status: "ok", service: "Catalyst Forge Web" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
