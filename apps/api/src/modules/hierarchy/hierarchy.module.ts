import { Module } from '@nestjs/common';
import { CompaniesModule } from '../companies/companies.module.js';
import { AssignManagerUseCase } from './application/assign-manager.use-case.js';
import { GetDirectReportsUseCase } from './application/get-direct-reports.use-case.js';
import { GetOrgChartUseCase } from './application/get-org-chart.use-case.js';
import { GetPeersUseCase } from './application/get-peers.use-case.js';
import { GetSecondLevelReportsUseCase } from './application/get-second-level-reports.use-case.js';
import { HIERARCHY_REPOSITORY } from './domain/hierarchy.repository.js';
import { PrismaHierarchyRepository } from './infrastructure/prisma-hierarchy.repository.js';
import { HierarchyResolver } from './presentation/hierarchy.resolver.js';

@Module({
  imports: [CompaniesModule],
  providers: [
    HierarchyResolver,
    AssignManagerUseCase,
    GetPeersUseCase,
    GetDirectReportsUseCase,
    GetSecondLevelReportsUseCase,
    GetOrgChartUseCase,
    { provide: HIERARCHY_REPOSITORY, useClass: PrismaHierarchyRepository },
  ],
})

export class HierarchyModule {}
