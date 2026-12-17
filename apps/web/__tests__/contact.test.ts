import { describe, expect, it, vi } from "vitest";
import {
  buildEmailHtml,
  createRateLimiter,
  getClientIp,
  parseContactRequest,
  submitContact,
  type ContactEnv,
} from "@/lib/contact";

const validBody = {
  name: "Prospect",
  email: "prospect@company.com",
  message: "I'd like to discuss a custom CRM solution for our team.",
  phone: "08129876543",
  company: "ACME Corp",
};

const configuredEnv: ContactEnv = {
  RESEND_API_KEY: "re_test",
  CONTACT_FROM: "CatalystForge <noreply@example.com>",
  CONTACT_TO: "inbox@example.com",
};

const neverLimited = () => false;

describe("parseContactRequest", () => {
  it("accepts a valid request and trims text fields", () => {
    const result = parseContactRequest({
      ...validBody,
      name: "  Prospect  ",
      needType: " custom-crm ",
    });

    expect(result).toMatchObject({
      ok: true,
      data: { name: "Prospect", needType: "custom-crm", timeline: "" },
    });
  });

  it.each([
    ["a too-short message", { ...validBody, message: "Hi" }],
    ["an invalid email", { ...validBody, email: "not-an-email" }],
    ["a phone with fewer than 8 digits", { ...validBody, phone: "12-34" }],
    ["a missing phone", { ...validBody, phone: undefined }],
    ["a non-string field", { ...validBody, company: 42 }],
    ["an over-long name", { ...validBody, name: "x".repeat(81) }],
    ["a body that is not an object", ["not", "an", "object"]],
  ])("rejects %s", (_case, body) => {
    expect(parseContactRequest(body).ok).toBe(false);
  });
});

describe("submitContact", () => {
  it("returns 422 for an invalid request", async () => {
    const result = await submitContact({
      body: { ...validBody, message: "Hi" },
      clientIp: "1.1.1.1",
      env: configuredEnv,
      isRateLimited: neverLimited,
    });

    expect(result.status).toBe(422);
  });

  it("answers ok to the honeypot without sending email", async () => {
    const fetchImpl = vi.fn();
    const result = await submitContact({
      body: { ...validBody, website: "http://spam.com" },
      clientIp: "1.1.1.1",
      env: configuredEnv,
      isRateLimited: neverLimited,
      fetchImpl,
    });

    expect(result).toEqual({ status: 200, body: { ok: true } });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("returns 503 when Resend is not configured", async () => {
    const result = await submitContact({
      body: validBody,
      clientIp: "1.1.1.1",
      env: {},
      isRateLimited: neverLimited,
    });

    expect(result.status).toBe(503);
    expect(result.body).toEqual({ detail: "Email service is not configured." });
  });

  it("returns 429 once the client is rate limited", async () => {
    const result = await submitContact({
      body: validBody,
      clientIp: "1.1.1.1",
      env: configuredEnv,
      isRateLimited: () => true,
    });

    expect(result.status).toBe(429);
  });

  it("sends the inquiry through Resend", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 200 }));
    const result = await submitContact({
      body: validBody,
      clientIp: "1.1.1.1",
      env: configuredEnv,
      isRateLimited: neverLimited,
      fetchImpl,
    });

    expect(result).toEqual({ status: 200, body: { ok: true } });
    expect(fetchImpl).toHaveBeenCalledOnce();

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    const sent = JSON.parse(init.body as string);

    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({ Authorization: "Bearer re_test" });
    expect(sent).toMatchObject({
      from: configuredEnv.CONTACT_FROM,
      to: "inbox@example.com",
      reply_to: "prospect@company.com",
      subject: "Website inquiry from Prospect",
    });
  });

  it("returns 502 when Resend rejects the email", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const result = await submitContact({
      body: validBody,
      clientIp: "1.1.1.1",
      env: configuredEnv,
      isRateLimited: neverLimited,
      fetchImpl: async () => new Response("{}", { status: 403 }),
    });

    expect(result).toEqual({
      status: 502,
      body: { detail: "Failed to send email." },
    });
  });

  it("returns 502 when Resend cannot be reached", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const result = await submitContact({
      body: validBody,
      clientIp: "1.1.1.1",
      env: configuredEnv,
      isRateLimited: neverLimited,
      fetchImpl: async () => {
        throw new TypeError("fetch failed");
      },
    });

    expect(result).toEqual({
      status: 502,
      body: { detail: "Email service is unavailable." },
    });
  });
});

describe("createRateLimiter", () => {
  it("allows five requests per window, then blocks until it passes", () => {
    let now = 0;
    const isRateLimited = createRateLimiter(10_000, 5, () => now);

    for (let i = 0; i < 5; i++) {
      expect(isRateLimited("1.1.1.1")).toBe(false);
    }
    expect(isRateLimited("1.1.1.1")).toBe(true);
    expect(isRateLimited("2.2.2.2")).toBe(false);

    now = 10_000;
    expect(isRateLimited("1.1.1.1")).toBe(false);
  });
});

describe("getClientIp", () => {
  it("takes the first X-Forwarded-For address", () => {
    expect(getClientIp("203.0.113.7, 10.0.0.1")).toBe("203.0.113.7");
    expect(getClientIp(null)).toBe("unknown");
  });
});

describe("buildEmailHtml", () => {
  it("escapes what the visitor typed", () => {
    const parsed = parseContactRequest({
      ...validBody,
      name: "<script>x</script>",
      message: "Line one\n<b>Line two</b>",
    });
    if (!parsed.ok) throw new Error(parsed.message);

    const html = buildEmailHtml(parsed.data);

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;x&lt;/script&gt;");
    expect(html).toContain("Line one<br />&lt;b&gt;Line two&lt;/b&gt;");
  });
});
