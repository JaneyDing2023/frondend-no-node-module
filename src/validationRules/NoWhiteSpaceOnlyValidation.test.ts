import { NoWhiteSpaceOnlyValidation } from "./NoWhiteSpaceOnlyValidation";

describe("NoWhiteSpaceOnlyValidation", () => {
  it("should return true for valid input", () => {
    const input = "valid input";
    const result = NoWhiteSpaceOnlyValidation.evaluate(input);

    expect(result.isValid).toBe(true);
    expect(result.message).toBe("");
  });

  it("should return false for input with only whitespace", () => {
    const input = "   ";
    const result = NoWhiteSpaceOnlyValidation.evaluate(input);

    expect(result.isValid).toBe(false);
    expect(result.message).toBe("White space only is not a valid input");
  });
});
