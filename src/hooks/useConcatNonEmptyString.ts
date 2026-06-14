import { compose, filter, join } from "ramda";
import { useMemo } from "react";

export function useConcatNonEmptyString<T>(values: T[], separator = ", ") {
  return useMemo(
    () =>
      compose(
        join(separator),
        filter((val) => Boolean(val))
      )(values),
    [values, separator]
  );
}
