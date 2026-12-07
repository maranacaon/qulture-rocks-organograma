import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../shared/errors/domain.error.js';
import type { Company } from '../domain/company.entity.js';
import {
  COMPANY_REPOSITORY,
  type CompanyRepository,
} from '../domain/company.repository.js';

@Injectable()
export class GetCompanyUseCase {
  constructor(
    @Inject(COMPANY_REPOSITORY)
    private readonly companies: CompanyRepository,
  ) {}

  async execute(id: string): Promise<Company> {
    const company = await this.companies.findById(id);
    if (!company) {
      throw new NotFoundError('Company not found');
    }
    return company;
  }
}
