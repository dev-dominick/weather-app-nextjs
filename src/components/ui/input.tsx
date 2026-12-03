import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-weather-md border border-weather-border bg-weather-surface-elevated px-4 text-sm text-weather-foreground placeholder:text-weather-subtle focus-visible:outline-none",
        className,
      )}
      {...props}
    />
  );
});

