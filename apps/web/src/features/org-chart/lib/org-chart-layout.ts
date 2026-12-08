import dagre from "dagre";
import type { Edge, Node } from "@xyflow/react";
import type { DocumentType } from "@/generated/graphql";
import type { EmployeesDocument } from "@/features/employees/graphql/employees.graphql";

export type OrgChartEmployee =
  DocumentType<typeof EmployeesDocument>["employees"][number];

export type OrgChartNodeData = {
  employee: OrgChartEmployee;
  isSearchMatch: boolean;
  isDimmed: boolean;
  hasReports: boolean;
} & Record<string, unknown>;

export type OrgChartFlowNode = Node<OrgChartNodeData, "employee">;

const NODE_WIDTH = 250;
const NODE_HEIGHT = 112;

export function createOrgChartLayout(
  employees: OrgChartEmployee[],
  search: string,
): { nodes: OrgChartFlowNode[]; edges: Edge[] } {
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ rankdir: "TB", nodesep: 48, ranksep: 72 });

  const employeeById = new Map(
    employees.map((employee) => [employee.id, employee]),
  );
  const managerIds = new Set(
    employees.flatMap((employee) =>
      employee.managerId ? [employee.managerId] : [],
    ),
  );
  const normalizedSearch = search.trim().toLocaleLowerCase();

  for (const employee of employees) {
    graph.setNode(employee.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  const edges: Edge[] = [];
  for (const employee of employees) {
    if (!employee.managerId || !employeeById.has(employee.managerId)) continue;
    graph.setEdge(employee.managerId, employee.id);
    edges.push({
      id: `${employee.managerId}-${employee.id}`,
      source: employee.managerId,
      target: employee.id,
      type: "smoothstep",
      animated: false,
    });
  }

  dagre.layout(graph);

  const nodes = employees.map((employee) => {
    const position = graph.node(employee.id);
    const isSearchMatch =
      normalizedSearch.length > 0 &&
      `${employee.name} ${employee.email}`
        .toLocaleLowerCase()
        .includes(normalizedSearch);

    return {
      id: employee.id,
      type: "employee" as const,
      position: {
        x: position.x - NODE_WIDTH / 2,
        y: position.y - NODE_HEIGHT / 2,
      },
      data: {
        employee,
        isSearchMatch,
        isDimmed: normalizedSearch.length > 0 && !isSearchMatch,
        hasReports: managerIds.has(employee.id),
      },
    };
  });

  return { nodes, edges };
}
