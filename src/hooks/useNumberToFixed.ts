import { useCallback } from "react";

/**
 * Hook that provides utilities to fix JavaScript's floating point mathematical issues
 * Addresses problems like 0.1 + 0.2 !== 0.3, precision loss, and safe number operations
 */
export const useNumberToFixed = () => {
  /**
   * Get the number of decimal places in a number
   */
  const getDecimalPlaces = useCallback((num: number): number => {
    if (Math.floor(num) === num) return 0;
    const str = num.toString();
    if (str.indexOf(".") !== -1 && str.indexOf("e-") === -1) {
      return str.split(".")[1].length;
    } else if (str.indexOf("e-") !== -1) {
      const parts = str.split("e-");
      return parseInt(parts[1], 10) + (parts[0].split(".")[1] || "").length;
    }
    return 0;
  }, []);

  /**
   * Convert a number to integer by removing decimal point
   */
  const toInteger = useCallback(
    (num: number): number => {
      const decimalPlaces = getDecimalPlaces(num);
      return Math.round(num * Math.pow(10, decimalPlaces));
    },
    [getDecimalPlaces]
  );

  /**
   * Safe addition that fixes floating point precision issues
   */
  const safeAdd = useCallback(
    (a: number, b: number): number => {
      const aDecimals = getDecimalPlaces(a);
      const bDecimals = getDecimalPlaces(b);
      const maxDecimals = Math.max(aDecimals, bDecimals);
      const multiplier = Math.pow(10, maxDecimals);

      return (
        (Math.round(a * multiplier) + Math.round(b * multiplier)) / multiplier
      );
    },
    [getDecimalPlaces]
  );

  /**
   * Safe subtraction that fixes floating point precision issues
   */
  const safeSubtract = useCallback(
    (a: number, b: number): number => {
      const aDecimals = getDecimalPlaces(a);
      const bDecimals = getDecimalPlaces(b);
      const maxDecimals = Math.max(aDecimals, bDecimals);
      const multiplier = Math.pow(10, maxDecimals);

      return (
        (Math.round(a * multiplier) - Math.round(b * multiplier)) / multiplier
      );
    },
    [getDecimalPlaces]
  );

  /**
   * Safe multiplication that fixes floating point precision issues
   */
  const safeMultiply = useCallback(
    (a: number, b: number): number => {
      const aDecimals = getDecimalPlaces(a);
      const bDecimals = getDecimalPlaces(b);
      const totalDecimals = aDecimals + bDecimals;

      const aInt = toInteger(a);
      const bInt = toInteger(b);

      return (aInt * bInt) / Math.pow(10, totalDecimals);
    },
    [getDecimalPlaces, toInteger]
  );

  /**
   * Safe division that fixes floating point precision issues
   */
  const safeDivide = useCallback(
    (a: number, b: number, precision: number = 10): number => {
      if (b === 0) throw new Error("Division by zero");

      const aInt = toInteger(a);
      const bInt = toInteger(b);
      const aDecimals = getDecimalPlaces(a);
      const bDecimals = getDecimalPlaces(b);

      const multiplier = Math.pow(10, precision);
      const result = (aInt * multiplier) / bInt;
      const decimalAdjustment = bDecimals - aDecimals;

      return (
        Math.round(result * Math.pow(10, decimalAdjustment)) /
        (multiplier * Math.pow(10, decimalAdjustment))
      );
    },
    [getDecimalPlaces, toInteger]
  );

  return {
    safeAdd,
    safeSubtract,
    safeMultiply,
    safeDivide,
  };
};

export default useNumberToFixed;
