import { describe, it, expect, vi, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useAuth } from "./use-auth";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAuth", () => {
  it("starts unauthenticated with no user and not loading", () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it("exposes login, logout and signup callbacks", () => {
    const { result } = renderHook(() => useAuth());
    expect(typeof result.current.login).toBe("function");
    expect(typeof result.current.logout).toBe("function");
    expect(typeof result.current.signup).toBe("function");
  });

  it("login is a stub that warns and does not authenticate", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.login("a@b.com", "pw");
    });
    expect(warn).toHaveBeenCalled();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("logout resolves without throwing and keeps user null", async () => {
    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.logout();
    });
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("signup is a stub that warns", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.signup("a@b.com", "pw");
    });
    expect(warn).toHaveBeenCalled();
  });
});
