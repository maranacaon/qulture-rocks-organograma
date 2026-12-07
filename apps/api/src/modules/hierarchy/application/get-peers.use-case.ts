import { Inject, Injectable } from '@nestjs/common';
import {
  HIERARCHY_REPOSITORY,
  type HierarchyRepository,
} from '../domain/hierarchy.repository.js';
import { requireActiveEmployee } from './require-active-employee.js';

@Injectable()
export class GetPeersUseCase {
  constructor(
    @Inject(HIERARCHY_REPOSITORY)
    private readonly hierarchy: HierarchyRepository,
  ) {}

  async execute(employeeId: string) {
    const employee = requireActiveEmployee(
      await this.hierarchy.findMember(employeeId),
    );

    if (!employee.managerId) {
      return [];
    }

    const members = await this.hierarchy.findActiveByCompany(
      employee.companyId,
    );

    return members.filter(
      (member) =>
        member.id !== employee.id && member.managerId === employee.managerId,
    );
  }
}
