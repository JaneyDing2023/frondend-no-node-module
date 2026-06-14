import { useMemo } from "react";
import { ClaimType } from "@/types/enums/ClaimType";
import { sort } from "ramda";
import { mapClaimToWords } from "../mappers/mapClaimToWords";

export default function useClaims(): [claimTypeNames: string[]] {
  const claims = useMemo(
    () => Object.entries(ClaimType).filter(([key]) => isNaN(Number(key))),
    []
  );

  const claimTypeNames = useMemo((): string[] => {
    return sort(
      (a, b) => a.localeCompare(b),
      claims.map(([, value]) => mapClaimToWords(Number(value) as ClaimType))
    );
  }, [claims]);

  return [claimTypeNames];
}
