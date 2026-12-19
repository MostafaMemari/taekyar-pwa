"use client";

import { useCallback, useEffect, useState } from "react";

const SEARCH_DEBOUNCE_MS = 500;

export function useDebouncedSearch() {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const reset = useCallback(() => {
    setSearch("");
    setTerm("");
  }, []);

  return { search, setSearch, term, reset };
}
