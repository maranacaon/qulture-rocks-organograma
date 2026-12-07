import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

interface SeedEmployee {
  name: string;
  email: string;
  reports?: SeedEmployee[];
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const acmeOrgChart: SeedEmployee = {
  name: 'Helena Duarte',
  email: 'helena.duarte@acme.test',
  reports: [
    {
      name: 'Rafael Costa',
      email: 'rafael.costa@acme.test',
      reports: [
        {
          name: 'Camila Rocha',
          email: 'camila.rocha@acme.test',
          reports: [
            { name: 'Bruno Martins', email: 'bruno.martins@acme.test' },
            { name: 'Larissa Alves', email: 'larissa.alves@acme.test' },
            { name: 'Pedro Nunes', email: 'pedro.nunes@acme.test' },
          ],
        },
        {
          name: 'Gustavo Lima',
          email: 'gustavo.lima@acme.test',
          reports: [
            { name: 'Juliana Pires', email: 'juliana.pires@acme.test' },
          ],
        },
      ],
    },
    {
      name: 'Marina Teixeira',
      email: 'marina.teixeira@acme.test',
      reports: [
        { name: 'Felipe Barros', email: 'felipe.barros@acme.test' },
        { name: 'Aline Souza', email: 'aline.souza@acme.test' },
      ],
    },
    {
      name: 'Carlos Ribeiro',
      email: 'carlos.ribeiro@acme.test',
      reports: [{ name: 'Renata Gomes', email: 'renata.gomes@acme.test' }],
    },
  ],
};

const globexOrgChart: SeedEmployee = {
  name: 'Sofia Andrade',
  email: 'sofia.andrade@globex.test',
  reports: [
    { name: 'Diego Farias', email: 'diego.farias@globex.test' },
    { name: 'Paula Medeiros', email: 'paula.medeiros@globex.test' },
  ],
};

function pictureFor(email: string): string {
  return `https://i.pravatar.cc/150?u=${encodeURIComponent(email)}`;
}

async function createOrgChart(
  companyId: string,
  node: SeedEmployee,
  managerId?: string,
): Promise<void> {
  const employee = await prisma.employee.create({
    data: {
      companyId,
      managerId,
      name: node.name,
      email: node.email,
      picture: pictureFor(node.email),
    },
  });

  for (const report of node.reports ?? []) {
    await createOrgChart(companyId, report, employee.id);
  }
}

async function main(): Promise<void> {
  if ((await prisma.company.count()) > 0) {
    console.log('Database already has companies, skipping seed.');
    return;
  }

  const acme = await prisma.company.create({ data: { name: 'Acme Corp' } });
  await createOrgChart(acme.id, acmeOrgChart);
  await prisma.employee.create({
    data: {
      companyId: acme.id,
      name: 'Thiago Mendes',
      email: 'thiago.mendes@acme.test',
      picture: pictureFor('thiago.mendes@acme.test'),
      active: false,
      deletedAt: new Date(),
    },
  });

  const globex = await prisma.company.create({ data: { name: 'Globex' } });
  await createOrgChart(globex.id, globexOrgChart);

  console.log('Seeded 2 companies with their org charts.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
