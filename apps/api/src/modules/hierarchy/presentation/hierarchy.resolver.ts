import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { EmployeeType } from '../../employees/presentation/dto/employee.type.js';
import { AssignManagerUseCase } from '../application/assign-manager.use-case.js';
import { GetDirectReportsUseCase } from '../application/get-direct-reports.use-case.js';
import { GetOrgChartUseCase } from '../application/get-org-chart.use-case.js';
import { GetPeersUseCase } from '../application/get-peers.use-case.js';
import { GetSecondLevelReportsUseCase } from '../application/get-second-level-reports.use-case.js';
import { AssignManagerInput } from './dto/assign-manager.input.js';
import { OrgChartNodeType } from './dto/org-chart-node.type.js';

@Resolver()
export class HierarchyResolver {
  constructor(
    private readonly assignManagerUseCase: AssignManagerUseCase,
    private readonly getPeersUseCase: GetPeersUseCase,
    private readonly getDirectReportsUseCase: GetDirectReportsUseCase,
    private readonly getSecondLevelReportsUseCase: GetSecondLevelReportsUseCase,
    private readonly getOrgChartUseCase: GetOrgChartUseCase,
  ) {}

  @Mutation(() => EmployeeType, {
    description: 'Assigns a manager, or removes it when managerId is null',
  })

  assignManager(
    @Args('input', { type: () => AssignManagerInput })
    input: AssignManagerInput,
  ): Promise<EmployeeType> {
    return this.assignManagerUseCase.execute({
      employeeId: input.employeeId,
      managerId: input.managerId ?? null,
    });
  }

  @Query(() => [EmployeeType], {
    description: 'Lists employees managed by the employee manager',
  })

  peers(
    @Args('employeeId', { type: () => ID }) employeeId: string,
  ): Promise<EmployeeType[]> {
    return this.getPeersUseCase.execute(employeeId);
  }

  @Query(() => [EmployeeType], {
    description: 'Lists the direct reports of an employee',
  })

  directReports(
    @Args('employeeId', { type: () => ID }) employeeId: string,
  ): Promise<EmployeeType[]> {
    return this.getDirectReportsUseCase.execute(employeeId);
  }

  @Query(() => [EmployeeType], {
    description: 'Lists the second-level reports of an employee',
  })

  secondLevelReports(
    @Args('employeeId', { type: () => ID }) employeeId: string,
  ): Promise<EmployeeType[]> {
    return this.getSecondLevelReportsUseCase.execute(employeeId);
  }

  @Query(() => [OrgChartNodeType], {
    description: 'Returns the active organization tree of a company',
  })

  orgChart(
    @Args('companyId', { type: () => ID }) companyId: string,
  ): Promise<OrgChartNodeType[]> {
    return this.getOrgChartUseCase.execute(companyId);
  }
}
