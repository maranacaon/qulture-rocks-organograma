import { Module } from '@nestjs/common';
import { CreateCompanyUseCase } from './application/create-company.use-case.js';
import { GetCompanyUseCase } from './application/get-company.use-case.js';
import { ListCompaniesUseCase } from './application/list-companies.use-case.js';
import { COMPANY_REPOSITORY } from './domain/company.repository.js';
import { PrismaCompanyRepository } from './infrastructure/prisma-company.repository.js';
import { CompanyResolver } from './presentation/company.resolver.js';

@Module({
  providers: [
    CompanyResolver,
    CreateCompanyUseCase,
    ListCompaniesUseCase,
    GetCompanyUseCase,
    { provide: COMPANY_REPOSITORY, useClass: PrismaCompanyRepository },
  ],
  exports: [COMPANY_REPOSITORY],
})
export class CompaniesModule {}
