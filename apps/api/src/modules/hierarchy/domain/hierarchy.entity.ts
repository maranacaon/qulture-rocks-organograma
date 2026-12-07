import type { HierarchyMember } from './manager-assignment.policy.js';

export interface HierarchyEmployee extends HierarchyMember {
  readonly name: string;
  readonly email: string;
  readonly picture: string | null;
  readonly managerId: string | null;
  readonly createdAt: Date;
}

export interface OrgChartNode {
  readonly employee: HierarchyEmployee;
  readonly reports: OrgChartNode[];
}
