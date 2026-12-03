import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

const styles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-weather-accent text-weather-accent-foreground hover:bg-sky-200",
  secondary: "border border-weather-border bg-weather-surface-elevated text-weather-foreground hover:bg-slate-700/40",
  ghost: "text-weather-muted hover:bg-weather-surface-elevated hover:text-weather-foreground",
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-weather-md px-4 text-sm font-medium transition focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}

