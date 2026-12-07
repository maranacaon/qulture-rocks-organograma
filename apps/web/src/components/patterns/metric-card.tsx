import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const iconTileVariants = cva(
  "flex size-10 shrink-0 items-center justify-center rounded-xl",
  {
    variants: {
      tone: {
        primary: "bg-primary-soft text-primary",
        secondary: "bg-secondary text-secondary-foreground",
        neutral: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

interface MetricCardProps extends VariantProps<typeof iconTileVariants> {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  hint?: React.ReactNode;
  className?: string;
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  hint,
  tone,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "flex min-h-28 items-start gap-4 rounded-xl border bg-card p-5 shadow-card transition-shadow hover:shadow-card-hover",
        className,
      )}
    >
      <div className={iconTileVariants({ tone })}>
        <Icon className="size-5" />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>

        <div className="mt-1 text-2xl font-semibold tracking-tight">
          {value}
        </div>

        {hint && (
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            {hint}
          </div>
        )}
      </div>
    </div>
  );
}
