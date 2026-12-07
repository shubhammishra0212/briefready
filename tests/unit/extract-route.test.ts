/*
 * /api/extract is locked down. These tests call the route handler directly;
 * the model is never called (the SDK's parse() is stubbed where needed).
 * All text is synthetic.
 */
import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OPTIONS, POST } from "@/app/api/extract/route";
import { extractCandidates } from "@/lib/server/extract";

const URL_ = "https://briefready.test/api/extract";
const good = { origin: "https://briefready.test", host: "briefready.test" };

function req(body: unknown, headers: Record<string, string> = {}) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return new Request(URL_, {
    method: "POST",
    body: text,
    headers: {
      "content-type": "application/json",
      origin: good.origin,
      host: good.host,
      "sec-fetch-site": "same-origin",
      ...headers,
    },
  });
}

const read = async (r: Response) => ({ status: r.status, body: await r.json() });

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.stubEnv("AI_ENABLED", "false");
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/extract — refusals", () => {
  it("refuses other sites", async () => {
    expect(
      await read(
        await POST(
          req({ text: "hi" }, { origin: "https://evil.test", "sec-fetch-site": "cross-site" }),
        ),
      ),
    ).toEqual({ status: 403, body: { fallback: true, reason: "invalid" } });
    // neither a real Origin nor a same-origin marker: refused
    expect((await POST(req({ text: "hi" }, { origin: "", "sec-fetch-site": "" }))).status).toBe(
      403,
    );
    expect(
      (await POST(req({ text: "hi" }, { origin: "null", "sec-fetch-site": "cross-site" }))).status,
    ).toBe(403);
  });

  it("refuses anything that isn't JSON", async () => {
    const r = await POST(req({ text: "hi" }, { "content-type": "text/plain" }));
    expect(r.status).toBe(415);
  });

  it("refuses bodies over 32 KB", async () => {
    const r = await POST(req({ text: "a".repeat(33 * 1024) }));
    expect(r.status).toBe(413);
  });

  it("refuses broken JSON, extra fields and text over 8,000 characters", async () => {
    expect((await POST(req("{nope"))).status).toBe(400);
    expect((await POST(req({ text: "hi", label: "confirmed" }))).status).toBe(400);
    expect((await POST(req({ text: "a".repeat(8001) }))).status).toBe(400);
    expect((await POST(req({ text: "" }))).status).toBe(400);
  });

  it("returns 'disabled' when AI is switched off, without calling the model", async () => {
    const spy = vi.spyOn(Anthropic.Messages.prototype, "parse");
    expect(await read(await POST(req({ text: "Need a 5 page website" })))).toEqual({
      status: 200,
      body: { fallback: true, reason: "disabled" },
    });
    expect(spy).not.toHaveBeenCalled();
  });

  it("fails closed: no rate limiter configured means no model call", async () => {
    vi.stubEnv("AI_ENABLED", "true");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-not-a-real-key");
    const spy = vi.spyOn(Anthropic.Messages.prototype, "parse");
    expect((await read(await POST(req({ text: "Need a 5 page website" })))).body).toEqual({
      fallback: true,
      reason: "disabled",
    });
    expect(spy).not.toHaveBeenCalled();
  });

  it("has no CORS preflight and never logs the text", async () => {
    expect(OPTIONS().status).toBe(405);
    const log = vi.spyOn(console, "log");
    await POST(req({ text: "my secret project brief" }));
    const lines = log.mock.calls.flat().join("\n");
    expect(lines).not.toContain("secret");
    expect(JSON.parse(log.mock.calls[0][0] as string)).toEqual(
      expect.objectContaining({ route: "extract", status: 200, outcome: "disabled" }),
    );
  });
});

describe("extractCandidates — model output is untrusted (SDK stubbed)", () => {
  type Parsed = Awaited<ReturnType<Anthropic["messages"]["parse"]>>;
  const answer = (parsed_output: unknown, stop_reason = "end_turn") =>
    Promise.resolve({ stop_reason, parsed_output } as unknown as Parsed) as never;

  it("keeps only candidates that pass the strict schema", async () => {
    vi.spyOn(Anthropic.Messages.prototype, "parse").mockReturnValueOnce(
      answer({
        candidates: [
          { decisionId: "quantity", group: "items", quote: "5 pages", value: "5" },
          { decisionId: "quantity", group: "items", quote: "", value: null },
          { decisionId: "budget", group: "budget", quote: "x".repeat(300), value: null },
        ],
      }),
    );
    expect(await extractCandidates("Need 5 pages")).toEqual({
      candidates: [{ decisionId: "quantity", group: "items", quote: "5 pages", value: "5" }],
    });
  });

  it("makes one model call per request: unusable JSON falls back, no retry", async () => {
    for (const stop of [undefined, "max_tokens"] as const) {
      const spy = vi
        .spyOn(Anthropic.Messages.prototype, "parse")
        .mockReturnValueOnce(answer(null, stop));
      expect(await extractCandidates("x")).toEqual({ fallback: true, reason: "invalid" });
      expect(spy).toHaveBeenCalledTimes(1);
      spy.mockRestore();
    }
  });

  it("treats a refusal as an error, with no retry", async () => {
    const spy = vi
      .spyOn(Anthropic.Messages.prototype, "parse")
      .mockReturnValueOnce(answer(null, "refusal"));
    expect(await extractCandidates("x")).toEqual({ fallback: true, reason: "error" });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("maps a timeout to 'timeout'", async () => {
    vi.spyOn(Anthropic.Messages.prototype, "parse").mockImplementationOnce(() => {
      throw new Anthropic.APIConnectionTimeoutError();
    });
    expect(await extractCandidates("x")).toEqual({ fallback: true, reason: "timeout" });
  });
});
