import { useEffect, useRef, useState } from "react";
import { STORAGE_PREFIX } from "../constants";

const useLocalStorage = <V>(
  key: string,
  defaultValue: V | string = "",
  { serialize = JSON.stringify, deserialize = JSON.parse } = {}
): [V, (value: V) => void] => {
  const storageKey = `${STORAGE_PREFIX}${key}`;

  const [state, setState] = useState<V>(() => {
    const valueInLocalStorage =
      window.localStorage.getItem(storageKey) ??
      window.localStorage.getItem(key);
    if (valueInLocalStorage) {
      try {
        return deserialize(valueInLocalStorage);
      } catch {
        return defaultValue as V;
      }
    }
    return defaultValue as V;
  });

  const prevKeyRef = useRef(storageKey);

  useEffect(() => {
    const prevKey = prevKeyRef.current;
    if (prevKey !== storageKey) {
      window.localStorage.removeItem(prevKey);
    }
    prevKeyRef.current = storageKey;
    window.localStorage.setItem(storageKey, serialize(state));
  }, [storageKey, state, serialize]);

  return [state, setState];
};

export default useLocalStorage;
