/* The rate limit fails closed: slow, broken or timed-out checks never let a request through. */
import { describe, expect, it } from "vitest";
import { allow, visitorKey } from "@/lib/server/ratelimit";

type R = { success: boolean; reason?: string };
const fake = (r: () => Promise<R>) => ({ limit: r }) as never;
const yes = fake(async () => ({ success: true }));
const no = fake(async () => ({ success: false }));

describe("allow", () => {
  it("lets a request through only when all three limits pass", async () => {
    expect(await allow({ minute: yes, day: yes, site: yes }, "k")).toBe("ok");
    expect(await allow({ minute: no, day: yes, site: yes }, "k")).toBe("limited");
    expect(await allow({ minute: yes, day: yes, site: no }, "k")).toBe("limited");
  });

  it("refuses when the store times out, errors or hangs", async () => {
    const timeout = fake(async () => ({ success: true, reason: "timeout" }));
    const broken = fake(async () => {
      throw new Error("network");
    });
    const hangs = fake(() => new Promise<R>(() => {}));
    expect(await allow({ minute: timeout, day: yes, site: yes }, "k")).toBe("unavailable");
    expect(await allow({ minute: broken, day: yes, site: yes }, "k")).toBe("unavailable");
    expect(await allow({ minute: hangs, day: yes, site: yes }, "k", 50)).toBe("unavailable");
  });
});

describe("visitorKey", () => {
  it("never contains the IP address", async () => {
    const req = new Request("https://x.test", {
      headers: { "x-forwarded-for": "203.0.113.7, 10.0.0.1" },
    });
    const key = await visitorKey(req);
    expect(key).toMatch(/^[0-9a-f]{24}$/);
    expect(key).not.toContain("203.0.113.7");
  });
});
