import { describe, it, expect } from "vitest";
import { API_BASE_URL } from "./api-base";

describe("API_BASE_URL", () => {
  it("is a defined, non-empty string", () => {
    expect(typeof API_BASE_URL).toBe("string");
    expect(API_BASE_URL.length).toBeGreaterThan(0);
  });

  it("is an absolute https URL with no trailing slash", () => {
    expect(API_BASE_URL).toMatch(/^https:\/\//);
    expect(API_BASE_URL.endsWith("/")).toBe(false);
  });

  it("parses as a valid URL", () => {
    expect(() => new URL(API_BASE_URL)).not.toThrow();
  });
});
