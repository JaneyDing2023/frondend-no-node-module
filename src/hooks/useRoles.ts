import { Role } from "@/types/enums/Role";
import { SelectSourceItem } from "@globalpayments/vega";
import { ascend, prop, sort } from "ramda";
import { useMemo } from "react";

/**
 * Gets key-value pairs of roles for select lists
 * @param exclude Array of Role keys to exclude from the results
 * @returns Array of objects with id and displayName properties sorted by displayName
 */
export default function useRoles(
  exclude: (keyof typeof Role)[] = []
): [
  getRoleItems: SelectSourceItem[],
  getRoleNumericValue: (value: string) => string | undefined,
] {
  const getRoleItems = useMemo((): SelectSourceItem[] => {
    const roleOptions = Object.entries(Role)
      .filter(
        ([key, value]) =>
          typeof value === "number" &&
          key !== "None" &&
          !exclude.includes(key as keyof typeof Role)
      )
      .map(([key, value]) => ({ id: value.toString(), displayName: key }));

    return sort(ascend(prop("displayName")), roleOptions);
  }, [exclude]);

  /**
   * Converts a string value to its corresponding numeric Role enum value
   * @param value String representation of role (name or ID)
   * @returns Numeric value of the Role enum or undefined if not found
   */
  const getRoleNumericValue = (value: string): string | undefined => {
    // If it's a numeric string, verify it's a valid role value
    if (!isNaN(Number(value))) {
      const numericValue = parseInt(value, 10);
      return Object.values(Role).includes(numericValue)
        ? numericValue.toString()
        : undefined;
    }

    // If it's a role name, get its numeric value
    return typeof Role[value as keyof typeof Role] === "number"
      ? Role[value as keyof typeof Role].toString()
      : undefined;
  };

  return [getRoleItems, getRoleNumericValue];
}
