import { Inject, Injectable } from '@nestjs/common';
import type { Company } from '../domain/company.entity.js';
import {
  COMPANY_REPOSITORY,
  type CompanyRepository,
} from '../domain/company.repository.js';

export interface CreateCompanyCommand {
  name: string;
}

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    @Inject(COMPANY_REPOSITORY)
    private readonly companies: CompanyRepository,
  ) {}

  execute(command: CreateCompanyCommand): Promise<Company> {
    return this.companies.create({ name: command.name });
  }
}
