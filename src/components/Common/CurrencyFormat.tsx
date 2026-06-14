"use client";

import { useFormatter } from "next-intl";
import { useMemo } from "react";

export default function CurrencyFormat({
  input,
  showAsPositive = false,
  showAsNegative = false,
}: {
  input: number;
  showAsPositive?: boolean;
  showAsNegative?: boolean;
}) {
  const format = useFormatter();

  return useMemo(() => {

    if (showAsPositive) {
      return `+${format.number(Math.abs(input), {
        style: "currency",
        currency: "USD",
      })}`;
    }
    else if (showAsNegative) {
      return `-${format.number(Math.abs(input), {
        style: "currency",
        currency: "USD",
      })}`;
    }

    return `${format.number(
      showAsPositive ? Math.abs(input) : input,
      {
        style: "currency",
        currency: "USD",
      }
    )}`;

  }, [format, input, showAsPositive, showAsNegative]);
}
