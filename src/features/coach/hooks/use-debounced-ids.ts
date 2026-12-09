import { useEffect, useState } from "react";

const DEBOUNCE_MS = 400;

// Ids are opaque API values, so the joined key can be split back without ambiguity.
export function useDebouncedIds(ids: string[]) {
  const key = ids.join(",");
  const [debounced, setDebounced] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(key ? key.split(",") : []), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [key]);

  return debounced;
}
