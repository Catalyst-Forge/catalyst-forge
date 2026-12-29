import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/ai/chat/route";
import { createChatReply } from "@/lib/ai-chat";
import {
  createRateLimiter,
  getClientIp,
  MAX_MESSAGES_PER_VISITOR,
} from "@/lib/rate-limit";

const geminiFetch = () =>
  vi.fn<typeof fetch>(async () =>
    Response.json({
      candidates: [{ content: { parts: [{ text: "Hi from Gemini" }] } }],
    }),
  );

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("createRateLimiter", () => {
  it("limits each visitor separately and lets them back in later", () => {
    let time = 0;
    const isLimited = createRateLimiter(2, 1_000, () => time);

    expect(isLimited("a")).toBe(false);
    expect(isLimited("a")).toBe(false);
    expect(isLimited("a")).toBe(true);
    expect(isLimited("b")).toBe(false);

    time = 1_000;
    expect(isLimited("a")).toBe(false);
  });
});

describe("getClientIp", () => {
  it.each([
    ["1.1.1.1, 2.2.2.2", "1.1.1.1"],
    ["", "unknown"],
    [null, "unknown"],
  ])("reads %j as %s", (header, expected) => {
    expect(getClientIp(header)).toBe(expected);
  });
});

describe("createChatReply", () => {
  it("answers with a canned reply when Gemini's allowance is used up", async () => {
    const fetchImpl = geminiFetch();

    const result = await createChatReply("Hello", {
      env: { GEMINI_API_KEY: "test" },
      isGeminiLimited: () => true,
      fetchImpl,
    });

    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.context).toEqual({
      provider: "mock",
      reason: "gemini_limit",
    });
  });
});

describe("POST /ai/chat", () => {
  const send = (message: unknown, ip: string) =>
    POST(
      new NextRequest("http://localhost/ai/chat", {
        method: "POST",
        headers: { "x-forwarded-for": ip },
        body: JSON.stringify({ message }),
      }),
    );

  it("returns 429 once a visitor has used up their messages", async () => {
    const fetchMock = geminiFetch();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("GEMINI_API_KEY", "test");

    // Invalid messages are refused first and do not count.
    expect((await send(42, "1.1.1.1")).status).toBe(422);

    for (let i = 0; i < MAX_MESSAGES_PER_VISITOR; i++) {
      expect((await send("Hello", "1.1.1.1")).status).toBe(200);
    }

    expect((await send("Hello", "1.1.1.1")).status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(MAX_MESSAGES_PER_VISITOR);
    expect((await send("Hello", "2.2.2.2")).status).toBe(200);
  });
});
