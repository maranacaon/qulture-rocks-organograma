import { NotFoundError } from '../../../shared/errors/domain.error.js';
import type { HierarchyEmployee } from '../domain/hierarchy.entity.js';

export function requireActiveEmployee(
  employee: HierarchyEmployee | null,
): HierarchyEmployee {
  if (!employee || !employee.active) {
    throw new NotFoundError('Employee not found');
  }

  return employee;
}
