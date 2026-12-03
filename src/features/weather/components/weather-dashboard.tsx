"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CurrentWeather } from "@/features/weather/components/current-weather";
import { DailyForecast } from "@/features/weather/components/daily-forecast";
import { HourlyForecast } from "@/features/weather/components/hourly-forecast";
import { LocationSearch } from "@/features/weather/components/location-search";
import { MobileControls } from "@/features/weather/components/mobile-controls";
import { PrecipitationChart } from "@/features/weather/components/precipitation-chart";
import { WeatherBackground } from "@/features/weather/components/weather-background";
import { WeatherDetailCard } from "@/features/weather/components/weather-detail-card";
import { WeatherDetailPanel } from "@/features/weather/components/weather-detail-panel";
import { CitySidebar } from "@/features/weather/components/city-sidebar";
import { useSavedCities } from "@/features/weather/hooks/use-saved-cities";
import { useWeather } from "@/features/weather/hooks/use-weather";
import { formatLocationLabel } from "@/features/weather/lib/weather-formatters";
import type { WeatherDetailId, WeatherLocation } from "@/features/weather/types";

const DEFAULT_LOCATION: WeatherLocation = {
  id: 4887398,
  name: "Chicago",
  region: "Illinois",
  country: "United States",
  countryCode: "US",
  latitude: 41.8781,
  longitude: -87.6298,
};

function geolocationId(latitude: number, longitude: number): number {
  const lat = Math.round((latitude + 90) * 10_000);
  const lon = Math.round((longitude + 180) * 10_000);
  return lat * 1_000_000 + lon;
}

export function WeatherDashboard() {
  const [query, setQuery] = useState(DEFAULT_LOCATION.name);
  const { savedCities, saveCity, removeCity, unit, setUnit } = useSavedCities();
  const [activeLocation, setActiveLocation] = useState<WeatherLocation | null>(DEFAULT_LOCATION);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<WeatherDetailId | null>(null);
  const weatherQuery = useWeather(activeLocation, unit);

  const statusText = useMemo(() => {
    if (weatherQuery.isPending) return "Loading latest weather...";
    if (weatherQuery.isFetching) return "Refreshing weather in the background...";
    return null;
  }, [weatherQuery.isFetching, weatherQuery.isPending]);

  function onSelectLocation(location: WeatherLocation) {
    setActiveLocation(location);
    setQuery(location.name);
    saveCity(location);
  }

  function onUseMyLocation() {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is unavailable in this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoError(null);
        const location: WeatherLocation = {
          id: geolocationId(position.coords.latitude, position.coords.longitude),
          name: "Current location",
          region: "",
          country: "",
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        onSelectLocation(location);
      },
      () => {
        setGeoError("Location permission was denied or timed out.");
      },
      { timeout: 10000 },
    );
  }

  const weather = weatherQuery.data;

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-weather-canvas text-weather-foreground">
      {weather && <WeatherBackground condition={weather.current.conditionKey} isDay={weather.current.isDay} />}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] space-y-4 px-3 py-4 md:px-5 lg:space-y-6 lg:px-8 lg:py-7">
        <Card className="p-4 md:p-5">
          <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-weather-muted">Atmos Weather</p>
              <h1 className="text-lg font-semibold text-weather-foreground">Live global forecast</h1>
              <p className="text-xs text-weather-subtle">Simple, reliable weather intelligence</p>
            </div>
            <div className="min-w-0">
              <LocationSearch value={query} onValueChange={setQuery} onSelect={onSelectLocation} compact />
            </div>
            <div className="hidden items-center gap-2 lg:flex">
              <div className="flex items-center gap-2">
                <Button
                  variant={unit === "fahrenheit" ? "primary" : "secondary"}
                  onClick={() => setUnit("fahrenheit")}
                  type="button"
                  aria-label="Set temperature unit to Fahrenheit"
                >
                  °F
                </Button>
                <Button
                  variant={unit === "celsius" ? "primary" : "secondary"}
                  onClick={() => setUnit("celsius")}
                  type="button"
                  aria-label="Set temperature unit to Celsius"
                >
                  °C
                </Button>
              </div>
              <Button variant="secondary" className="gap-2" onClick={onUseMyLocation} type="button">
                <Crosshair className="h-4 w-4" />
                Use my location
              </Button>
            </div>
          </div>
          <div className="mt-4 lg:hidden">
            <MobileControls
              activeLocationId={activeLocation?.id ?? null}
              locations={savedCities}
              onSelect={onSelectLocation}
              onUseMyLocation={onUseMyLocation}
              unit={unit}
              onUnitChange={setUnit}
            />
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
          <div className="hidden lg:block">
            <CitySidebar
              activeLocationId={activeLocation?.id ?? null}
              locations={savedCities}
              onSelect={onSelectLocation}
              onRemove={removeCity}
              onUseMyLocation={onUseMyLocation}
            />
          </div>

          <section className="min-w-0 space-y-4 lg:space-y-6">
          {statusText && <p className="text-sm text-weather-muted">{statusText}</p>}
          {geoError && (
            <Card className="border-amber-200/30 bg-amber-500/15 py-3">
              <p className="text-sm text-amber-100">{geoError}</p>
            </Card>
          )}

          {weatherQuery.isError && (
            <Card className="flex items-start gap-3 border-rose-300/35 bg-rose-500/20">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-100" />
              <div>
                <p className="font-medium text-rose-100">Couldn&apos;t load weather data.</p>
                <p className="text-sm text-rose-100/90">Try a different city, or check your internet connection and retry.</p>
              </div>
            </Card>
          )}

          {weatherQuery.isPending && (
            <Card className="space-y-3 p-6">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-16 w-32" />
              <Skeleton className="h-4 w-56" />
            </Card>
          )}

          {weather && (
            <>
              <CurrentWeather weather={weather} onOpen={() => setSelectedDetail("temperature")} />

              <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <HourlyForecast hourly={weather.hourly} unit={unit} onOpen={() => setSelectedDetail("hourly")} />
                <PrecipitationChart hourly={weather.hourly} onOpen={() => setSelectedDetail("precipitation")} />
              </div>

              <DailyForecast daily={weather.daily} unit={unit} onOpen={() => setSelectedDetail("daily")} />

              <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {weather.details.map((detail) => (
                  <WeatherDetailCard
                    key={detail.label}
                    label={detail.label}
                    value={detail.value}
                    helper={detail.helper}
                    onOpen={() => setSelectedDetail(
                      detail.label === "Feels Like"
                        ? "feels-like"
                        : detail.label === "Humidity"
                          ? "humidity"
                          : detail.label === "Wind"
                            ? "wind"
                            : detail.label === "UV Index"
                              ? "uv"
                              : detail.label === "Sunrise"
                                ? "sunrise"
                              : detail.label === "Sunset"
                                ? "sunrise"
                                : "feels-like",
                    )}
                  />
                ))}
                {weather.current.visibility !== undefined && (
                  <WeatherDetailCard
                    label="Visibility"
                    value={`${(weather.current.visibility / 1000).toFixed(1)} km`}
                    helper="Current horizontal visibility"
                    onOpen={() => setSelectedDetail("visibility")}
                  />
                )}
                {weather.current.surfacePressure !== undefined && (
                  <WeatherDetailCard
                    label="Pressure"
                    value={`${weather.current.surfacePressure} hPa`}
                    helper="Surface atmospheric pressure"
                    onOpen={() => setSelectedDetail("pressure")}
                  />
                )}
                <WeatherDetailCard
                  label="Air Quality"
                  value={weather.airQuality?.usAqi ? `${Math.round(weather.airQuality.usAqi)} AQI` : "Unavailable"}
                  helper={
                    weather.airQuality?.pm25
                      ? `PM2.5 ${Math.round(weather.airQuality.pm25)} · PM10 ${Math.round(weather.airQuality.pm10 ?? 0)}`
                      : "Air quality feed unavailable"
                  }
                  onOpen={() => setSelectedDetail("air-quality")}
                />
              </section>

              <footer className="pt-2 text-xs text-weather-muted">
                Weather for {formatLocationLabel(weather.location)} · Data by Open-Meteo · Updated {weather.current.updatedAt.replace("T", " ")}{" "}
                {weather.timezoneAbbreviation ?? weather.timezone}
              </footer>
            </>
          )}

          {!weather && (
            <Card className="py-6 text-center">
              <p className="text-sm text-weather-muted">Select a location to load the forecast.</p>
            </Card>
          )}
          </section>
        </div>
      </div>
      {weather && (
        <WeatherDetailPanel
          detail={selectedDetail}
          weather={weather}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </main>
  );
}
