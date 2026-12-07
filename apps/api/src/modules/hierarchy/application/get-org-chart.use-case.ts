import { Inject, Injectable } from '@nestjs/common';
import { GetCompanyUseCase } from '../../companies/application/get-company.use-case.js';
import {
  HIERARCHY_REPOSITORY,
  type HierarchyRepository,
} from '../domain/hierarchy.repository.js';
import { buildOrgTree } from '../domain/org-tree.entity.js';

@Injectable()
export class GetOrgChartUseCase {
  constructor(
    @Inject(HIERARCHY_REPOSITORY)
    private readonly hierarchy: HierarchyRepository,
    private readonly getCompany: GetCompanyUseCase,
  ) {}

  async execute(companyId: string) {
    await this.getCompany.execute(companyId);

    return buildOrgTree(await this.hierarchy.findActiveByCompany(companyId));
  }
}
