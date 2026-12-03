import { ChevronRight } from "lucide-react";
import { formatTemperature } from "@/features/weather/lib/weather-formatters";
import { WeatherSymbol } from "@/features/weather/components/weather-symbol";
import type { DailyForecast as DailyItem, TemperatureUnit } from "@/features/weather/types";
import { InteractiveCard } from "@/features/weather/components/interactive-card";

type DailyForecastProps = {
  daily: DailyItem[];
  unit: TemperatureUnit;
  onOpen?: () => void;
};

export function DailyForecast({ daily, unit, onOpen }: DailyForecastProps) {
  return (
    <InteractiveCard onClick={onOpen} aria-label="Open daily forecast details">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-weather-muted">10-day forecast</h2>
        <span className="text-xs text-weather-muted">Expand</span>
      </div>
      <div className="space-y-2">
        {daily.map((day) => {
          return (
            <article key={day.date} className="grid grid-cols-[4.4rem_1.4rem_2.8rem_3.4rem_3.4rem_1.1rem] items-center gap-2 py-1.5 text-sm">
              <p className="font-medium text-weather-foreground">{day.label}</p>
              <WeatherSymbol condition={day.conditionKey} className="h-4 w-4 text-weather-accent" />
              <p className="text-right text-xs text-sky-200/90">{day.precipitationProbability}%</p>
              <p className="text-weather-muted">{formatTemperature(day.low, unit)}</p>
              <p className="text-right text-weather-foreground">{formatTemperature(day.high, unit)}</p>
              <ChevronRight className="h-4 w-4 text-weather-subtle" />
            </article>
          );
        })}
      </div>
    </InteractiveCard>
  );
}

