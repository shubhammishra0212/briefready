/* The rate limit fails closed: slow, broken or timed-out checks never let a request through. */
import { describe, expect, it } from "vitest";
import { allow, network, visitorKey } from "@/lib/server/ratelimit";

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

describe("visitorKey: networks, not single addresses", () => {
  const key = (ip: string, header = "x-real-ip") =>
    visitorKey(new Request("https://x.test", { headers: { [header]: ip } }));

  it("puts every address in one IPv6 /64 under one key", async () => {
    const a = await key("2001:db8:1:2:aaaa:bbbb:cccc:1");
    expect(a).toBe(await key("2001:db8:1:2::9"));
    expect(a).toBe(await key("2001:0db8:0001:0002:ffff:ffff:ffff:ffff"));
    expect(a).not.toBe(await key("2001:db8:1:3::1"));
  });

  it("treats IPv4 and IPv4-mapped IPv6 the same", async () => {
    expect(await key("::ffff:203.0.113.7")).toBe(await key("203.0.113.7"));
  });

  it("refuses requests with no usable address instead of sharing one bucket", async () => {
    expect(await visitorKey(new Request("https://x.test"))).toBeNull();
    expect(await key("unknown")).toBeNull();
    expect(await key("999.1.1.1")).toBeNull();
    expect(await key("<script>", "x-forwarded-for")).toBeNull();
  });

  it("network() keeps only the /64", () => {
    expect(network("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(network("fe80::")).toBe("fe80:0:0:0::/64");
  });
});
