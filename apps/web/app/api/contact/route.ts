import { NextResponse, type NextRequest } from "next/server";
import { createRateLimiter, getClientIp, submitContact } from "@/lib/contact";

// Module scope, so the limit holds across requests to this server process.
const isRateLimited = createRateLimiter();

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);

  const result = await submitContact({
    body,
    clientIp: getClientIp(request.headers.get("x-forwarded-for")),
    env: {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      CONTACT_FROM: process.env.CONTACT_FROM,
      CONTACT_TO: process.env.CONTACT_TO,
    },
    isRateLimited,
  });

  return NextResponse.json(result.body, { status: result.status });
}
