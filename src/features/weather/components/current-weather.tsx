import { formatTemperature } from "@/features/weather/lib/weather-formatters";
import { WeatherSymbol } from "@/features/weather/components/weather-symbol";
import type { WeatherReport } from "@/features/weather/types";
import { InteractiveCard } from "@/features/weather/components/interactive-card";

type CurrentWeatherProps = {
  weather: WeatherReport;
  onOpen?: () => void;
};

export function CurrentWeather({ weather, onOpen }: CurrentWeatherProps) {
  const updatedTime = weather.current.updatedAt.replace("T", " ");

  return (
    <InteractiveCard onClick={onOpen} aria-label="Open temperature details" className="relative overflow-hidden p-6 lg:p-7">
      <div className="relative z-10 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div>
          <p className="text-sm font-medium text-weather-muted">{weather.location.name}</p>
          <p className="text-sm text-weather-subtle">
            {[weather.location.region, weather.location.country].filter(Boolean).join(", ")}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <WeatherSymbol condition={weather.current.conditionKey} className="h-8 w-8 text-weather-accent" />
            <p className="text-lg font-medium text-weather-foreground">{weather.current.condition}</p>
          </div>
          <p className="mt-2 text-sm text-weather-muted">
            H: {formatTemperature(weather.current.high, weather.unit)} · L: {formatTemperature(weather.current.low, weather.unit)}
          </p>
          <p className="mt-4 text-xs text-weather-subtle">
            Updated {updatedTime} ({weather.timezoneAbbreviation ?? weather.timezone})
          </p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-6xl font-light tracking-tight text-weather-foreground md:text-7xl">
            {formatTemperature(weather.current.temperature, weather.unit)}
          </p>
          <p className="text-sm text-weather-muted">Feels like {formatTemperature(weather.current.apparentTemperature, weather.unit)}</p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-sky-200/5 to-transparent" />
    </InteractiveCard>
  );
}

