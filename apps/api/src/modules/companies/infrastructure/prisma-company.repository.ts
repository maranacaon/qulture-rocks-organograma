import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service.js';
import type { Company as PrismaCompany } from '../../../generated/prisma/client.js';
import type { Company } from '../domain/company.entity.js';
import type {
  CompanyRepository,
  CreateCompanyData,
} from '../domain/company.repository.js';

function toDomain(record: PrismaCompany): Company {
  return {
    id: record.id,
    name: record.name,
    createdAt: record.createdAt,
  };
}

@Injectable()
export class PrismaCompanyRepository implements CompanyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCompanyData): Promise<Company> {
    return toDomain(await this.prisma.company.create({ data }));
  }

  async findAll(): Promise<Company[]> {
    const records = await this.prisma.company.findMany({
      orderBy: [{ name: 'asc' }, { createdAt: 'asc' }],
    });
    return records.map(toDomain);
  }

  async findById(id: string): Promise<Company | null> {
    const record = await this.prisma.company.findUnique({ where: { id } });
    return record ? toDomain(record) : null;
  }
}
