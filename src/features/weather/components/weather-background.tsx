import { cn } from "@/lib/utils";
import type { WeatherConditionKey } from "@/features/weather/types";

type WeatherBackgroundProps = {
  condition: WeatherConditionKey;
  isDay: boolean;
};

const conditionClasses: Record<WeatherConditionKey, string> = {
  clear: "from-sky-300/20 to-cyan-500/15",
  "partly-cloudy": "from-sky-300/15 to-slate-500/15",
  cloudy: "from-slate-400/18 to-slate-700/14",
  fog: "from-slate-300/20 to-slate-500/18",
  drizzle: "from-sky-400/18 to-blue-500/18",
  rain: "from-blue-500/18 to-indigo-600/18",
  snow: "from-slate-100/18 to-sky-200/16",
  storm: "from-violet-500/18 to-indigo-800/20",
  unknown: "from-sky-400/16 to-slate-700/16",
};

export function WeatherBackground({ condition, isDay }: WeatherBackgroundProps) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={cn("absolute -top-24 right-[-6rem] h-64 w-64 rounded-full blur-3xl", conditionClasses[condition])} />
      <div
        className={cn(
          "absolute bottom-[-7rem] left-[-7rem] h-64 w-64 rounded-full blur-3xl",
          isDay ? "bg-sky-200/12" : "bg-indigo-700/18",
        )}
      />
    </div>
  );
}

