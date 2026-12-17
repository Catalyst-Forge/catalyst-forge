import { NextResponse, type NextRequest } from "next/server";
import { createChatReply, parseChatMessage } from "@/lib/ai-chat";

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = parseChatMessage(body);

  if (!parsed.ok) {
    return NextResponse.json({ detail: parsed.detail }, { status: 422 });
  }

  const response = await createChatReply(parsed.message, {
    env: {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      GEMINI_MODEL: process.env.GEMINI_MODEL,
    },
  });

  return NextResponse.json(response);
}
