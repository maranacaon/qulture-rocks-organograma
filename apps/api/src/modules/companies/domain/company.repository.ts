import type { Company } from './company.entity.js';

export interface CreateCompanyData {
  name: string;
}

export interface CompanyRepository {
  create(data: CreateCompanyData): Promise<Company>;
  findAll(): Promise<Company[]>;
  findById(id: string): Promise<Company | null>;
}

export const COMPANY_REPOSITORY = Symbol('COMPANY_REPOSITORY');
