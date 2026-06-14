import useStateNames from "../hooks/useStateNames";
import { renderHook } from "@testing-library/react";

describe("useStateNames", () => {
  it("returns expected name from known key", () => {
    const { result } = renderHook(() => useStateNames());
    const [, getStateName] = result.current;

    expect(getStateName("AL")).toBe("Alabama");
  });

  it("returns value passed when name is not known", () => {
    const { result } = renderHook(() => useStateNames());
    const [, getStateName] = result.current;

    expect(getStateName("OutOfBounds")).toBe("OutOfBounds");
  });

  it("returns expected key from known name", () => {
    const { result } = renderHook(() => useStateNames());
    const [, , getStateKey] = result.current;

    expect(getStateKey("Alabama")).toBe("AL");
  });

  it("returns expected key from known key", () => {
    const { result } = renderHook(() => useStateNames());
    const [, , getStateKey] = result.current;

    expect(getStateKey("AL")).toBe("AL");
  });

  it("returns value passed when key is not known", () => {
    const { result } = renderHook(() => useStateNames());
    const [, , getStateKey] = result.current;

    expect(getStateKey("XXX")).toBe("XXX");
  });
});
