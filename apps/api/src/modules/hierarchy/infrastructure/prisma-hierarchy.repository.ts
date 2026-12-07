import { Injectable } from '@nestjs/common';
import type { Employee as PrismaEmployee } from '../../../generated/prisma/client.js';
import { NotFoundError } from '../../../shared/errors/domain.error.js';
import { PrismaService } from '../../../shared/database/prisma.service.js';
import type { HierarchyEmployee } from '../domain/hierarchy.entity.js';
import type { HierarchyRepository } from '../domain/hierarchy.repository.js';

function toDomain(record: PrismaEmployee): HierarchyEmployee {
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
export class PrismaHierarchyRepository implements HierarchyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMember(id: string): Promise<HierarchyEmployee | null> {
    const record = await this.prisma.employee.findUnique({ where: { id } });
    return record ? toDomain(record) : null;
  }

  async findActiveByCompany(companyId: string): Promise<HierarchyEmployee[]> {
    const records = await this.prisma.employee.findMany({
      where: { companyId, active: true },
      orderBy: [{ name: 'asc' }, { createdAt: 'asc' }],
    });

    return records.map(toDomain);
  }

  async assignManager(
    employeeId: string,
    managerId: string | null,
    validate: (
      employee: HierarchyEmployee,
      manager: HierarchyEmployee | null,
      members: HierarchyEmployee[],
    ) => void,
  ): Promise<HierarchyEmployee> {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: { companyId: true },
    });

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT CASE
          WHEN pg_advisory_xact_lock(hashtext(${employee.companyId})) IS NULL
          THEN 1
          ELSE 0
        END AS locked
      `;

      const current = await transaction.employee.findUnique({
        where: { id: employeeId },
      });

      if (!current) {
        throw new NotFoundError('Employee not found');
      }

      const [manager, members] = await Promise.all([
        managerId
          ? transaction.employee.findUnique({ where: { id: managerId } })
          : Promise.resolve(null),
        transaction.employee.findMany({
          where: { companyId: current.companyId, active: true },
        }),
      ]);

      validate(
        toDomain(current),
        manager ? toDomain(manager) : null,
        members.map(toDomain),
      );

      const updated = await transaction.employee.update({
        where: { id: employeeId },
        data: { managerId },
      });

      return toDomain(updated);
    });
  }
}
