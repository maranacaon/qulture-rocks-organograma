import { NotFoundError } from '../../../shared/errors/domain.error.js';
import type { GetCompanyUseCase } from '../../companies/application/get-company.use-case.js';
import type { Employee } from '../domain/employee.entity.js';
import { EmployeeEmailTakenError } from '../domain/employee.errors.js';
import type { EmployeeRepository } from '../domain/employee.repository.js';
import { CreateEmployeeUseCase } from './create-employee.use-case.js';
import { DeactivateEmployeeUseCase } from './deactivate-employee.use-case.js';
import { ListEmployeesUseCase } from './list-employees.use-case.js';

const mockedEmployee: Employee = {
  id: 'employee-1',
  companyId: 'company-1',
  name: 'Ana',
  email: 'ana@acme.test',
  picture: null,
  managerId: null,
  active: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

function createRepository(
  overrides: Partial<EmployeeRepository> = {},
): EmployeeRepository {
  return {
    create: vi.fn().mockResolvedValue(mockedEmployee),
    findById: vi.fn().mockResolvedValue(mockedEmployee),
    findActiveByCompany: vi.fn().mockResolvedValue([mockedEmployee]),
    existsByEmail: vi.fn().mockResolvedValue(false),
    deactivate: vi.fn().mockResolvedValue({ ...mockedEmployee, active: false }),
    ...overrides,
  };
}

function createGetCompany(exists = true): GetCompanyUseCase {
  const execute = exists
    ? vi.fn().mockResolvedValue({ id: 'company-1' })
    : vi.fn().mockRejectedValue(new NotFoundError('Company not found'));

  return { execute } as unknown as GetCompanyUseCase;
}

describe('CreateEmployeeUseCase', () => {
  const command = {
    companyId: 'company-1',
    name: 'Ana',
    email: 'ana@acme.test',
  };

  it('creates the employee without a picture by default', async () => {
    const repository = createRepository();

    await new CreateEmployeeUseCase(repository, createGetCompany()).execute(
      command,
    );

    expect(repository.create).toHaveBeenCalledWith({
      ...command,
      picture: null,
    });
  });

  it('rejects an unknown company', async () => {
    const repository = createRepository();

    await expect(
      new CreateEmployeeUseCase(repository, createGetCompany(false)).execute(
        command,
      ),
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects an email already used in the company', async () => {
    const repository = createRepository({
      existsByEmail: vi.fn().mockResolvedValue(true),
    });

    await expect(
      new CreateEmployeeUseCase(repository, createGetCompany()).execute(
        command,
      ),
    ).rejects.toBeInstanceOf(EmployeeEmailTakenError);

    expect(repository.create).not.toHaveBeenCalled();
  });
});

describe('ListEmployeesUseCase', () => {
  it('returns the active employees of an existing company', async () => {
    const employees = await new ListEmployeesUseCase(
      createRepository(),
      createGetCompany(),
    ).execute('company-1');

    expect(employees).toEqual([mockedEmployee]);
  });

  it('rejects an unknown company', async () => {
    await expect(
      new ListEmployeesUseCase(
        createRepository(),
        createGetCompany(false),
      ).execute('missing'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('DeactivateEmployeeUseCase', () => {
  it('deactivates an active employee', async () => {
    const repository = createRepository();

    const result = await new DeactivateEmployeeUseCase(repository).execute(
      'employee-1',
    );

    expect(repository.deactivate).toHaveBeenCalledWith(
      'employee-1',
      expect.any(Date),
    );

    expect(result.active).toBe(false);
  });

  it('does nothing when the employee is already deactivated', async () => {
    const inactive = { ...mockedEmployee, active: false };
    const repository = createRepository({
      findById: vi.fn().mockResolvedValue(inactive),
    });
    const result = await new DeactivateEmployeeUseCase(repository).execute(
      'employee-1',
    );

    expect(repository.deactivate).not.toHaveBeenCalled();
    expect(result).toBe(inactive);
  });

  it('throws NotFoundError for an unknown employee', async () => {
    const repository = createRepository({
      findById: vi.fn().mockResolvedValue(null),
    });

    await expect(
      new DeactivateEmployeeUseCase(repository).execute('missing'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
