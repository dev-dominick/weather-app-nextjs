"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { DetailChart } from "@/features/weather/components/detail-chart";
import type { WeatherDetailId, WeatherReport } from "@/features/weather/types";

type WeatherDetailPanelProps = {
  detail: WeatherDetailId | null;
  weather: WeatherReport;
  onClose: () => void;
};

const titles: Record<WeatherDetailId, string> = {
  temperature: "Temperature",
  hourly: "Hourly forecast",
  daily: "Daily forecast",
  precipitation: "Precipitation",
  wind: "Wind",
  humidity: "Humidity",
  uv: "UV index",
  "air-quality": "Air quality",
  sunrise: "Sunrise and sunset",
  visibility: "Visibility",
  pressure: "Atmospheric pressure",
  "feels-like": "Feels-like temperature",
};

function formatDirection(degrees: number | undefined): string {
  if (degrees === undefined) return "Unavailable";
  const directions = ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"];
  return directions[Math.round(degrees / 45) % directions.length] ?? "North";
}

function uvCategory(index: number): string {
  if (index < 3) return "Low";
  if (index < 6) return "Moderate";
  if (index < 8) return "High";
  if (index < 11) return "Very high";
  return "Extreme";
}

function aqiCategory(value: number): string {
  if (value <= 50) return "Good";
  if (value <= 100) return "Moderate";
  if (value <= 150) return "Unhealthy for sensitive groups";
  if (value <= 200) return "Unhealthy";
  if (value <= 300) return "Very unhealthy";
  return "Hazardous";
}

export function WeatherDetailPanel({ detail, weather, onClose }: WeatherDetailPanelProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [selectedDay, setSelectedDay] = useState(0);

  useEffect(() => {
    if (!detail) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
      previouslyFocused?.focus();
    };
  }, [detail]);

  if (!detail) return null;

  const unit = weather.unit === "fahrenheit" ? "°F" : "°C";
  const windUnit = weather.windSpeedUnit === "mph" ? "mph" : "km/h";
  const day = weather.daily[selectedDay];
  const firstHourlyWithDewPoint = weather.hourly.find((hour) => hour.dewPoint !== undefined);
  const firstHourlyWithGust = weather.hourly.find((hour) => hour.windGust !== undefined);

  let content;
  if (detail === "temperature" || detail === "feels-like") {
    content = (
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-2">
          <Summary label="Current" value={`${weather.current.temperature}${unit}`} />
          <Summary label="Feels like" value={`${weather.current.apparentTemperature}${unit}`} />
          <Summary label="Range" value={`${weather.current.low}–${weather.current.high}${unit}`} />
        </div>
        <DetailChart
          title="Temperature"
          unit={unit}
          secondaryLabel="Feels like"
          points={weather.hourly.map((hour) => ({
            label: hour.label,
            value: hour.temperature,
            secondaryValue: hour.apparentTemperature,
          }))}
        />
      </div>
    );
  } else if (detail === "hourly") {
    content = (
      <DetailChart
        title="Hourly temperature"
        unit={unit}
        points={weather.hourly.map((hour) => ({ label: hour.label, value: hour.temperature, detail: hour.condition }))}
      />
    );
  } else if (detail === "daily") {
    const min = Math.min(...weather.daily.map((item) => item.low));
    const max = Math.max(...weather.daily.map((item) => item.high));
    const span = Math.max(1, max - min);
    content = (
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-weather-md border border-weather-border bg-weather-surface-elevated/45 p-2">
          <button
            type="button"
            className="min-h-11 rounded-weather-md border border-weather-border px-3 py-1.5 text-xs text-weather-muted disabled:opacity-40"
            onClick={() => setSelectedDay((index) => Math.max(0, index - 1))}
            disabled={selectedDay <= 0}
          >
            Previous day
          </button>
          <div className="text-center">
            <p className="text-xs text-weather-muted">Selected day</p>
            <p className="text-sm font-semibold text-weather-foreground">{day?.label ?? "—"}</p>
          </div>
          <button
            type="button"
            className="min-h-11 rounded-weather-md border border-weather-border px-3 py-1.5 text-xs text-weather-muted disabled:opacity-40"
            onClick={() => setSelectedDay((index) => Math.min(weather.daily.length - 1, index + 1))}
            disabled={selectedDay >= weather.daily.length - 1}
          >
            Next day
          </button>
        </div>
        <div className="grid gap-1">
          {weather.daily.map((item, index) => (
            <button
              type="button"
              key={item.date}
              aria-pressed={selectedDay === index}
              onClick={() => setSelectedDay(index)}
              className="grid min-h-11 grid-cols-[4.5rem_2.8rem_3rem_3rem_minmax(4.5rem,1fr)_3rem] items-center gap-2 rounded-weather-md border border-weather-border px-3 py-2 text-left text-xs text-weather-muted aria-pressed:border-sky-300/70 aria-pressed:bg-weather-surface-elevated aria-pressed:text-weather-foreground"
            >
              <span className="font-medium">{item.label}</span>
              <span>{item.condition}</span>
              <span>{item.precipitationProbability}%</span>
              <span>{item.low}{unit}</span>
              <span className="relative block h-1.5 rounded-full bg-weather-border">
                <span
                  className="absolute top-0 h-1.5 rounded-full bg-gradient-to-r from-sky-300 to-weather-warm"
                  style={{
                    left: `${((item.low - min) / span) * 100}%`,
                    width: `${Math.max(4, ((item.high - item.low) / span) * 100)}%`,
                  }}
                />
              </span>
              <span className="text-right">{item.high}{unit}</span>
            </button>
          ))}
        </div>
        {day && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <Summary label="Condition" value={day.condition} />
              <Summary label="High" value={`${day.high}${unit}`} />
              <Summary label="Low" value={`${day.low}${unit}`} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Summary label="Precipitation" value={`${day.precipitationProbability}%`} />
              <Summary label="Daylight" value={`${Math.round(day.daylightDurationSeconds / 360) / 10}h`} />
              <Summary label="Sunrise" value={day.sunrise.match(/T(\d{2}:\d{2})/)?.[1] ?? "Unavailable"} />
              <Summary label="Sunset" value={day.sunset.match(/T(\d{2}:\d{2})/)?.[1] ?? "Unavailable"} />
            </div>
          </>
        )}
      </div>
    );
  } else if (detail === "precipitation") {
    content = (
      <DetailChart
        title="Precipitation probability"
        unit="%"
        points={weather.hourly.map((hour) => ({
          label: hour.label,
          value: hour.precipitationProbability,
          detail: hour.precipitationAmount === undefined ? "Amount unavailable" : `${hour.precipitationAmount} mm`,
        }))}
      />
    );
  } else if (detail === "wind") {
    content = (
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-2">
          <Summary label="Speed" value={`${weather.current.windSpeed} ${windUnit}`} />
          <Summary label="Direction" value={formatDirection(weather.current.windDirection)} />
          <Summary label="Gusts" value={firstHourlyWithGust?.windGust !== undefined ? `${Math.round(firstHourlyWithGust.windGust)} ${windUnit}` : "Unavailable"} />
        </div>
        <DetailChart
          title="Hourly wind"
          unit={` ${windUnit}`}
          points={weather.hourly
            .filter((hour) => hour.windSpeed !== undefined)
            .map((hour) => ({ label: hour.label, value: hour.windSpeed as number, secondaryValue: hour.windGust }))}
        />
      </div>
    );
  } else if (detail === "humidity") {
    content = (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2">
          <Summary label="Relative humidity" value={`${weather.current.humidity}%`} />
          <Summary label="Dew point" value={firstHourlyWithDewPoint?.dewPoint !== undefined ? `${firstHourlyWithDewPoint.dewPoint}${unit}` : "Unavailable"} />
        </div>
        <DetailChart
          title="Hourly humidity"
          unit="%"
          points={weather.hourly
            .filter((hour) => hour.humidity !== undefined)
            .map((hour) => ({ label: hour.label, value: hour.humidity as number }))}
        />
      </div>
    );
  } else if (detail === "uv") {
    content = (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2">
          <Summary label="Daily maximum" value={`${weather.current.uvIndex} · ${uvCategory(weather.current.uvIndex)}`} />
          <Summary label="Clear-sky maximum" value={weather.daily[0]?.uvIndexClearSkyMax !== undefined ? `${weather.daily[0].uvIndexClearSkyMax}` : "Unavailable"} />
        </div>
        <DetailChart
          title="Hourly UV index"
          unit=""
          points={weather.hourly
            .filter((hour) => hour.uvIndex !== undefined)
            .map((hour) => ({ label: hour.label, value: hour.uvIndex as number }))}
        />
      </div>
    );
  } else if (detail === "air-quality") {
    const aq = weather.airQuality;
    content = aq?.usAqi === undefined ? (
      <Summary label="Status" value="Unavailable" />
    ) : (
      <div className="space-y-5">
        <Summary label="US AQI" value={`${Math.round(aq.usAqi)} · ${aqiCategory(aq.usAqi)}`} />
        <div className="grid grid-cols-2 gap-2">
          <Summary label="PM2.5" value={aq.pm25 === undefined ? "Unavailable" : `${aq.pm25} µg/m³`} />
          <Summary label="PM10" value={aq.pm10 === undefined ? "Unavailable" : `${aq.pm10} µg/m³`} />
          <Summary label="Ozone" value={aq.ozone === undefined ? "Unavailable" : `${aq.ozone} µg/m³`} />
          <Summary label="NO₂" value={aq.no2 === undefined ? "Unavailable" : `${aq.no2} µg/m³`} />
          <Summary label="SO₂" value={aq.so2 === undefined ? "Unavailable" : `${aq.so2} µg/m³`} />
          <Summary label="CO" value={aq.co === undefined ? "Unavailable" : `${aq.co} µg/m³`} />
        </div>
        {aq.hourlyAqi && aq.hourlyAqi.length > 0 && (
          <DetailChart
            title="Hourly US AQI"
            unit=""
            points={aq.hourlyAqi.map((item) => ({
              label: item.timestamp.match(/T(\d{2})/)?.[1] ? `${item.timestamp.match(/T(\d{2})/)?.[1]}:00` : item.timestamp,
              value: item.value,
            }))}
          />
        )}
      </div>
    );
  } else if (detail === "sunrise") {
    content = (
      <div className="grid grid-cols-2 gap-2">
        <Summary label="Sunrise" value={weather.daily[0]?.sunrise.match(/T(\d{2}:\d{2})/)?.[1] ?? "Unavailable"} />
        <Summary label="Sunset" value={weather.daily[0]?.sunset.match(/T(\d{2}:\d{2})/)?.[1] ?? "Unavailable"} />
        <Summary label="Daylight" value={`${Math.round((weather.daily[0]?.daylightDurationSeconds ?? 0) / 360) / 10}h`} />
        <Summary label="Timezone" value={weather.timezoneAbbreviation ?? weather.timezone} />
      </div>
    );
  } else if (detail === "visibility") {
    content = (
      <div className="space-y-5">
        <Summary label="Current visibility" value={weather.current.visibility === undefined ? "Unavailable" : `${(weather.current.visibility / 1000).toFixed(1)} km`} />
        <DetailChart
          title="Hourly visibility"
          unit=" km"
          points={weather.hourly
            .filter((hour) => hour.visibility !== undefined)
            .map((hour) => ({ label: hour.label, value: (hour.visibility as number) / 1000 }))}
        />
      </div>
    );
  } else {
    content = (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2">
          <Summary label="Surface pressure" value={weather.current.surfacePressure === undefined ? "Unavailable" : `${weather.current.surfacePressure} hPa`} />
          <Summary label="Mean sea level" value={weather.current.seaLevelPressure === undefined ? "Unavailable" : `${weather.current.seaLevelPressure} hPa`} />
        </div>
        <DetailChart
          title="Hourly pressure"
          unit=" hPa"
          points={weather.hourly
            .filter((hour) => hour.pressure !== undefined)
            .map((hour) => ({ label: hour.label, value: hour.pressure as number }))}
        />
      </div>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="weather-detail-title"
      aria-describedby="weather-detail-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onClose={onClose}
      className="weather-detail-dialog m-auto max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-weather-xl border border-weather-border bg-weather-surface p-0 text-weather-foreground shadow-weather-card backdrop:bg-black/70 md:max-h-[85vh]"
    >
      <div className="flex h-full max-h-[calc(100vh-2rem)] flex-col md:max-h-[85vh]">
        <header className="sticky top-0 z-10 flex items-start justify-between border-b border-weather-border bg-weather-surface/95 px-5 py-4 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-weather-muted">{weather.location.name}</p>
            <h2 id="weather-detail-title" className="mt-1 text-xl font-semibold">{titles[detail]}</h2>
            <p id="weather-detail-description" className="text-xs text-weather-muted">
              Detailed weather measurements for {weather.location.name}.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${titles[detail]} details`}
            className="flex h-10 w-10 items-center justify-center rounded-weather-md border border-weather-border text-weather-muted hover:bg-weather-surface-elevated hover:text-weather-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-5">{content}</div>
      </div>
    </dialog>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-weather-md border border-weather-border bg-weather-surface-elevated/45 p-3">
      <p className="text-xs text-weather-muted">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-weather-foreground">{value}</p>
    </div>
  );
}
