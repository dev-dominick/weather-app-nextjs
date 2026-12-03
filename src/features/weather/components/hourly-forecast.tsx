import { formatTemperature } from "@/features/weather/lib/weather-formatters";
import { RainSymbol, WeatherSymbol } from "@/features/weather/components/weather-symbol";
import type { TemperatureUnit, WeatherReport } from "@/features/weather/types";
import { InteractiveCard } from "@/features/weather/components/interactive-card";

type HourlyForecastProps = {
  hourly: WeatherReport["hourly"];
  unit: TemperatureUnit;
  onOpen?: () => void;
};

export function HourlyForecast({ hourly, unit, onOpen }: HourlyForecastProps) {
  const preview = hourly.slice(0, 8);

  return (
    <InteractiveCard onClick={onOpen} aria-label="Open hourly forecast details" className="min-w-0">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-weather-muted">Hourly forecast</h2>
        <span className="text-xs text-weather-muted">View full timeline</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {preview.map((item) => (
          <article key={item.timestamp} className="relative px-2 py-2 text-center">
            <p className="text-xs text-weather-subtle">{item.label}</p>
            <WeatherSymbol condition={item.conditionKey} className="mx-auto my-2 h-[18px] w-[18px] text-weather-accent" />
            <p className="text-sm font-semibold text-weather-foreground">{formatTemperature(item.temperature, unit)}</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs text-sky-200">
              <RainSymbol className="h-3.5 w-3.5" />
              {item.precipitationProbability}%
            </p>
          </article>
        ))}
      </div>
    </InteractiveCard>
  );
}
