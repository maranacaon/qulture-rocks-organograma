import { Field, ObjectType } from '@nestjs/graphql';
import { EmployeeType } from '../../../employees/presentation/dto/employee.type.js';

@ObjectType('OrgChartNode')
export class OrgChartNodeType {
  @Field(() => EmployeeType)
  employee!: EmployeeType;

  @Field(() => [OrgChartNodeType])
  reports!: OrgChartNodeType[];
}
