import { NetworkIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, className }: BrandMarkProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
        <NetworkIcon className="size-5" />
      </span>

      {!compact && (
        <span className="text-lg font-semibold tracking-tight text-primary">
          Organograma
        </span>
      )}
    </div>
  );
}
