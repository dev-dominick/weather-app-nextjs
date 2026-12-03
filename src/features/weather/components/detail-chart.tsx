"use client";

import { useState } from "react";

export type DetailChartPoint = {
  label: string;
  value: number;
  secondaryValue?: number;
  detail?: string;
};

type DetailChartProps = {
  title: string;
  unit: string;
  points: DetailChartPoint[];
  secondaryLabel?: string;
};

export function DetailChart({ title, unit, points, secondaryLabel }: DetailChartProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const numericPoints = points.filter((point) => Number.isFinite(point.value));
  const minimum = numericPoints.length ? Math.min(...numericPoints.map((point) => point.value), ...numericPoints.map((point) => point.secondaryValue ?? point.value)) : 0;
  const maximum = numericPoints.length ? Math.max(...numericPoints.map((point) => point.value), ...numericPoints.map((point) => point.secondaryValue ?? point.value)) : 1;
  const span = Math.max(1, maximum - minimum);
  const selected = points[selectedIndex] ?? points[0];
  const canStepBackward = selectedIndex > 0;
  const canStepForward = selectedIndex < Math.max(0, numericPoints.length - 1);

  function position(value: number) {
    return 176 - ((value - minimum) / span) * 144;
  }

  const width = 600;
  function pointX(index: number) {
    return numericPoints.length > 1 ? 12 + index * (width - 24) / (numericPoints.length - 1) : width / 2;
  }

  const primaryPath = numericPoints.map((point, index) => `${index === 0 ? "M" : "L"} ${pointX(index)} ${position(point.value)}`).join(" ");
  const secondaryPath = numericPoints
    .filter((point) => point.secondaryValue !== undefined)
    .map((point, index) => `${index === 0 ? "M" : "L"} ${pointX(numericPoints.indexOf(point))} ${position(point.secondaryValue as number)}`)
    .join(" ");

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-weather-muted">{title}</p>
          <p className="mt-1 text-2xl font-semibold text-weather-foreground">
            {selected ? `${Math.round(selected.value)}${unit}` : "Unavailable"}
          </p>
        </div>
        {selected && <p className="text-sm text-weather-muted">{selected.label}</p>}
      </div>

      {numericPoints.length > 0 ? (
        <>
          <svg
            viewBox="0 0 600 200"
            className="h-44 w-full"
            role="img"
            tabIndex={0}
            aria-label={`${title}. ${selected?.label ?? ""}: ${selected ? `${Math.round(selected.value)}${unit}` : "Unavailable"}`}
            onPointerMove={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
              setSelectedIndex(Math.round(ratio * (numericPoints.length - 1)));
            }}
            onClick={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
              setSelectedIndex(Math.round(ratio * (numericPoints.length - 1)));
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                setSelectedIndex((index) => Math.max(0, index - 1));
              }
              if (event.key === "ArrowRight") {
                event.preventDefault();
                setSelectedIndex((index) => Math.min(numericPoints.length - 1, index + 1));
              }
            }}
          >
            <line x1="12" y1="176" x2="588" y2="176" stroke="var(--color-weather-border)" />
            <line x1="12" y1="32" x2="588" y2="32" stroke="var(--color-weather-border)" strokeDasharray="4 6" />
            <path d={primaryPath} fill="none" stroke="var(--color-weather-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {secondaryPath && (
              <path d={secondaryPath} fill="none" stroke="var(--color-weather-warm)" strokeWidth="2" strokeDasharray="6 6" strokeLinecap="round" />
            )}
            {numericPoints.map((point, index) => (
              <circle
                key={`${point.label}-${index}`}
                cx={pointX(index)}
                cy={position(point.value)}
                r={selectedIndex === index ? "6" : "3"}
                fill={selectedIndex === index ? "var(--color-weather-accent)" : "var(--color-weather-surface)"}
                stroke="var(--color-weather-accent)"
                strokeWidth="2"
              />
            ))}
          </svg>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedIndex((index) => Math.max(0, index - 1))}
                disabled={!canStepBackward}
                className="min-h-11 rounded-weather-md border border-weather-border px-3 py-1.5 text-xs text-weather-muted disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setSelectedIndex((index) => Math.min(numericPoints.length - 1, index + 1))}
                disabled={!canStepForward}
                className="min-h-11 rounded-weather-md border border-weather-border px-3 py-1.5 text-xs text-weather-muted disabled:opacity-40"
              >
                Next
              </button>
            </div>
            <p className="text-xs text-weather-muted">{selected?.label ?? "—"}</p>
          </div>
          {secondaryLabel && selected?.secondaryValue !== undefined && (
            <p className="text-sm text-weather-warm">{secondaryLabel}: {Math.round(selected.secondaryValue)}{unit}</p>
          )}
        </>
      ) : (
        <p className="rounded-weather-md border border-weather-border p-4 text-sm text-weather-muted">No measurement is available for this view.</p>
      )}
    </section>
  );
}
