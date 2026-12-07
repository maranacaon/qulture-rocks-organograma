import { Inject, Injectable } from '@nestjs/common';
import type { Company } from '../domain/company.entity.js';
import {
  COMPANY_REPOSITORY,
  type CompanyRepository,
} from '../domain/company.repository.js';

@Injectable()
export class ListCompaniesUseCase {
  constructor(
    @Inject(COMPANY_REPOSITORY)
    private readonly companies: CompanyRepository,
  ) {}

  execute(): Promise<Company[]> {
    return this.companies.findAll();
  }
}
