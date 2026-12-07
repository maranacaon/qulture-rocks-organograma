import { Inject, Injectable } from '@nestjs/common';
import { GetCompanyUseCase } from '../../companies/application/get-company.use-case.js';
import type { Employee } from '../domain/employee.entity.js';
import {
  EMPLOYEE_REPOSITORY,
  type EmployeeRepository,
} from '../domain/employee.repository.js';

@Injectable()
export class ListEmployeesUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employees: EmployeeRepository,
    private readonly getCompany: GetCompanyUseCase,
  ) {}

  async execute(companyId: string): Promise<Employee[]> {
    await this.getCompany.execute(companyId);
    return this.employees.findActiveByCompany(companyId);
  }
}
