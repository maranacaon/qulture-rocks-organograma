import { Inject, Injectable } from '@nestjs/common';
import {
  HIERARCHY_REPOSITORY,
  type HierarchyRepository,
} from '../domain/hierarchy.repository.js';
import { requireActiveEmployee } from './require-active-employee.js';

@Injectable()
export class GetSecondLevelReportsUseCase {
  constructor(
    @Inject(HIERARCHY_REPOSITORY)
    private readonly hierarchy: HierarchyRepository,
  ) {}

  async execute(employeeId: string) {
    const employee = requireActiveEmployee(
      await this.hierarchy.findMember(employeeId),
    );

    const members = await this.hierarchy.findActiveByCompany(
      employee.companyId,
    );

    const directReportIds = new Set(
      members
        .filter((member) => member.managerId === employee.id)
        .map((member) => member.id),
    );

    return members.filter(
      (member) =>
        member.managerId !== null && directReportIds.has(member.managerId),
    );
  }
}
