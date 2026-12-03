import type { HourlyForecast } from "@/features/weather/types";
import { InteractiveCard } from "@/features/weather/components/interactive-card";

type PrecipitationChartProps = {
  hourly: HourlyForecast[];
  onOpen?: () => void;
};

export function PrecipitationChart({ hourly, onOpen }: PrecipitationChartProps) {
  const points = hourly.slice(0, 12);
  const maxPrecip = Math.max(10, ...points.map((point) => point.precipitationProbability));

  return (
    <InteractiveCard onClick={onOpen} aria-label="Open precipitation details">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-weather-muted">Precipitation next 12 hours</h2>
      <div className="mb-2 flex items-center justify-between text-[11px] text-weather-subtle">
        <span>Chance</span>
        <span>{maxPrecip}% peak</span>
      </div>
      <div className="grid grid-cols-12 items-end gap-2" role="img" aria-label="Precipitation probability chart for the next 12 hours">
        {points.map((hour) => (
          <div key={hour.timestamp} className="flex flex-col items-center gap-2">
            <div className="flex h-24 w-full items-end rounded-t-sm border border-weather-border/70 bg-weather-surface-elevated/50 px-0.5">
              <div
                className="w-full rounded-t-sm bg-gradient-to-t from-sky-400/40 to-sky-200/85"
                style={{ height: `${Math.max(6, Math.round((hour.precipitationProbability / maxPrecip) * 100))}%` }}
              />
            </div>
            <span className="text-[11px] text-weather-subtle">{hour.label === "Now" ? "Now" : hour.label.replace(" ", "")}</span>
          </div>
        ))}
      </div>
    </InteractiveCard>
  );
}

