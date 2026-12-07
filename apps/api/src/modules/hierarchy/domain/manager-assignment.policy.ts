import { wouldCreateCycle, type ManagerLookup } from './cycle-validator.js';
import {
  HierarchyCycleError,
  InactiveEmployeeError,
  ManagerInDifferentCompanyError,
  SelfManagementError,
} from './hierarchy.errors.js';

export interface HierarchyMember {
  readonly id: string;
  readonly companyId: string;
  readonly active: boolean;
}

export interface ManagerAssignment {
  employee: HierarchyMember;
  manager: HierarchyMember;
  managerOf: ManagerLookup;
}

export function assertCanAssignManager({
  employee,
  manager,
  managerOf,
}: ManagerAssignment): void {
  if (employee.id === manager.id) {
    throw new SelfManagementError();
  }

  if (!employee.active) {
    throw new InactiveEmployeeError('employee');
  }

  if (!manager.active) {
    throw new InactiveEmployeeError('manager');
  }

  if (employee.companyId !== manager.companyId) {
    throw new ManagerInDifferentCompanyError();
  }

  if (wouldCreateCycle(employee.id, manager.id, managerOf)) {
    throw new HierarchyCycleError();
  }
}
