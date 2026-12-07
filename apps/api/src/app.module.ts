import { Module } from '@nestjs/common';
import { CompaniesModule } from './modules/companies/companies.module.js';
import { EmployeesModule } from './modules/employees/employees.module.js';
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
  ],
})
export class AppModule {}
