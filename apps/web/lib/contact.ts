// Contact form submissions: validation, rate limiting and delivery through
// Resend. The route handler in app/api/contact/route.ts is a thin wrapper
// around `submitContact`, which takes its environment and fetch as arguments
// so tests can call it directly.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_URL = "https://api.resend.com/emails";
const RESEND_TIMEOUT_MS = 12_000;
const DEFAULT_CONTACT_TO = "catalystforgetechnology@gmail.com";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

export type ContactRequest = {
  name: string;
  email: string;
  message: string;
  phone: string;
  company: string;
  /** Honeypot: hidden from people, so any value means a bot filled it in. */
  website: string;
  needType: string;
  budgetRange: string;
  timeline: string;
  pagePath: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
};

type FieldRule = {
  required?: boolean;
  min?: number;
  max: number;
};

// Same limits the FastAPI backend enforced, so the form's own checks and its
// error messages stay valid.
const FIELD_RULES: Record<keyof ContactRequest, FieldRule> = {
  name: { required: true, min: 2, max: 80 },
  email: { required: true, max: 120 },
  message: { required: true, min: 10, max: 2000 },
  phone: { required: true, max: 40 },
  company: { max: 120 },
  website: { max: 120 },
  needType: { max: 80 },
  budgetRange: { max: 80 },
  timeline: { max: 80 },
  pagePath: { max: 240 },
  utmSource: { max: 120 },
  utmMedium: { max: 120 },
  utmCampaign: { max: 120 },
  utmContent: { max: 120 },
  utmTerm: { max: 120 },
};

export type ParseResult =
  | { ok: true; data: ContactRequest }
  | { ok: false; message: string };

export function parseContactRequest(body: unknown): ParseResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const source = body as Record<string, unknown>;
  const data = {} as ContactRequest;

  for (const [field, rule] of Object.entries(FIELD_RULES) as Array<
    [keyof ContactRequest, FieldRule]
  >) {
    const raw = source[field];

    if (raw === undefined || raw === null) {
      if (rule.required) {
        return { ok: false, message: `${field} is required.` };
      }
      data[field] = "";
      continue;
    }

    if (typeof raw !== "string") {
      return { ok: false, message: `${field} must be a string.` };
    }

    // Length limits apply to what was sent; the stored value is trimmed.
    if (raw.length > rule.max) {
      return {
        ok: false,
        message: `${field} must be at most ${rule.max} characters.`,
      };
    }

    const value = raw.trim();

    if (rule.min !== undefined && value.length < rule.min) {
      return {
        ok: false,
        message: `${field} must be at least ${rule.min} characters.`,
      };
    }

    data[field] = value;
  }

  if (!EMAIL_PATTERN.test(data.email)) {
    return { ok: false, message: "Invalid email address." };
  }

  if (data.phone.replace(/\D/g, "").length < 8) {
    return {
      ok: false,
      message: "WhatsApp number must contain at least 8 digits.",
    };
  }

  return { ok: true, data };
}

/**
 * Allows `maxRequests` per client in a sliding window. Kept in memory, so it
 * is per server process and resets on restart, as the FastAPI version was.
 */
export function createRateLimiter(
  windowMs = RATE_LIMIT_WINDOW_MS,
  maxRequests = RATE_LIMIT_MAX_REQUESTS,
  now: () => number = () => performance.now(),
) {
  const requestLog = new Map<string, number[]>();

  return function isRateLimited(clientKey: string): boolean {
    const current = now();
    const recent = (requestLog.get(clientKey) ?? []).filter(
      (timestamp) => current - timestamp < windowMs,
    );

    if (recent.length >= maxRequests) {
      requestLog.set(clientKey, recent);
      return true;
    }

    recent.push(current);
    requestLog.set(clientKey, recent);

    // Drop clients whose window has passed so the map cannot grow forever.
    if (requestLog.size > 10_000) {
      for (const [key, timestamps] of requestLog) {
        if (timestamps.every((timestamp) => current - timestamp >= windowMs)) {
          requestLog.delete(key);
        }
      }
    }

    return false;
  };
}

export function getClientIp(forwardedFor: string | null): string {
  return forwardedFor?.split(",")[0]?.trim() || "unknown";
}

export type ContactEnv = {
  RESEND_API_KEY?: string;
  CONTACT_FROM?: string;
  CONTACT_TO?: string;
};

export type ContactResult = {
  status: number;
  body: { ok: true } | { detail: string };
};

type SubmitOptions = {
  body: unknown;
  clientIp: string;
  env: ContactEnv;
  isRateLimited: (clientKey: string) => boolean;
  fetchImpl?: typeof fetch;
};

export async function submitContact({
  body,
  clientIp,
  env,
  isRateLimited,
  fetchImpl = fetch,
}: SubmitOptions): Promise<ContactResult> {
  // Validation comes first, as in FastAPI, so malformed requests do not use up
  // a visitor's allowance.
  const parsed = parseContactRequest(body);

  if (!parsed.ok) {
    return { status: 422, body: { detail: parsed.message } };
  }

  if (isRateLimited(clientIp)) {
    return {
      status: 429,
      body: { detail: "Too many requests. Please try again later." },
    };
  }

  const payload = parsed.data;

  if (payload.website) {
    return { status: 200, body: { ok: true } };
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_FROM) {
    return {
      status: 503,
      body: { detail: "Email service is not configured." },
    };
  }

  try {
    const response = await fetchImpl(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "User-Agent": "CatalystForge/1.0",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: env.CONTACT_TO || DEFAULT_CONTACT_TO,
        reply_to: payload.email,
        subject: `Website inquiry from ${payload.name}`,
        html: buildEmailHtml(payload),
        text: buildEmailText(payload),
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`Resend rejected a contact email: HTTP ${response.status}`);
      return { status: 502, body: { detail: "Failed to send email." } };
    }
  } catch (error) {
    console.error("Resend request failed", error);
    return { status: 502, body: { detail: "Email service is unavailable." } };
  }

  return { status: 200, body: { ok: true } };
}

const TRACKING_ROWS: Array<[string, keyof ContactRequest]> = [
  ["Need", "needType"],
  ["Budget", "budgetRange"],
  ["Timeline", "timeline"],
  ["Landing page", "pagePath"],
  ["UTM source", "utmSource"],
  ["UTM medium", "utmMedium"],
  ["UTM campaign", "utmCampaign"],
  ["UTM content", "utmContent"],
  ["UTM term", "utmTerm"],
];

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export function buildEmailHtml(payload: ContactRequest): string {
  const row = (label: string, value: string) =>
    `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value || "-")}</p>`;
  const message = escapeHtml(payload.message).replace(/\n/g, "<br />");

  return `
    <div style="font-family:Arial,sans-serif;color:#1a1a2e;line-height:1.6">
      <h2 style="color:#1B3A5C">New CatalystForge website inquiry</h2>
      ${row("Name", payload.name)}
      ${row("Email", payload.email)}
      ${row("Phone", payload.phone)}
      ${row("Company", payload.company)}
      ${TRACKING_ROWS.map(([label, field]) => row(label, payload[field])).join("\n      ")}
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" />
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    </div>
  `;
}

export function buildEmailText(payload: ContactRequest): string {
  return [
    "New CatalystForge website inquiry",
    "",
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone || "-"}`,
    `Company: ${payload.company || "-"}`,
    ...TRACKING_ROWS.map(
      ([label, field]) => `${label}: ${payload[field] || "-"}`,
    ),
    "",
    "Message:",
    payload.message,
  ].join("\n");
}
