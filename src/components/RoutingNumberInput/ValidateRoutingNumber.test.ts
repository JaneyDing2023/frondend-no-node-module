import { validateRoutingNumber } from "./ValidateRoutingNumber";

describe("validateRoutingNumber", () => {
  describe("evaluate", () => {
    it("should return isValid true for valid routing numbers", () => {
      // Valid routing numbers
      const validRoutingNumbers = ["264182120", "122000661", "064000059"];

      validRoutingNumbers.forEach((num) => {
        const result = validateRoutingNumber.evaluate(num);
        expect(result.isValid).toBe(true);
        expect(result.message).toBe("");
      });
    });

    it("should return isValid false for invalid routing numbers", () => {
      // Invalid routing numbers
      const invalidRoutingNumbers = ["122105154", "111111111", "999999999"];

      invalidRoutingNumbers.forEach((num) => {
        const result = validateRoutingNumber.evaluate(num);
        expect(result.isValid).toBe(false);
        expect(result.message).toBe("Value must be a valid routing number.");
      });
    });

    it("edge cases", () => {
      const edgeCases = ["12345678", "1234567890", "12345678X"];

      edgeCases.forEach((num) => {
        const result = validateRoutingNumber.evaluate(num);
        expect(result.isValid).toBe(false);
        expect(result.message).toBe("Value must be a valid routing number.");
      });
    });
  });
});
