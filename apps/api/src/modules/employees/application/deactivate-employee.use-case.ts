import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../shared/errors/domain.error.js';
import type { Employee } from '../domain/employee.entity.js';
import {
  EMPLOYEE_REPOSITORY,
  type EmployeeRepository,
} from '../domain/employee.repository.js';

@Injectable()
export class DeactivateEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employees: EmployeeRepository,
  ) {}

  async execute(id: string): Promise<Employee> {
    const employee = await this.employees.findById(id);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    if (!employee.active) {
      return employee;
    }

    return this.employees.deactivate(id, new Date());
  }
}
