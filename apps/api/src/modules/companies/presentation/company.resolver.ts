import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateCompanyUseCase } from '../application/create-company.use-case.js';
import { GetCompanyUseCase } from '../application/get-company.use-case.js';
import { ListCompaniesUseCase } from '../application/list-companies.use-case.js';
import { CompanyType } from './dto/company.type.js';
import { CreateCompanyInput } from './dto/create-company.input.js';

@Resolver(() => CompanyType)
export class CompanyResolver {
  constructor(
    private readonly createCompanyUseCase: CreateCompanyUseCase,
    private readonly listCompaniesUseCase: ListCompaniesUseCase,
    private readonly getCompanyUseCase: GetCompanyUseCase,
  ) {}

  @Query(() => [CompanyType], { description: 'Lists all companies' })
  companies(): Promise<CompanyType[]> {
    return this.listCompaniesUseCase.execute();
  }

  @Query(() => CompanyType, { description: 'Finds a company by id' })
  company(@Args('id', { type: () => ID }) id: string): Promise<CompanyType> {
    return this.getCompanyUseCase.execute(id);
  }

  @Mutation(() => CompanyType, { description: 'Registers a new company' })
  createCompany(
    @Args('input', { type: () => CreateCompanyInput })
    input: CreateCompanyInput,
  ): Promise<CompanyType> {
    return this.createCompanyUseCase.execute({ name: input.name });
  }
}
