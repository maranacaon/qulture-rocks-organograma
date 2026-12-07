import { HierarchyCycleError } from './hierarchy.errors.js';
import type { HierarchyEmployee, OrgChartNode } from './hierarchy.entity.js';

export function buildOrgTree(employees: HierarchyEmployee[]): OrgChartNode[] {
  const byId = new Map(employees.map((employee) => [employee.id, employee]));
  const reportsByManager = new Map<string, HierarchyEmployee[]>();
  const roots: HierarchyEmployee[] = [];

  for (const employee of employees) {
    if (!employee.managerId || !byId.has(employee.managerId)) {
      roots.push(employee);
      continue;
    }

    const reports = reportsByManager.get(employee.managerId) ?? [];
    reports.push(employee);
    reportsByManager.set(employee.managerId, reports);
  }

  for (const reports of reportsByManager.values()) {
    reports.sort(compareEmployees);
  }

  roots.sort(compareEmployees);

  const visited = new Set<string>();
  const buildNode = (employee: HierarchyEmployee): OrgChartNode => {
    visited.add(employee.id);
    const reports = (reportsByManager.get(employee.id) ?? []).map(buildNode);
    return { employee, reports };
  };

  const tree = roots.map(buildNode);
  if (visited.size !== employees.length) {
    throw new HierarchyCycleError();
  }

  return tree;
}

function compareEmployees(
  first: HierarchyEmployee,
  second: HierarchyEmployee,
): number {
  return (
    first.name.localeCompare(second.name) ||
    first.createdAt.getTime() - second.createdAt.getTime()
  );
}
