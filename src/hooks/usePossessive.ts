import { useMemo } from "react";

export function usePossessive(input: string): string {
  return useMemo(() => {
    return input.endsWith("s") ? `${input}'` : `${input}'s`;
  }, [input]);
}
