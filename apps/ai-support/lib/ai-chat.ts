// AI chat replies for the support console: Gemini when GEMINI_API_KEY is set,
// canned demo replies otherwise or when Gemini fails. Gemini is called through
// its REST API with fetch, so no SDK is needed.

import type { AiChatResponse } from "@repo/api/ai";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_TIMEOUT_MS = 20_000;
const MOCK_REPLY_DELAY_MS = 1_500;
export const MAX_MESSAGE_LENGTH = 4_000;

const SYSTEM_PROMPT =
  "You are Nexus, a concise AI support agent for Catalyst Forge. " +
  "Help users with product support, account questions, and technical " +
  "triage. Keep replies short, practical, and friendly.";

export type AiChatEnv = {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
};

export function parseChatMessage(
  body: unknown,
): { ok: true; message: string } | { ok: false; detail: string } {
  const message =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).message
      : undefined;

  if (typeof message !== "string") {
    return { ok: false, detail: "message must be a string." };
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      detail: `message must be at most ${MAX_MESSAGE_LENGTH} characters.`,
    };
  }

  return { ok: true, message };
}

export function mockChatReply(message: string): string {
  const text = message.toLowerCase();

  if (text.includes("pricing")) {
    return "Our enterprise pricing depends on the scale of your deployment. I can connect you with sales for a precise quote.";
  }
  if (text.includes("tech") || text.includes("stack")) {
    return "We primarily use Next.js, TypeScript, and Tailwind CSS.";
  }
  if (text.includes("reset password")) {
    return "I've sent a password reset link to your registered email address.";
  }

  return "I understand. Our team can help you architect a solution for that.";
}

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
};

export async function generateGeminiReply(
  message: string,
  env: Required<Pick<AiChatEnv, "GEMINI_API_KEY">> & AiChatEnv,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const model = env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const response = await fetchImpl(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${SYSTEM_PROMPT}\n\nUser message: ${message}` }],
          },
        ],
      }),
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as GeminiResponse;
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("");

  return (
    text || "I processed your request, but I could not generate a response."
  );
}

type ReplyOptions = {
  env: AiChatEnv;
  /** Counts a Gemini call; true when the total allowance is used up. */
  isGeminiLimited?: () => boolean;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
};

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function createChatReply(
  message: string,
  {
    env,
    isGeminiLimited = () => false,
    fetchImpl = fetch,
    sleep = defaultSleep,
  }: ReplyOptions,
): Promise<AiChatResponse> {
  const apiKey = env.GEMINI_API_KEY;

  if (apiKey && isGeminiLimited()) {
    return {
      reply: mockChatReply(message),
      context: { provider: "mock", reason: "gemini_limit" },
    };
  }

  if (apiKey) {
    try {
      const reply = await generateGeminiReply(
        message,
        { ...env, GEMINI_API_KEY: apiKey },
        fetchImpl,
      );
      return { reply, context: { provider: "gemini" } };
    } catch (error) {
      // The reason stays in the server log; visitors only see that the demo
      // fell back to canned replies.
      console.error("Gemini chat failed, using a mock reply", error);
      return {
        reply: mockChatReply(message),
        context: { provider: "mock", fallback_reason: "gemini_error" },
      };
    }
  }

  // A short pause so the demo feels like a real agent is answering.
  await sleep(MOCK_REPLY_DELAY_MS);
  return {
    reply: mockChatReply(message),
    context: { provider: "mock", reason: "GEMINI_API_KEY is not configured" },
  };
}
