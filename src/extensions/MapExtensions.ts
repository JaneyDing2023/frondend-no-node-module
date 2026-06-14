/**
 * Gets an array of values from the specified Map.
 * Note that Map.values().toArray() is supported in Node v22 and higher.
 * @param map The instance of Map to retrieve values from
 */
export function valuesToArray<K, V>(map: Map<K, V>) {
  const valueArray = [];

  for (const [, value] of map) {
    valueArray.push(value);
  }

  return valueArray;
}
