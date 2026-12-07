import { Module } from '@nestjs/common';
import { CompaniesModule } from './modules/companies/companies.module.js';
import { EmployeesModule } from './modules/employees/employees.module.js';
import { HierarchyModule } from './modules/hierarchy/hierarchy.module.js';
import { PrismaModule } from './shared/database/prisma.module.js';
import { ApiGraphQLModule } from './shared/graphql/graphql.module.js';
import { HealthModule } from './shared/health/health.module.js';

@Module({
  imports: [
    PrismaModule,
    ApiGraphQLModule,
    HealthModule,
    CompaniesModule,
    EmployeesModule,
    HierarchyModule,
  ],
})
export class AppModule {}
