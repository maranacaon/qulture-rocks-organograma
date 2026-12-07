import { NotFoundError } from '../../../shared/errors/domain.error.js';
import type { Company } from '../domain/company.entity.js';
import type { CompanyRepository } from '../domain/company.repository.js';
import { CreateCompanyUseCase } from './create-company.use-case.js';
import { GetCompanyUseCase } from './get-company.use-case.js';
import { ListCompaniesUseCase } from './list-companies.use-case.js';

const acme: Company = {
  id: 'company-1',
  name: 'Acme',
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

function createRepository(
  overrides: Partial<CompanyRepository> = {},
): CompanyRepository {
  return {
    create: vi.fn().mockResolvedValue(acme),
    findAll: vi.fn().mockResolvedValue([acme]),
    findById: vi.fn().mockResolvedValue(acme),
    ...overrides,
  };
}

describe('CreateCompanyUseCase', () => {
  it('persists the company with the given name', async () => {
    const repository = createRepository();

    const company = await new CreateCompanyUseCase(repository).execute({
      name: 'Acme',
    });

    expect(repository.create).toHaveBeenCalledWith({ name: 'Acme' });
    expect(company).toBe(acme);
  });
});

describe('ListCompaniesUseCase', () => {
  it('returns every company', async () => {
    const companies = await new ListCompaniesUseCase(
      createRepository(),
    ).execute();

    expect(companies).toEqual([acme]);
  });
});

describe('GetCompanyUseCase', () => {
  it('returns the company when it exists', async () => {
    const company = await new GetCompanyUseCase(createRepository()).execute(
      'company-1',
    );

    expect(company).toBe(acme);
  });

  it('throws NotFoundError when the company does not exist', async () => {
    const repository = createRepository({
      findById: vi.fn().mockResolvedValue(null),
    });

    await expect(
      new GetCompanyUseCase(repository).execute('missing'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
