import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { configureApp } from '../src/app.config.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/shared/database/prisma.service.js';

const ASSIGN_MANAGER = `
  mutation ($input: AssignManagerInput!) {
    assignManager(input: $input) { id managerId }
  }`;

describe('Hierarchy (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const companyIds: string[] = [];

  async function createCompany() {
    const company = await prisma.company.create({
      data: { name: `Test hierarchy ${randomUUID()}` },
    });

    companyIds.push(company.id);

    return company;
  }

  function createEmployee(
    companyId: string,
    name: string,
    managerId: string | null = null,
    active = true,
  ) {
    return prisma.employee.create({
      data: {
        companyId,
        name,
        managerId,
        active,
        email: `${name.toLowerCase()}-${randomUUID()}@test.dev`,
        deletedAt: active ? null : new Date(),
      },
    });
  }

  function gql(query: string, variables?: Record<string, unknown>) {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({ query, variables });
  }

  function assignManager(employeeId: string, managerId: string | null) {
    return gql(ASSIGN_MANAGER, { input: { employeeId, managerId } });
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
    const employees = { companyId: { in: companyIds } };

    await prisma.employee.updateMany({
      where: employees,
      data: { managerId: null },
    });

    await prisma.employee.deleteMany({ where: employees });

    await prisma.company.deleteMany({ where: { id: { in: companyIds } } });

    await app.close();
  });

  describe('assignManager', () => {
    it('assigns and removes a manager', async () => {
      const company = await createCompany();
      const employee = await createEmployee(company.id, 'Employee');
      const manager = await createEmployee(company.id, 'Manager');

      const assigned = await assignManager(employee.id, manager.id);
      expect(assigned.body.data.assignManager.managerId).toBe(manager.id);

      const removed = await assignManager(employee.id, null);
      expect(removed.body.data.assignManager.managerId).toBeNull();
    });

    it('rejects self-management', async () => {
      const company = await createCompany();
      const employee = await createEmployee(company.id, 'Employee');

      const response = await assignManager(employee.id, employee.id);

      expect(response.body.errors[0].extensions).toEqual({
        code: 'UNPROCESSABLE_ENTITY',
      });
    });

    it('rejects a manager from another company', async () => {
      const [first, second] = [await createCompany(), await createCompany()];
      const employee = await createEmployee(first.id, 'Employee');
      const manager = await createEmployee(second.id, 'Manager');

      const response = await assignManager(employee.id, manager.id);

      expect(response.body.errors[0].extensions).toEqual({
        code: 'UNPROCESSABLE_ENTITY',
      });
    });

    it('rejects an inactive manager', async () => {
      const company = await createCompany();
      const employee = await createEmployee(company.id, 'Employee');
      const manager = await createEmployee(company.id, 'Manager', null, false);

      const response = await assignManager(employee.id, manager.id);

      expect(response.body.errors[0].extensions).toEqual({
        code: 'UNPROCESSABLE_ENTITY',
      });
    });

    it('rejects direct and indirect cycles', async () => {
      const company = await createCompany();
      const leader = await createEmployee(company.id, 'Leader');
      const manager = await createEmployee(company.id, 'Manager', leader.id);
      const report = await createEmployee(company.id, 'Report', manager.id);

      const direct = await assignManager(leader.id, manager.id);
      const indirect = await assignManager(leader.id, report.id);

      expect(direct.body.errors[0].extensions).toEqual({
        code: 'UNPROCESSABLE_ENTITY',
      });

      expect(indirect.body.errors[0].extensions).toEqual({
        code: 'UNPROCESSABLE_ENTITY',
      });
    });

    it('serializes concurrent manager assignments so they cannot form a cycle', async () => {
      const company = await createCompany();
      const first = await createEmployee(company.id, 'First');
      const second = await createEmployee(company.id, 'Second');

      const responses = await Promise.all([
        assignManager(first.id, second.id),
        assignManager(second.id, first.id),
      ]);

      const errors = responses.flatMap(
        (response) => response.body.errors ?? [],
      );

      expect(errors).toHaveLength(1);
      expect(errors[0].extensions).toEqual({
        code: 'UNPROCESSABLE_ENTITY',
      });

      const stored = await prisma.employee.findMany({
        where: { id: { in: [first.id, second.id] } },
      });

      const byId = Object.fromEntries(
        stored.map((employee) => [employee.id, employee]),
      );

      expect(
        byId[first.id].managerId === second.id &&
          byId[second.id].managerId === first.id,
      ).toBe(false);
    });

    it('returns NOT_FOUND for an unknown employee or manager', async () => {
      const company = await createCompany();
      const employee = await createEmployee(company.id, 'Employee');

      const unknownEmployee = await assignManager('missing', null);
      const unknownManager = await assignManager(employee.id, 'missing');

      expect(unknownEmployee.body.errors[0].extensions).toEqual({
        code: 'NOT_FOUND',
      });

      expect(unknownManager.body.errors[0].extensions).toEqual({
        code: 'NOT_FOUND',
      });
    });
  });

  describe('hierarchy queries', () => {
    async function tree() {
      const company = await createCompany();
      const ceo = await createEmployee(company.id, 'CEO');
      const managerA = await createEmployee(company.id, 'Manager A', ceo.id);
      const managerB = await createEmployee(company.id, 'Manager B', ceo.id);
      const peerA = await createEmployee(company.id, 'Peer A', managerA.id);
      const peerB = await createEmployee(company.id, 'Peer B', managerA.id);
      const reportB = await createEmployee(company.id, 'Report B', managerB.id);
      const inactive = await createEmployee(
        company.id,
        'Inactive',
        managerA.id,
        false,
      );
      const otherCompany = await createCompany();

      await createEmployee(otherCompany.id, 'Outsider');

      return {
        company,
        ceo,
        managerA,
        managerB,
        peerA,
        peerB,
        reportB,
        inactive,
      };
    }

    it('lists peers without including the employee, inactive peers, or other companies', async () => {
      const { peerA, peerB } = await tree();

      const response = await gql(
        'query ($id: ID!) { peers(employeeId: $id) { id } }',
        { id: peerA.id },
      );

      expect(response.body.data.peers).toEqual([{ id: peerB.id }]);
    });

    it('returns no peers for a top-level employee', async () => {
      const { ceo } = await tree();

      const response = await gql(
        'query ($id: ID!) { peers(employeeId: $id) { id } }',
        { id: ceo.id },
      );

      expect(response.body.data.peers).toEqual([]);
    });

    it('lists direct reports', async () => {
      const { ceo, managerA, managerB } = await tree();

      const response = await gql(
        'query ($id: ID!) { directReports(employeeId: $id) { id } }',
        { id: ceo.id },
      );

      expect(response.body.data.directReports).toEqual([
        { id: managerA.id },
        { id: managerB.id },
      ]);
    });

    it('lists second-level reports, not direct reports', async () => {
      const { ceo, peerA, peerB, reportB } = await tree();

      const response = await gql(
        'query ($id: ID!) { secondLevelReports(employeeId: $id) { id } }',
        { id: ceo.id },
      );

      expect(response.body.data.secondLevelReports).toEqual([
        { id: peerA.id },
        { id: peerB.id },
        { id: reportB.id },
      ]);
    });

    it('returns the nested active organization tree', async () => {
      const { company, ceo, managerA, managerB, peerA, peerB, reportB } =
        await tree();

      const response = await gql(
        `query ($companyId: ID!) {
          orgChart(companyId: $companyId) {
            employee { id }
            reports {
              employee { id }
              reports { employee { id } reports { employee { id } } }
            }
          }
        }`,
        { companyId: company.id },
      );

      const root = response.body.data.orgChart[0];

      expect(root.employee.id).toBe(ceo.id);

      expect(
        root.reports.map(
          (node: { employee: { id: string } }) => node.employee.id,
        ),
      ).toEqual([managerA.id, managerB.id]);

      expect(
        root.reports[0].reports.map(
          (node: { employee: { id: string } }) => node.employee.id,
        ),
      ).toEqual([peerA.id, peerB.id]);

      expect(
        root.reports[1].reports.map(
          (node: { employee: { id: string } }) => node.employee.id,
        ),
      ).toEqual([reportB.id]);
    });

    it('returns NOT_FOUND for inactive and unknown employees', async () => {
      const { inactive } = await tree();

      const deactivated = await gql(
        'query ($id: ID!) { directReports(employeeId: $id) { id } }',
        { id: inactive.id },
      );

      const unknown = await gql(
        'query ($id: ID!) { peers(employeeId: $id) { id } }',
        { id: 'missing' },
      );

      expect(deactivated.body.errors[0].extensions).toEqual({
        code: 'NOT_FOUND',
      });
      expect(unknown.body.errors[0].extensions).toEqual({ code: 'NOT_FOUND' });
    });

    it('returns NOT_FOUND for an unknown company tree', async () => {
      const response = await gql(
        'query ($id: ID!) { orgChart(companyId: $id) { employee { id } } }',
        { id: 'missing' },
      );

      expect(response.body.errors[0].extensions).toEqual({ code: 'NOT_FOUND' });
    });
  });
});
