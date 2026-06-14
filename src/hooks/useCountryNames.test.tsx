import { renderHook } from "@testing-library/react";
import useCountryNames from "../hooks/useCountryNames";

describe("useCountryNames", () => {
  it("returns expected name from known key", () => {
    const { result } = renderHook(() => useCountryNames());
    const [, , getCountryName] = result.current;

    expect(getCountryName("US")).toBe("United States");
  });

  it("returns value passed when name is not known", () => {
    const { result } = renderHook(() => useCountryNames());
    const [, , getCountryName] = result.current;

    expect(getCountryName("XX")).toBe("XX");
  });
});
