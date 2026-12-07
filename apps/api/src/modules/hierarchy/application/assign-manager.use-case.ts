import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../shared/errors/domain.error.js';
import { InactiveEmployeeError } from '../domain/hierarchy.errors.js';
import {
  HIERARCHY_REPOSITORY,
  type HierarchyRepository,
} from '../domain/hierarchy.repository.js';
import { assertCanAssignManager } from '../domain/manager-assignment.policy.js';
export interface AssignManagerCommand {
  employeeId: string;
  managerId: string | null;
}

@Injectable()
export class AssignManagerUseCase {
  constructor(
    @Inject(HIERARCHY_REPOSITORY)
    private readonly hierarchy: HierarchyRepository,
  ) {}

  async execute(command: AssignManagerCommand) {
    return this.hierarchy.assignManager(
      command.employeeId,
      command.managerId,
      (employee, manager, members) => {
        if (!employee.active) {
          throw new InactiveEmployeeError('employee');
        }

        if (!command.managerId) {
          return;
        }

        if (!manager) {
          throw new NotFoundError('Manager not found');
        }

        const managers = new Map(members.map((member) => [member.id, member]));
        assertCanAssignManager({
          employee,
          manager,
          managerOf: (id) => managers.get(id)?.managerId,
        });
      },
    );
  }
}
