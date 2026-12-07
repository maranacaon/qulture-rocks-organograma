import { Module } from '@nestjs/common';
import { ApiGraphQLModule } from './shared/graphql/graphql.module.js';
import { HealthModule } from './shared/health/health.module.js';

@Module({
  imports: [ApiGraphQLModule, HealthModule],
})
export class AppModule {}
