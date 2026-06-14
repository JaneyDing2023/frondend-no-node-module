import { and, isEmpty, isNil, not } from "ramda";

export const buildUrlParams = <T extends string>(
  searchParams: ReadonlyMap<T, string>
): URLSearchParams => {
  const params = new URLSearchParams();

  for (const [key, value] of searchParams) {
    if (and(not(isEmpty(value)), not(isNil(value)))) {
      params.set(key, value);
    }
  }
  return params;
};
