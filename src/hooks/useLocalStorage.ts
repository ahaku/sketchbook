import { useEffect, useRef, useState } from "react";

const useLocalStorage = <V>(
  key: string,
  defaultValue: V | string = "",
  { serialize = JSON.stringify, deserialize = JSON.parse } = {}
): [V, (value: V) => void] => {
  const [state, setState] = useState<V>(() => {
    const valueInLocalStorage = window.localStorage.getItem(key);
    if (valueInLocalStorage) {
      try {
        return deserialize(valueInLocalStorage);
      } catch {
        return defaultValue as V;
      }
    }
    return defaultValue as V;
  });

  const prevKeyRef = useRef(key);

  useEffect(() => {
    const prevKey = prevKeyRef.current;
    if (prevKey !== key) {
      window.localStorage.removeItem(prevKey);
    }
    prevKeyRef.current = key;
    window.localStorage.setItem(key, serialize(state));
  }, [key, state, serialize]);

  return [state, setState];
};

export default useLocalStorage;
