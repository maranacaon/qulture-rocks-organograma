import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { configureApp } from '../src/app.config.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/shared/database/prisma.service.js';

describe('Companies (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const createdIds: string[] = [];

  function gql(query: string, variables?: Record<string, unknown>) {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({ query, variables });
  }

  async function createCompany(name: string) {
    const response = await gql(
      `mutation ($input: CreateCompanyInput!) {
        createCompany(input: $input) { id name createdAt }
      }`,
      { input: { name } },
    );

    const company = response.body.data?.createCompany;

    if (company) createdIds.push(company.id);

    return response;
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
    await prisma.company.deleteMany({ where: { id: { in: createdIds } } });
    await app.close();
  });

  it('creates a company and trims its name', async () => {
    const response = await createCompany('  Initech  ');

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.createCompany).toMatchObject({ name: 'Initech' });
    expect(response.body.data.createCompany.id).toEqual(expect.any(String));
  });

  it('lists the created companies', async () => {
    const { body } = await createCompany('Listed Corp');
    const id = body.data.createCompany.id;

    const response = await gql('{ companies { id name } }');

    expect(response.body.data.companies).toEqual(
      expect.arrayContaining([{ id, name: 'Listed Corp' }]),
    );
  });

  it('finds a company by id', async () => {
    const { body } = await createCompany('Findable Inc');
    const id = body.data.createCompany.id;

    const response = await gql(
      'query ($id: ID!) { company(id: $id) { id name } }',
      {
        id,
      },
    );

    expect(response.body.data.company).toEqual({ id, name: 'Findable Inc' });
  });

  it('returns NOT_FOUND for an unknown company', async () => {
    const response = await gql('query ($id: ID!) { company(id: $id) { id } }', {
      id: 'does-not-exist',
    });

    expect(response.body.errors[0].message).toBe('Company not found');
    expect(response.body.errors[0].extensions).toEqual({ code: 'NOT_FOUND' });
  });

  it.each([
    ['blank', '   '],
    ['too long', 'a'.repeat(121)],
  ])('rejects a %s name with BAD_USER_INPUT', async (_case, name) => {
    const response = await createCompany(name);

    expect(response.body.errors[0].extensions.code).toBe('BAD_USER_INPUT');
    expect(response.body.errors[0].extensions.details[0].field).toBe('name');
  });
});
