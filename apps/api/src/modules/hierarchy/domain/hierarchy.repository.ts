import type { HierarchyEmployee } from './hierarchy.entity.js';

export interface HierarchyRepository {
  findMember(id: string): Promise<HierarchyEmployee | null>;
  findActiveByCompany(companyId: string): Promise<HierarchyEmployee[]>;
  assignManager(
    employeeId: string,
    managerId: string | null,
    validate: (
      employee: HierarchyEmployee,
      manager: HierarchyEmployee | null,
      members: HierarchyEmployee[],
    ) => void,
  ): Promise<HierarchyEmployee>;
}

export const HIERARCHY_REPOSITORY = Symbol('HIERARCHY_REPOSITORY');
