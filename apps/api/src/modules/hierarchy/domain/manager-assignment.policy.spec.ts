import { DomainErrorCode } from '../../../shared/errors/domain.error.js';
import {
  HierarchyCycleError,
  InactiveEmployeeError,
  ManagerInDifferentCompanyError,
  SelfManagementError,
} from './hierarchy.errors.js';
import {
  assertCanAssignManager,
  type HierarchyMember,
} from './manager-assignment.policy.js';

const employee: HierarchyMember = {
  id: 'employee',
  companyId: 'company-1',
  active: true,
};

const manager: HierarchyMember = {
  id: 'manager',
  companyId: 'company-1',
  active: true,
};

const noManagers = () => null;

describe('assertCanAssignManager', () => {
  it('accepts an active manager from the same company without a cycle', () => {
    expect(() =>
      assertCanAssignManager({ employee, manager, managerOf: noManagers }),
    ).not.toThrow();
  });

  it('rejects an employee as their own manager', () => {
    expect(() =>
      assertCanAssignManager({
        employee,
        manager: employee,
        managerOf: noManagers,
      }),
    ).toThrow(SelfManagementError);
  });

  it('rejects a manager from another company', () => {
    expect(() =>
      assertCanAssignManager({
        employee,
        manager: { ...manager, companyId: 'company-2' },
        managerOf: noManagers,
      }),
    ).toThrow(ManagerInDifferentCompanyError);
  });

  it('rejects a deactivated manager', () => {
    expect(() =>
      assertCanAssignManager({
        employee,
        manager: { ...manager, active: false },
        managerOf: noManagers,
      }),
    ).toThrow(new InactiveEmployeeError('manager'));
  });

  it('rejects a deactivated employee', () => {
    expect(() =>
      assertCanAssignManager({
        employee: { ...employee, active: false },
        manager,
        managerOf: noManagers,
      }),
    ).toThrow(new InactiveEmployeeError('employee'));
  });

  it('rejects a manager that reports to the employee', () => {
    const managerOf = (id: string) => (id === 'manager' ? 'employee' : null);

    expect(() =>
      assertCanAssignManager({ employee, manager, managerOf }),
    ).toThrow(HierarchyCycleError);
  });

  it('reports every violation as UNPROCESSABLE_ENTITY', () => {
    const attempt = () =>
      assertCanAssignManager({
        employee,
        manager: { ...manager, companyId: 'company-2' },
        managerOf: noManagers,
      });

    expect(attempt).toThrow(
      expect.objectContaining({ code: DomainErrorCode.UNPROCESSABLE_ENTITY }),
    );
  });
});
