import { Field, ID, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

export const EMPLOYEE_NAME_MAX_LENGTH = 120;
export const EMPLOYEE_EMAIL_MAX_LENGTH = 254;
export const EMPLOYEE_PICTURE_MAX_LENGTH = 2048;

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

const blankToNull = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();

  return trimmed === '' ? null : trimmed;
};

@InputType()
export class CreateEmployeeInput {
  @Field(() => ID)
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @Field(() => String)
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(EMPLOYEE_NAME_MAX_LENGTH)
  name!: string;

  @Field(() => String)
  @Transform(normalizeEmail)
  @IsEmail()
  @MaxLength(EMPLOYEE_EMAIL_MAX_LENGTH)
  email!: string;

  @Field(() => String, { nullable: true })
  @Transform(blankToNull)
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(EMPLOYEE_PICTURE_MAX_LENGTH)
  picture?: string | null;
}
