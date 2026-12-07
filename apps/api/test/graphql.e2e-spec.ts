import { INestApplication, Module, Type } from '@nestjs/common';
import { Args, Field, InputType, Query, Resolver } from '@nestjs/graphql';
import { Test } from '@nestjs/testing';
import { IsEmail } from 'class-validator';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { configureApp } from '../src/app.config.js';
import { AppModule } from '../src/app.module.js';
import {
  ConflictError,
  NotFoundError,
  UnprocessableEntityError,
} from '../src/shared/errors/domain.error.js';
import { ApiGraphQLModule } from '../src/shared/graphql/graphql.module.js';

@InputType()
class EchoInput {
  @Field(() => String)
  @IsEmail()
  email!: string;
}

@Resolver()
class ErrorsFixtureResolver {
  @Query(() => String)
  notFound(): string {
    throw new NotFoundError('Company not found');
  }

  @Query(() => String)
  conflict(): string {
    throw new ConflictError('Email already used in this company');
  }

  @Query(() => String)
  unprocessable(): string {
    throw new UnprocessableEntityError('Manager would create a cycle');
  }

  @Query(() => String)
  unexpected(): string {
    throw new Error('connection string postgres://secret');
  }

  @Query(() => String)
  echo(@Args('input', { type: () => EchoInput }) input: EchoInput): string {
    return input.email;
  }
}

@Module({
  imports: [ApiGraphQLModule],
  providers: [ErrorsFixtureResolver],
})
class ErrorsFixtureModule {}

async function createApp(
  module: Type<unknown>,
): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    imports: [module],
  }).compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  configureApp(app);
  await app.init();
  return app;
}

function query(app: INestApplication<App>, document: string) {
  return request(app.getHttpServer())
    .post('/graphql')
    .send({ query: document });
}

describe('GraphQL (e2e)', () => {
  describe('with the application module', () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
      app = await createApp(AppModule);
    });

    afterAll(async () => {
      await app.close();
    });

    it('resolves the health query', async () => {
      const response = await query(app, '{ health }').expect(200);

      expect(response.body).toEqual({ data: { health: 'ok' } });
    });

    it('reports unknown fields as BAD_USER_INPUT', async () => {
      const response = await query(app, '{ doesNotExist }');

      expect(response.body.errors[0].extensions).toEqual({
        code: 'BAD_USER_INPUT',
      });
    });
  });

  describe('error mapping', () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
      app = await createApp(ErrorsFixtureModule);
    });

    afterAll(async () => {
      await app.close();
    });

    it.each([
      ['notFound', 'NOT_FOUND', 'Company not found'],
      ['conflict', 'CONFLICT', 'Email already used in this company'],
      ['unprocessable', 'UNPROCESSABLE_ENTITY', 'Manager would create a cycle'],
    ])('maps the %s domain error to %s', async (field, code, message) => {
      const response = await query(app, `{ ${field} }`);

      expect(response.body.errors).toHaveLength(1);
      expect(response.body.errors[0].message).toBe(message);
      expect(response.body.errors[0].extensions).toEqual({ code });
    });

    it('hides unexpected errors behind INTERNAL_SERVER_ERROR', async () => {
      const response = await query(app, '{ unexpected }');

      expect(response.body.errors[0].message).toBe('Internal server error');
      expect(response.body.errors[0].extensions).toEqual({
        code: 'INTERNAL_SERVER_ERROR',
      });
    });

    it('returns validation details as BAD_USER_INPUT', async () => {
      const response = await query(app, '{ echo(input: { email: "nope" }) }');

      expect(response.body.errors[0].extensions).toEqual({
        code: 'BAD_USER_INPUT',
        details: [{ field: 'email', message: 'email must be an email' }],
      });
    });
  });
});
