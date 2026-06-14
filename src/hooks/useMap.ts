import { and, isEmpty, isNil, not } from "ramda";
import { useState } from "react";

/**
 * Hook to manage a stateful instance of Map.
 @param initialValue
 @returns {Map<K, V>} A stateful Map.
 @returns A method to add key and value to map or if value is empty, null, or undefined, remove key from map.
 @returns A method to merge map with the supplied map filtering out key value pairs with a value that empty, null, or undefined.
 @returns A method to replace all keys and values with a set of new keys and values.
 */
export default function useMap<K, V>(
  initialValue: ReadonlyMap<K, V> | (() => ReadonlyMap<K, V>)
): [
  map: ReadonlyMap<K, V>,
  mutateMap: (key: K, value: V | null | undefined) => void,
  mergeMap: (partial: ReadonlyMap<K, V>) => void,
  replaceMap: (partial: ReadonlyMap<K, V>) => void,
] {
  const [map, setMap] = useState(initialValue);

  const mutateMap = (key: K, value: V | null | undefined) => {
    if (and(not(isEmpty(value)), not(isNil(value)))) {
      setMap((prev) => new Map<K, V>(prev).set(key, value!));
    } else {
      removeFromMap(key);
    }
  };

  const mergeMap = (partial: ReadonlyMap<K, V>) => {
    setMap((prev) => new Map([...prev, ...partial]));
  };

  const replaceMap = (partial: ReadonlyMap<K, V>) => {
    setMap(partial);
  };

  const removeFromMap = (key: K) => {
    setMap((prev) => {
      const newMap = new Map<K, V>(prev);

      newMap.delete(key);

      return newMap;
    });
  };

  return [map, mutateMap, mergeMap, replaceMap];
}
