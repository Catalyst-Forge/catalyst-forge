import { NextResponse } from "next/server";

// The uptime monitor (.github/workflows/uptime.yml) expects `"status":"ok"`
// from this route on every check, so it must never be served from a cache.
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    { status: "ok", service: "Catalyst Forge Web" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
