import { Card } from "@/components/ui/card";
import { InteractiveCard } from "@/features/weather/components/interactive-card";

type WeatherDetailCardProps = {
  label: string;
  value: string;
  helper: string;
  onOpen?: () => void;
};

export function WeatherDetailCard({ label, value, helper, onOpen }: WeatherDetailCardProps) {
  if (onOpen) {
    return (
      <InteractiveCard onClick={onOpen} aria-label={`Open ${label} details`} className="space-y-1.5">
        <p className="text-xs uppercase tracking-[0.16em] text-weather-muted">{label}</p>
        <p className="text-xl font-semibold text-weather-foreground">{value}</p>
        <p className="text-sm text-weather-subtle">{helper}</p>
      </InteractiveCard>
    );
  }
  return (
    <Card className="space-y-1.5">
      <p className="text-xs uppercase tracking-[0.16em] text-weather-muted">{label}</p>
      <p className="text-xl font-semibold text-weather-foreground">{value}</p>
      <p className="text-sm text-weather-subtle">{helper}</p>
    </Card>
  );
}

