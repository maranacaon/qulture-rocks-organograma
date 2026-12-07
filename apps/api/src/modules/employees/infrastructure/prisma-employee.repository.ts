import { Injectable } from '@nestjs/common';
import {
  Prisma,
  type Employee as PrismaEmployee,
} from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../shared/database/prisma.service.js';
import type { Employee } from '../domain/employee.entity.js';
import { EmployeeEmailTakenError } from '../domain/employee.errors.js';
import type {
  CreateEmployeeData,
  EmployeeRepository,
} from '../domain/employee.repository.js';

const UNIQUE_CONSTRAINT_VIOLATION = 'P2002';

function toDomain(record: PrismaEmployee): Employee {
  return {
    id: record.id,
    companyId: record.companyId,
    name: record.name,
    email: record.email,
    picture: record.picture,
    managerId: record.managerId,
    active: record.active,
    createdAt: record.createdAt,
  };
}

@Injectable()
export class PrismaEmployeeRepository implements EmployeeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateEmployeeData): Promise<Employee> {
    try {
      return toDomain(await this.prisma.employee.create({ data }));
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_CONSTRAINT_VIOLATION
      ) {
        throw new EmployeeEmailTakenError();
      }
      throw error;
    }
  }

  async findById(id: string): Promise<Employee | null> {
    const record = await this.prisma.employee.findUnique({ where: { id } });
    return record ? toDomain(record) : null;
  }

  async findActiveByCompany(companyId: string): Promise<Employee[]> {
    const records = await this.prisma.employee.findMany({
      where: { companyId, active: true },
      orderBy: [{ name: 'asc' }, { createdAt: 'asc' }],
    });

    return records.map(toDomain);
  }

  async existsByEmail(companyId: string, email: string): Promise<boolean> {
    const count = await this.prisma.employee.count({
      where: { companyId, email },
    });

    return count > 0;
  }

  async deactivate(id: string, deactivatedAt: Date): Promise<Employee> {
    const [, deactivated] = await this.prisma.$transaction([
      this.prisma.employee.updateMany({
        where: { managerId: id, active: true },
        data: { managerId: null },
      }),

      this.prisma.employee.update({
        where: { id },
        data: { active: false, deletedAt: deactivatedAt },
      }),
    ]);

    return toDomain(deactivated);
  }
}
