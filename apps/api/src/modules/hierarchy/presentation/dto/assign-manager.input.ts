import { Field, ID, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

@InputType()
export class AssignManagerInput {
  @Field(() => ID)
  @IsString()
  @IsNotEmpty()
  employeeId!: string;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  managerId?: string | null;
}
