import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateEmployeeUseCase } from '../application/create-employee.use-case.js';
import { DeactivateEmployeeUseCase } from '../application/deactivate-employee.use-case.js';
import { ListEmployeesUseCase } from '../application/list-employees.use-case.js';
import { CreateEmployeeInput } from './dto/create-employee.input.js';
import { EmployeeType } from './dto/employee.type.js';

@Resolver(() => EmployeeType)
export class EmployeeResolver {
  constructor(
    private readonly createEmployeeUseCase: CreateEmployeeUseCase,
    private readonly listEmployeesUseCase: ListEmployeesUseCase,
    private readonly deactivateEmployeeUseCase: DeactivateEmployeeUseCase,
  ) {}

  @Query(() => [EmployeeType], {
    description: 'Lists the active employees of a company',
  })
  employees(
    @Args('companyId', { type: () => ID }) companyId: string,
  ): Promise<EmployeeType[]> {
    return this.listEmployeesUseCase.execute(companyId);
  }

  @Mutation(() => EmployeeType, {
    description: 'Registers an employee in a company',
  })

  createEmployee(
    @Args('input', { type: () => CreateEmployeeInput })
    input: CreateEmployeeInput,
  ): Promise<EmployeeType> {
    return this.createEmployeeUseCase.execute(input);
  }

  @Mutation(() => EmployeeType, {
    description:
      'Deactivates an employee and releases their direct reports from the manager',
  })
  deactivateEmployee(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<EmployeeType> {
    return this.deactivateEmployeeUseCase.execute(id);
  }
}
