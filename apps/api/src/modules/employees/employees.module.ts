import { Module } from '@nestjs/common';
import { CompaniesModule } from '../companies/companies.module.js';
import { CreateEmployeeUseCase } from './application/create-employee.use-case.js';
import { DeactivateEmployeeUseCase } from './application/deactivate-employee.use-case.js';
import { ListEmployeesUseCase } from './application/list-employees.use-case.js';
import { EMPLOYEE_REPOSITORY } from './domain/employee.repository.js';
import { PrismaEmployeeRepository } from './infrastructure/prisma-employee.repository.js';
import { EmployeeResolver } from './presentation/employee.resolver.js';

@Module({
  imports: [CompaniesModule],
  providers: [
    EmployeeResolver,
    CreateEmployeeUseCase,
    ListEmployeesUseCase,
    DeactivateEmployeeUseCase,
    { provide: EMPLOYEE_REPOSITORY, useClass: PrismaEmployeeRepository },
  ],
})
export class EmployeesModule {}
