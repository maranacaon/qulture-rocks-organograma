export interface Employee {
  readonly id: string;
  readonly companyId: string;
  readonly name: string;
  readonly email: string;
  readonly picture: string | null;
  readonly managerId: string | null;
  readonly active: boolean;
  readonly createdAt: Date;
}
