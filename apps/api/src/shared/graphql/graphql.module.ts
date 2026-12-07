import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'node:path';
import { DomainErrorFilter } from './filters/domain-error.filter.js';
import { formatGraphQLError } from './filters/graphql-error.formatter.js';

function resolveSchemaFile(): string | true {
  const env = process.env.NODE_ENV;
  return env === 'test' || env === 'production'
    ? true
    : join(process.cwd(), 'src/schema.gql');
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: resolveSchemaFile(),
      sortSchema: true,
      includeStacktraceInErrorResponses: false,
      formatError: formatGraphQLError,
    }),
  ],
  providers: [{ provide: APP_FILTER, useClass: DomainErrorFilter }],
})
export class ApiGraphQLModule {}
