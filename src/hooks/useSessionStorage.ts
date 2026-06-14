import React, { useCallback } from "react";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";

export function useSessionStorage<T>(
  keyName: SessionStorageKey,
  defaultValue?: T
): [T, (newValue: T) => void] {
  const [storedValue, setStoredValue] = React.useState<T>((): T => {
    try {
      const value = window.sessionStorage.getItem(keyName);
      if (value) {
        return JSON.parse(value) as T;
      } else if (defaultValue || defaultValue === null) {
        window.sessionStorage.setItem(keyName, JSON.stringify(defaultValue));
        return defaultValue;
      }
      return {} as T;
    } catch {
      return {} as T;
    }
  });

  const setValue = useCallback(
    (newValue: T) => {
      try {
        window.sessionStorage.setItem(keyName, JSON.stringify(newValue));
      } catch {}
      setStoredValue(newValue);
    },
    [keyName]
  );

  return [storedValue, setValue];
}
