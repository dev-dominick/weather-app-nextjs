"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchCities } from "@/features/weather/api/geocoding";

const SEARCH_DEBOUNCE_MS = 250;

export function useCitySearch(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timerId);
  }, [query]);

  const normalizedQuery = debouncedQuery.trim();

  return useQuery({
    queryKey: ["city-search", normalizedQuery],
    queryFn: ({ signal }) => searchCities(normalizedQuery, signal),
    enabled: normalizedQuery.length >= 2,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
    retry: 0,
  });
}
