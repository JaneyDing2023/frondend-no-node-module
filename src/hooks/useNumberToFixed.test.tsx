import useNumberToFixed from "@/hooks/useNumberToFixed";
import { renderHook } from "@testing-library/react";

describe("useNumberToFixed", () => {
  let hookResult: ReturnType<typeof useNumberToFixed>;

  beforeEach(() => {
    const { result } = renderHook(() => useNumberToFixed());
    hookResult = result.current;
  });

  describe("safeAdd", () => {
    it("should fix JavaScript floating point addition issues", () => {
      // Classic JS floating point problem: 0.1 + 0.2 !== 0.3
      expect(0.1 + 0.2).not.toBe(0.3); // Verify the problem exists
      expect(hookResult.safeAdd(0.1, 0.2)).toBe(0.3);
    });

    it("should handle other problematic floating point additions", () => {
      expect(hookResult.safeAdd(0.07, 0.01)).toBe(0.08);
      expect(hookResult.safeAdd(1.005, 0.06)).toBe(1.065);
      expect(hookResult.safeAdd(15.7, 9.2)).toBe(24.9);
    });

    it("should handle negative numbers", () => {
      expect(hookResult.safeAdd(-0.1, -0.2)).toBe(-0.3);
      expect(hookResult.safeAdd(0.1, -0.2)).toBe(-0.1);
      expect(hookResult.safeAdd(-0.1, 0.2)).toBe(0.1);
    });

    it("should handle whole numbers correctly", () => {
      expect(hookResult.safeAdd(5, 3)).toBe(8);
      expect(hookResult.safeAdd(0, 5)).toBe(5);
    });

    it("should handle large numbers", () => {
      expect(hookResult.safeAdd(999999.99, 0.01)).toBe(1000000);
      expect(hookResult.safeAdd(123456.789, 987654.321)).toBe(1111111.11);
    });
  });

  describe("safeSubtract", () => {
    it("should fix JavaScript floating point subtraction issues", () => {
      // Classic JS floating point problem: 1.0 - 0.9 !== 0.1
      expect(1.0 - 0.9).not.toBe(0.1); // Verify the problem exists
      expect(hookResult.safeSubtract(1.0, 0.9)).toBe(0.1);
    });

    it("should handle other problematic floating point subtractions", () => {
      expect(hookResult.safeSubtract(0.3, 0.1)).toBe(0.2);
      expect(hookResult.safeSubtract(1.005, 0.005)).toBe(1);
      expect(hookResult.safeSubtract(15.7, 9.2)).toBe(6.5);
    });

    it("should handle negative results", () => {
      expect(hookResult.safeSubtract(0.1, 0.2)).toBe(-0.1);
      expect(hookResult.safeSubtract(-0.1, 0.2)).toBe(-0.3);
      expect(hookResult.safeSubtract(-0.1, -0.2)).toBe(0.1);
    });

    it("should handle whole numbers correctly", () => {
      expect(hookResult.safeSubtract(8, 3)).toBe(5);
      expect(hookResult.safeSubtract(5, 0)).toBe(5);
    });
  });

  describe("safeMultiply", () => {
    it("should fix JavaScript floating point multiplication issues", () => {
      // Classic JS floating point problem: 0.1 * 0.2 !== 0.02
      expect(0.1 * 0.2).not.toBe(0.02); // Verify the problem exists
      expect(hookResult.safeMultiply(0.1, 0.2)).toBe(0.02);
    });

    it("should handle other problematic floating point multiplications", () => {
      expect(hookResult.safeMultiply(0.1, 3)).toBe(0.3);
      expect(hookResult.safeMultiply(1.1, 1.1)).toBe(1.21);
      expect(hookResult.safeMultiply(2.2, 3.3)).toBe(7.26);
    });

    it("should handle multiplication with zero", () => {
      expect(hookResult.safeMultiply(5.5, 0)).toBe(0);
      expect(hookResult.safeMultiply(0, 3.14)).toBe(0);
    });

    it("should handle negative numbers", () => {
      expect(hookResult.safeMultiply(-0.1, 0.2)).toBe(-0.02);
      expect(hookResult.safeMultiply(-0.1, -0.2)).toBe(0.02);
      expect(hookResult.safeMultiply(0.1, -0.2)).toBe(-0.02);
    });

    it("should handle large numbers", () => {
      expect(hookResult.safeMultiply(123.45, 67.89)).toBe(8381.0205);
    });
  });

  describe("safeDivide", () => {
    it("should fix JavaScript floating point division issues", () => {
      // Classic JS floating point problem: 0.3 / 0.1 !== 3
      expect(0.3 / 0.1).not.toBe(3); // Verify the problem exists
      expect(hookResult.safeDivide(0.3, 0.1)).toBe(3);
    });

    it("should handle other problematic floating point divisions", () => {
      expect(hookResult.safeDivide(1, 3, 2)).toBe(0.33); // With precision control
      expect(hookResult.safeDivide(22, 7, 4)).toBe(3.1429);
      expect(hookResult.safeDivide(0.6, 0.2)).toBe(3);
    });

    it("should throw error for division by zero", () => {
      expect(() => hookResult.safeDivide(5, 0)).toThrow("Division by zero");
      expect(() => hookResult.safeDivide(0, 0)).toThrow("Division by zero");
    });

    it("should handle negative numbers", () => {
      expect(hookResult.safeDivide(-0.6, 0.2)).toBe(-3);
      expect(hookResult.safeDivide(0.6, -0.2)).toBe(-3);
      expect(hookResult.safeDivide(-0.6, -0.2)).toBe(3);
    });

    it("should handle division resulting in zero", () => {
      expect(hookResult.safeDivide(0, 5)).toBe(0);
      expect(hookResult.safeDivide(0, 0.1)).toBe(0);
    });

    it("should respect precision parameter", () => {
      expect(hookResult.safeDivide(1, 3, 2)).toBe(0.33);
      expect(hookResult.safeDivide(1, 3, 5)).toBe(0.33333);
      expect(hookResult.safeDivide(22, 7, 6)).toBe(3.142857);
    });
  });

  describe("Integration tests with known JavaScript floating point issues", () => {
    it("should handle the classic 0.1 + 0.2 problem", () => {
      const result = hookResult.safeAdd(0.1, 0.2);
      expect(result).toBe(0.3);
    });

    it("should handle 1.0 - 0.9 problem", () => {
      const result = hookResult.safeSubtract(1.0, 0.9);
      expect(result).toBe(0.1);
    });

    it("should handle 0.1 * 3 problem", () => {
      const result = hookResult.safeMultiply(0.1, 3);
      expect(result).toBe(0.3);
    });

    it("should handle 0.3 / 0.1 problem", () => {
      const result = hookResult.safeDivide(0.3, 0.1);
      expect(result).toBe(3);
    });

    it("should handle complex calculations", () => {
      // (0.1 + 0.2) * 10 - 0.3 should equal 2.7
      const step1 = hookResult.safeAdd(0.1, 0.2); // 0.3
      const step2 = hookResult.safeMultiply(step1, 10); // 3
      const result = hookResult.safeSubtract(step2, 0.3); // 2.7

      expect(result).toBe(2.7);
    });
  });
});
