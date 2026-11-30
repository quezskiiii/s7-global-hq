import { describe, expect, it } from "vitest";
import { cleanMessage, MAX_MESSAGE_LENGTH } from "@/lib/community-rules";

describe("cleanMessage", () => {
  it("trims and keeps a normal message", () => {
    expect(cleanMessage("  hello neighbors  ")).toBe("hello neighbors");
  });
  it("rejects empty and whitespace-only messages", () => {
    expect(cleanMessage("")).toBeNull();
    expect(cleanMessage("   \n  ")).toBeNull();
  });
  it("rejects messages over the limit", () => {
    expect(cleanMessage("x".repeat(MAX_MESSAGE_LENGTH + 1))).toBeNull();
    expect(cleanMessage("x".repeat(MAX_MESSAGE_LENGTH))).not.toBeNull();
  });
});
