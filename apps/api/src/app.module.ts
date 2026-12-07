import { Module } from '@nestjs/common';
import { PrismaModule } from './shared/database/prisma.module.js';
import { ApiGraphQLModule } from './shared/graphql/graphql.module.js';
import { HealthModule } from './shared/health/health.module.js';

@Module({
  imports: [PrismaModule, ApiGraphQLModule, HealthModule],
})
export class AppModule {}
