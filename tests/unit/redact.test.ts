/* What leaves the browser. Every value here is made up (synthetic). */
import { describe, expect, it } from "vitest";
import { redact, unredact } from "@/engine/redact";

describe("redact", () => {
  it("removes phones, emails, links, UPI IDs, PAN and GSTIN", () => {
    const text =
      "Call me on +91 98765 43210 or 9876543210, mail priya.s@example.in, see www.example.com/shop. " +
      "Pay to priya@okaxis. PAN ABCDE1234F, GST 27ABCDE1234F1Z5.";
    const r = redact(text);
    for (const secret of [
      "98765 43210",
      "9876543210",
      "priya.s@example.in",
      "www.example.com/shop",
      "priya@okaxis",
      "ABCDE1234F",
      "27ABCDE1234F1Z5",
    ])
      expect(r.text).not.toContain(secret);
    expect(r.text).toBe(
      "Call me on [PHONE_1] or [PHONE_2], mail [EMAIL_1], see [URL_1]. " +
        "Pay to [UPI_1]. PAN [ID_1], GST [ID_2].",
    );
  });

  it("gives the same value the same token", () => {
    expect(redact("a@b.co then a@b.co").text).toBe("[EMAIL_1] then [EMAIL_1]");
  });

  it("leaves budgets, dates, counts and plain words alone", () => {
    const text = "Budget Rs 50,000 or ₹1.5 lakh, 5 pages, by 20/01/2026, call at 5 pm";
    expect(redact(text).text).toBe(text);
  });

  it("keeps Devanagari and emoji intact around a token", () => {
    const r = redact("नंबर 9876543210 पर कॉल करो 🙏");
    expect(r.text).toBe("नंबर [PHONE_1] पर कॉल करो 🙏");
  });

  it("puts the real text back into a quote", () => {
    const r = redact("Reference: https://example.com/a. Thanks");
    expect(unredact("Reference: [URL_1]", r.redactions)).toBe("Reference: https://example.com/a");
    expect(unredact("[PHONE_9] stays", r.redactions)).toBe("[PHONE_9] stays");
  });
});
