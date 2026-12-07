import { Inject, Injectable } from '@nestjs/common';
import { GetCompanyUseCase } from '../../companies/application/get-company.use-case.js';
import type { Employee } from '../domain/employee.entity.js';
import { EmployeeEmailTakenError } from '../domain/employee.errors.js';
import {
  EMPLOYEE_REPOSITORY,
  type EmployeeRepository,
} from '../domain/employee.repository.js';

export interface CreateEmployeeCommand {
  companyId: string;
  name: string;
  email: string;
  picture?: string | null;
}

@Injectable()
export class CreateEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employees: EmployeeRepository,
    private readonly getCompany: GetCompanyUseCase,
  ) {}

  async execute(command: CreateEmployeeCommand): Promise<Employee> {
    await this.getCompany.execute(command.companyId);

    if (await this.employees.existsByEmail(command.companyId, command.email)) {
      throw new EmployeeEmailTakenError();
    }

    return this.employees.create({
      companyId: command.companyId,
      name: command.name,
      email: command.email,
      picture: command.picture ?? null,
    });
  }
}
