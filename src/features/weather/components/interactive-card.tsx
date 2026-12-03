import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type InteractiveCardProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  children: ReactNode;
};

export function InteractiveCard({ className, children, ...props }: InteractiveCardProps) {
  return (
    <button
      type="button"
      className={cn(
        "w-full rounded-weather-xl border border-weather-border bg-weather-surface p-4 text-left shadow-weather-card backdrop-blur transition hover:border-slate-500/60 hover:bg-weather-surface-elevated/70",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
