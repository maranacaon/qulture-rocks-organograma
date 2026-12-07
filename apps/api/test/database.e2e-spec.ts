import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { PrismaModule } from '../src/shared/database/prisma.module.js';
import { PrismaService } from '../src/shared/database/prisma.service.js';

describe('Database schema (e2e)', () => {
  let prisma: PrismaService;
  const companyIds: string[] = [];

  async function createCompany(): Promise<string> {
    const company = await prisma.company.create({
      data: { name: `Test company ${randomUUID()}` },
    });
    companyIds.push(company.id);
    return company.id;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [PrismaModule],
    }).compile();
    await moduleRef.init();
    prisma = moduleRef.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.employee.deleteMany({
      where: { companyId: { in: companyIds } },
    });
    await prisma.company.deleteMany({ where: { id: { in: companyIds } } });
    await prisma.$disconnect();
  });

  it('rejects a duplicated email within the same company', async () => {
    const companyId = await createCompany();
    const data = { companyId, name: 'Ana', email: 'ana@test.dev' };
    await prisma.employee.create({ data });

    await expect(prisma.employee.create({ data })).rejects.toMatchObject({
      code: 'P2002',
    });
  });

  it('allows the same email in different companies', async () => {
    const [first, second] = [await createCompany(), await createCompany()];
    const email = 'shared@test.dev';

    await prisma.employee.create({
      data: { companyId: first, name: 'Ana', email },
    });

    await expect(
      prisma.employee.create({
        data: { companyId: second, name: 'Ana', email },
      }),
    ).resolves.toMatchObject({ companyId: second, email });
  });

  it('keeps the email of a deactivated employee reserved', async () => {
    const companyId = await createCompany();
    const email = 'former@test.dev';
    await prisma.employee.create({
      data: {
        companyId,
        name: 'Former',
        email,
        active: false,
        deletedAt: new Date(),
      },
    });

    await expect(
      prisma.employee.create({ data: { companyId, name: 'Newcomer', email } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });
});
