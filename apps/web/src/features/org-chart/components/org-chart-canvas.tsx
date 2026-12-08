"use client";

import * as React from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
} from "@xyflow/react";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { DocumentType } from "@/generated/graphql";
import { EmployeesDocument } from "@/features/employees/graphql/employees.graphql";
import { createOrgChartLayout } from "@/features/org-chart/lib/org-chart-layout";
import { useOrgChartStore } from "@/features/org-chart/store/org-chart-store";
import { EmployeeNode } from "./employee-node";

interface OrgChartCanvasProps {
  employees: DocumentType<typeof EmployeesDocument>["employees"];
}

const nodeTypes = { employee: EmployeeNode };

export function OrgChartCanvas({ employees }: OrgChartCanvasProps) {
  const search = useOrgChartStore((state) => state.search);
  const setSearch = useOrgChartStore((state) => state.setSearch);
  const layout = React.useMemo(
    () => createOrgChartLayout(employees, search),
    [employees, search],
  );

  return (
    <div className="relative h-[calc(100dvh-17rem)] min-h-[560px] overflow-hidden rounded-2xl border bg-[#fdfcfd]">
      <div className="absolute top-4 left-4 z-10 w-[min(22rem,calc(100%-2rem))]">
        <div className="relative">
          <span className="pointer-events-none absolute top-0 left-0 flex h-8 items-center pl-3">
            <SearchIcon className="size-4 text-muted-foreground" />
          </span>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome ou e-mail"
            className="bg-background pl-9 shadow-sm"
          />
        </div>
      </div>

      <ReactFlow
        nodes={layout.nodes}
        edges={layout.edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.16, maxZoom: 1 }}
        minZoom={0.25}
        maxZoom={1.5}
        nodesDraggable={false}
        nodesConnectable={false}
        style={{ background: "#fdfcfd" }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#dec9dc"
          bgColor="#fdfcfd"
        />
        <Controls
          showInteractive={false}
          className="!border-border !bg-card !shadow-card"
        />
        <MiniMap
          nodeColor="#dec9dc"
          maskColor="rgba(255,255,255,.75)"
          className="!border-border !bg-card"
          pannable
          zoomable
        />
      </ReactFlow>
    </div>
  );
}
