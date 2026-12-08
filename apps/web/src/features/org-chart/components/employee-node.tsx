"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { CrownIcon, MailIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useOrgChartStore } from "@/features/org-chart/store/org-chart-store";
import type { OrgChartFlowNode } from "@/features/org-chart/lib/org-chart-layout";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function EmployeeNode({ data }: NodeProps<OrgChartFlowNode>) {
  const selectEmployee = useOrgChartStore((state) => state.selectEmployee);
  const { employee, isSearchMatch, isDimmed, hasReports } = data;

  return (
    <>
      <Handle type="target" position={Position.Top} className="opacity-0" />

      <button
        type="button"
        onClick={() => selectEmployee(employee.id)}
        className={cn(
          "nodrag w-[250px] rounded-xl border bg-card p-4 text-left shadow-card transition-all hover:border-primary/30 hover:shadow-card-hover",
          isSearchMatch && "border-primary ring-3 ring-primary-soft",
          isDimmed && "opacity-35",
        )}
      >
        <div className="flex items-start gap-3">
          <Avatar size="lg">
            <AvatarImage src={employee.picture ?? undefined} alt="" />
            <AvatarFallback className="bg-primary-soft text-primary">
              {initials(employee.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-sm font-semibold">{employee.name}</p>
              {hasReports && (
                <Badge variant="secondary" className="shrink-0">
                  <CrownIcon />
                  Gestor
                </Badge>
              )}
            </div>

            <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <MailIcon className="size-3 shrink-0" />
              {employee.email}
            </p>
          </div>
        </div>

        <div className="mt-3 border-t pt-3 text-[11px] text-muted-foreground">
          {employee.managerId ? "Liderado" : "Topo da hierarquia"}
        </div>
      </button>

      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </>
  );
}
