import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { configureApp } from '../src/app.config.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/shared/database/prisma.service.js';

const CREATE_EMPLOYEE = `
  mutation ($input: CreateEmployeeInput!) {
    createEmployee(input: $input) {
      id companyId name email picture managerId active
    }
  }`;

describe('Employees (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const companyIds: string[] = [];

  function gql(query: string, variables?: Record<string, unknown>) {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({ query, variables });
  }

  async function createCompany(): Promise<string> {
    const company = await prisma.company.create({
      data: { name: `Test company ${randomUUID()}` },
    });

    companyIds.push(company.id);

    return company.id;
  }

  function createEmployee(input: Record<string, unknown>) {
    return gql(CREATE_EMPLOYEE, { input });
  }

  function seedEmployee(
    companyId: string,
    name: string,
    managerId: string | null = null,
  ) {
    return prisma.employee.create({
      data: {
        companyId,
        name,
        managerId,
        email: `${name.toLowerCase()}-${randomUUID()}@test.dev`,
      },
    });
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication<INestApplication<App>>();

    configureApp(app);

    await app.init();

    prisma = moduleRef.get(PrismaService);
  });

  afterAll(async () => {
    const where = { companyId: { in: companyIds } };

    await prisma.employee.updateMany({ where, data: { managerId: null } });
    await prisma.employee.deleteMany({ where });
    await prisma.company.deleteMany({ where: { id: { in: companyIds } } });
    await app.close();
  });

  describe('createEmployee', () => {
    it('creates an employee normalizing name and email', async () => {
      const companyId = await createCompany();

      const response = await createEmployee({
        companyId,
        name: '  Ana Souza ',
        email: '  Ana.Souza@Acme.TEST ',
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.createEmployee).toMatchObject({
        companyId,
        name: 'Ana Souza',
        email: 'ana.souza@acme.test',
        picture: null,
        managerId: null,
        active: true,
      });
    });

    it('stores the picture url', async () => {
      const companyId = await createCompany();

      const response = await createEmployee({
        companyId,
        name: 'Ana',
        email: 'ana@acme.test',
        picture: 'https://example.com/ana.png',
      });

      expect(response.body.data.createEmployee.picture).toBe(
        'https://example.com/ana.png',
      );
    });

    it('rejects a duplicated email in the same company regardless of case', async () => {
      const companyId = await createCompany();
      await createEmployee({ companyId, name: 'Ana', email: 'ana@acme.test' });

      const response = await createEmployee({
        companyId,
        name: 'Another Ana',
        email: 'ANA@acme.test',
      });

      expect(response.body.errors[0].message).toBe(
        'Email already used in this company',
      );

      expect(response.body.errors[0].extensions).toEqual({ code: 'CONFLICT' });
    });

    it('accepts the same email in different companies', async () => {
      const [first, second] = [await createCompany(), await createCompany()];
      await createEmployee({
        companyId: first,
        name: 'Ana',
        email: 'ana@acme.test',
      });

      const response = await createEmployee({
        companyId: second,
        name: 'Ana',
        email: 'ana@acme.test',
      });

      expect(response.body.errors).toBeUndefined();
    });

    it('returns NOT_FOUND for an unknown company', async () => {
      const response = await createEmployee({
        companyId: 'does-not-exist',
        name: 'Ana',
        email: 'ana@acme.test',
      });

      expect(response.body.errors[0].extensions).toEqual({
        code: 'NOT_FOUND',
      });
    });

    it.each([
      ['name', { name: '   ' }],
      ['email', { email: 'not-an-email' }],
      ['picture', { picture: 'ftp://example.com/ana.png' }],
    ])('rejects an invalid %s with BAD_USER_INPUT', async (field, override) => {
      const companyId = await createCompany();

      const response = await createEmployee({
        companyId,
        name: 'Ana',
        email: 'ana@acme.test',
        ...override,
      });

      const { extensions } = response.body.errors[0];
      expect(extensions.code).toBe('BAD_USER_INPUT');
      expect(extensions.details[0].field).toBe(field);
    });
  });

  describe('employees', () => {
    it('lists only the active employees of the company', async () => {
      const companyId = await createCompany();
      const otherCompanyId = await createCompany();
      const bruno = await seedEmployee(companyId, 'Bruno');
      const ana = await seedEmployee(companyId, 'Ana');
      const former = await seedEmployee(companyId, 'Former');

      await prisma.employee.update({
        where: { id: former.id },
        data: { active: false, deletedAt: new Date() },
      });

      await seedEmployee(otherCompanyId, 'Outsider');

      const response = await gql(
        'query ($companyId: ID!) { employees(companyId: $companyId) { id name } }',
        { companyId },
      );

      expect(response.body.data.employees).toEqual([
        { id: ana.id, name: 'Ana' },
        { id: bruno.id, name: 'Bruno' },
      ]);
    });

    it('returns NOT_FOUND for an unknown company', async () => {
      const response = await gql(
        'query ($companyId: ID!) { employees(companyId: $companyId) { id } }',
        { companyId: 'does-not-exist' },
      );

      expect(response.body.errors[0].extensions).toEqual({
        code: 'NOT_FOUND',
      });
    });
  });

  describe('deactivateEmployee', () => {
    const DEACTIVATE = `
      mutation ($id: ID!) { deactivateEmployee(id: $id) { id active } }`;

    it('deactivates the employee and releases only their direct reports', async () => {
      const companyId = await createCompany();
      const manager = await seedEmployee(companyId, 'Manager');
      const directA = await seedEmployee(companyId, 'DirectA', manager.id);
      const directB = await seedEmployee(companyId, 'DirectB', manager.id);
      const indirect = await seedEmployee(companyId, 'Indirect', directA.id);

      const response = await gql(DEACTIVATE, { id: manager.id });

      expect(response.body.data.deactivateEmployee).toEqual({
        id: manager.id,
        active: false,
      });

      const stored = await prisma.employee.findMany({
        where: {
          id: { in: [manager.id, directA.id, directB.id, indirect.id] },
        },
      });

      const byId = Object.fromEntries(stored.map((e) => [e.id, e]));

      expect(byId[manager.id].deletedAt).toBeInstanceOf(Date);
      expect(byId[directA.id].managerId).toBeNull();
      expect(byId[directB.id].managerId).toBeNull();
      expect(byId[indirect.id].managerId).toBe(directA.id);
    });

    it('removes the employee from the company listing', async () => {
      const companyId = await createCompany();
      const employee = await seedEmployee(companyId, 'Leaving');

      await gql(DEACTIVATE, { id: employee.id });

      const response = await gql(
        'query ($companyId: ID!) { employees(companyId: $companyId) { id } }',
        { companyId },
      );

      expect(response.body.data.employees).toEqual([]);
    });

    it('is idempotent for an already deactivated employee', async () => {
      const companyId = await createCompany();
      const employee = await seedEmployee(companyId, 'Leaving');

      await gql(DEACTIVATE, { id: employee.id });

      const response = await gql(DEACTIVATE, { id: employee.id });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.deactivateEmployee.active).toBe(false);
    });

    it('keeps the email of a deactivated employee reserved', async () => {
      const companyId = await createCompany();
      const created = await createEmployee({
        companyId,
        name: 'Ana',
        email: 'ana@acme.test',
      });

      await gql(DEACTIVATE, { id: created.body.data.createEmployee.id });

      const response = await createEmployee({
        companyId,
        name: 'New Ana',
        email: 'ana@acme.test',
      });

      expect(response.body.errors[0].extensions).toEqual({ code: 'CONFLICT' });
    });

    it('returns NOT_FOUND for an unknown employee', async () => {
      const response = await gql(DEACTIVATE, { id: 'does-not-exist' });

      expect(response.body.errors[0].message).toBe('Employee not found');
      expect(response.body.errors[0].extensions).toEqual({
        code: 'NOT_FOUND',
      });
    });
  });
});
