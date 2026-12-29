import { NextResponse, type NextRequest } from "next/server";
import { createChatReply, parseChatMessage } from "@/lib/ai-chat";
import {
  createRateLimiter,
  getClientIp,
  MAX_GEMINI_CALLS,
  MAX_MESSAGES_PER_VISITOR,
} from "@/lib/rate-limit";

// Module scope, so the limits hold across requests to this server process.
const isVisitorLimited = createRateLimiter(MAX_MESSAGES_PER_VISITOR);
// A visitor can fake the forwarded address, so Gemini has a total limit too.
const isGeminiLimited = createRateLimiter(MAX_GEMINI_CALLS);

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = parseChatMessage(body);

  if (!parsed.ok) {
    return NextResponse.json({ detail: parsed.detail }, { status: 422 });
  }

  if (isVisitorLimited(getClientIp(request.headers.get("x-forwarded-for")))) {
    return NextResponse.json(
      { detail: "Too many messages. Please try again later." },
      { status: 429 },
    );
  }

  const response = await createChatReply(parsed.message, {
    env: {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      GEMINI_MODEL: process.env.GEMINI_MODEL,
    },
    isGeminiLimited: () => isGeminiLimited("all"),
  });

  return NextResponse.json(response);
}
