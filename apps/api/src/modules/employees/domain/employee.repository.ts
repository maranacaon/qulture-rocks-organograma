import type { Employee } from './employee.entity.js';

export interface CreateEmployeeData {
  companyId: string;
  name: string;
  email: string;
  picture: string | null;
}

export interface EmployeeRepository {
  create(data: CreateEmployeeData): Promise<Employee>;
  findById(id: string): Promise<Employee | null>;
  findActiveByCompany(companyId: string): Promise<Employee[]>;
  existsByEmail(companyId: string, email: string): Promise<boolean>;
  deactivate(id: string, deactivatedAt: Date): Promise<Employee>;
}

export const EMPLOYEE_REPOSITORY = Symbol('EMPLOYEE_REPOSITORY');
