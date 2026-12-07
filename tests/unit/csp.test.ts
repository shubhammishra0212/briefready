import { describe, expect, it } from "vitest";
import { buildCsp } from "@/proxy";

describe("Content-Security-Policy", () => {
  const prod = buildCsp("abc123", false);

  it("only allows scripts that carry this request's nonce", () => {
    expect(prod).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(prod).not.toContain("unsafe-eval");
  });

  it("blocks framing, plugins, base-tag hijacks and outside connections", () => {
    for (const d of [
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'none'",
      "connect-src 'self' https://www.googleapis.com",
      "default-src 'self'",
      "upgrade-insecure-requests",
    ]) {
      expect(prod).toContain(d);
    }
  });
});
