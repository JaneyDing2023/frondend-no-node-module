import { useState } from "react";

export type Updater<T> = (
  partial: Partial<T>
) => void | ((setter: (s: Partial<T>) => void) => void);

export function useStateObject<T>(state: T): [T, Updater<T>] {
  const [value, setValue] = useState(state);

  const setState = (arg: Partial<T> | ((value: Partial<T>) => T)) => {
    if (typeof arg === "function") {
      const fn = arg as (value: T) => T;

      setValue((v: T) => {
        const newState = fn(v);

        return {
          ...v,
          ...newState,
        };
      });
    } else {
      if (value === null || value === undefined) {
        setValue(arg as T);
      } else {
        setValue((v: T) => {
          return {
            ...v,
            ...arg,
          } as T;
        });
      }
    }
  };

  return [value, setState];
}
