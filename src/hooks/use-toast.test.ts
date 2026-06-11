import { describe, it, expect } from "vitest";
import { reducer } from "./use-toast";

interface TestToast {
  id: string;
  open: boolean;
  title?: string;
}
type State = { toasts: TestToast[] };

const makeToast = (id: string, extra: Partial<TestToast> = {}): TestToast => ({
  id,
  open: true,
  ...extra,
});

describe("use-toast reducer", () => {
  it("ADD_TOAST inserts a toast at the front", () => {
    const start: State = { toasts: [] };
    const next = reducer(start, { type: "ADD_TOAST", toast: makeToast("1") });
    expect(next.toasts).toHaveLength(1);
    expect(next.toasts[0].id).toBe("1");
  });

  it("ADD_TOAST enforces the toast limit of 1", () => {
    const start: State = { toasts: [makeToast("1")] };
    const next = reducer(start, { type: "ADD_TOAST", toast: makeToast("2") });
    expect(next.toasts).toHaveLength(1);
    expect(next.toasts[0].id).toBe("2");
  });

  it("UPDATE_TOAST merges fields into the matching toast only", () => {
    const start: State = {
      toasts: [makeToast("1", { title: "old" }), makeToast("2", { title: "keep" })],
    };
    const next = reducer(start, {
      type: "UPDATE_TOAST",
      toast: { id: "1", title: "new" },
    });
    expect(next.toasts.find((t) => t.id === "1")?.title).toBe("new");
    expect(next.toasts.find((t) => t.id === "2")?.title).toBe("keep");
  });

  it("DISMISS_TOAST closes the targeted toast", () => {
    const start: State = { toasts: [makeToast("1"), makeToast("2")] };
    const next = reducer(start, { type: "DISMISS_TOAST", toastId: "1" });
    expect(next.toasts.find((t) => t.id === "1")?.open).toBe(false);
    expect(next.toasts.find((t) => t.id === "2")?.open).toBe(true);
  });

  it("DISMISS_TOAST without an id closes every toast", () => {
    const start: State = { toasts: [makeToast("1"), makeToast("2")] };
    const next = reducer(start, { type: "DISMISS_TOAST" });
    expect(next.toasts.every((t) => t.open === false)).toBe(true);
  });

  it("REMOVE_TOAST drops the targeted toast", () => {
    const start: State = { toasts: [makeToast("1"), makeToast("2")] };
    const next = reducer(start, { type: "REMOVE_TOAST", toastId: "1" });
    expect(next.toasts.map((t) => t.id)).toEqual(["2"]);
  });

  it("REMOVE_TOAST without an id clears all toasts", () => {
    const start: State = { toasts: [makeToast("1"), makeToast("2")] };
    const next = reducer(start, { type: "REMOVE_TOAST", toastId: undefined });
    expect(next.toasts).toEqual([]);
  });
});
