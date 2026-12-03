"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatLocationLabel } from "@/features/weather/lib/weather-formatters";
import { useCitySearch } from "@/features/weather/hooks/use-city-search";
import type { WeatherLocation } from "@/features/weather/types";

type LocationSearchProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSelect: (location: WeatherLocation) => void;
  compact?: boolean;
};

const MAX_VISIBLE_RESULTS = 6;

function rankLocation(result: WeatherLocation, query: string): number {
  const q = query.trim().toLowerCase();
  const name = result.name.toLowerCase();
  const region = (result.region ?? "").toLowerCase();
  const country = (result.country ?? "").toLowerCase();
  const full = formatLocationLabel(result).toLowerCase();

  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  if (full.startsWith(q)) return 2;
  if (region.startsWith(q) || country.startsWith(q)) return 3;
  if (name.includes(q)) return 4;
  if (full.includes(q)) return 5;
  return 6;
}

export function LocationSearch({ value, onValueChange, onSelect, compact = false }: LocationSearchProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [popoverStyle, setPopoverStyle] = useState<CSSProperties | null>(null);
  const search = useCitySearch(value);
  const results = useMemo(() => {
    if (!search.data) return [];
    return [...search.data]
      .sort((a, b) => rankLocation(a, value) - rankLocation(b, value))
      .slice(0, MAX_VISIBLE_RESULTS);
  }, [search.data, value]);
  const shouldShowEmpty = results.length === 0 && value.trim().length >= 2 && !search.isLoading && !search.isError;
  const shouldShowDropdown = isOpen && value.trim().length >= 2;

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !popoverRef.current?.contains(target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    if (!shouldShowDropdown) return;

    function updatePopoverPosition() {
      const input = inputRef.current;
      if (!input) return;
      const rect = input.getBoundingClientRect();
      const viewportPadding = 12;
      const maxHeight = Math.min(320, window.innerHeight * 0.45);
      const roomBelow = window.innerHeight - rect.bottom - viewportPadding;
      const roomAbove = rect.top - viewportPadding;
      const openAbove = roomBelow < 180 && roomAbove > roomBelow;
      const top = openAbove ? Math.max(viewportPadding, rect.top - maxHeight - 8) : Math.min(window.innerHeight - maxHeight - viewportPadding, rect.bottom + 8);
      const width = Math.min(rect.width, window.innerWidth - viewportPadding * 2);
      const left = Math.min(window.innerWidth - width - viewportPadding, Math.max(viewportPadding, rect.left));

      setPopoverStyle({
        position: "fixed",
        top,
        left,
        width,
        maxHeight,
      });
    }

    updatePopoverPosition();
    window.addEventListener("resize", updatePopoverPosition);
    window.addEventListener("scroll", updatePopoverPosition, true);
    return () => {
      window.removeEventListener("resize", updatePopoverPosition);
      window.removeEventListener("scroll", updatePopoverPosition, true);
    };
  }, [shouldShowDropdown, value, results.length, search.isLoading]);

  function commitSelection(city: WeatherLocation) {
    onSelect(city);
    onValueChange(city.name);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!shouldShowDropdown || results.length === 0) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? results.length - 1 : index - 1));
      return;
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      commitSelection(results[activeIndex] as WeatherLocation);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div ref={rootRef}>
      <Card className={compact ? "relative border-0 bg-transparent p-0 shadow-none" : "relative"}>
        <label
          className={compact ? "sr-only" : "mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-weather-muted"}
          htmlFor="city-search"
        >
          Search city
        </label>
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-weather-muted" aria-hidden />
          <Input
            id="city-search"
            ref={inputRef}
            value={value}
            onChange={(event) => {
              onValueChange(event.target.value);
              setIsOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={onInputKeyDown}
            placeholder="Search cities worldwide"
            role="combobox"
            aria-autocomplete="list"
            aria-controls={listboxId}
            aria-expanded={shouldShowDropdown}
            aria-activedescendant={activeIndex >= 0 ? `city-option-${listboxId}-${results[activeIndex]?.id}` : undefined}
            autoComplete="off"
          />
        </div>
        {shouldShowDropdown && popoverStyle && createPortal(
          <div
            ref={popoverRef}
            id={listboxId}
            role="listbox"
            style={popoverStyle}
            className="z-40 overflow-auto rounded-weather-md border border-weather-border bg-weather-surface-elevated/95 shadow-weather-card backdrop-blur"
          >
            {search.isLoading && (
              <div className="space-y-2 p-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            )}
            {search.isError && (
              <p role="alert" className="m-2 rounded-weather-md border border-rose-300/40 bg-rose-500/20 px-3 py-2 text-sm text-rose-100">
                Couldn&apos;t search cities right now. Please try again.
              </p>
            )}
            {results.length > 0 && (
              <ul className="max-h-80 overflow-y-auto p-2">
                {results.map((city, index) => (
                  <li key={city.id}>
                    <Button
                      id={`city-option-${listboxId}-${city.id}`}
                      role="option"
                      aria-selected={activeIndex === index}
                      variant="ghost"
                      className="h-auto w-full justify-start rounded-weather-md px-3 py-2 text-left"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => commitSelection(city)}
                      onMouseEnter={() => setActiveIndex(index)}
                      type="button"
                    >
                      {formatLocationLabel(city)}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {shouldShowEmpty && <p className="p-3 text-sm text-weather-muted">No locations found for that query.</p>}
          </div>,
          document.body,
        )}
      </Card>
    </div>
  );
}
