import { GraphQLError } from 'graphql';
import {
  BadUserInputError,
  ConflictError,
  NotFoundError,
  UnprocessableEntityError,
} from '../../errors/domain.error.js';
import { formatGraphQLError } from './graphql-error.formatter.js';

function format(error: GraphQLError) {
  return formatGraphQLError(error.toJSON(), error);
}

describe('formatGraphQLError', () => {
  it.each([
    [new NotFoundError('Company not found'), 'NOT_FOUND'],
    [new ConflictError('Email already used'), 'CONFLICT'],
    [new UnprocessableEntityError('Cycle detected'), 'UNPROCESSABLE_ENTITY'],
  ])('maps %o to extensions.code %s', (domainError, code) => {
    const result = format(
      new GraphQLError(domainError.message, { originalError: domainError }),
    );

    expect(result.message).toBe(domainError.message);
    expect(result.extensions).toEqual({ code });
  });

  it('exposes validation details for BAD_USER_INPUT', () => {
    const details = [{ field: 'email', message: 'email must be an email' }];
    const domainError = new BadUserInputError('Validation failed', details);

    const result = format(
      new GraphQLError(domainError.message, { originalError: domainError }),
    );

    expect(result.extensions).toEqual({ code: 'BAD_USER_INPUT', details });
  });

  it.each(['GRAPHQL_VALIDATION_FAILED', 'GRAPHQL_PARSE_FAILED', 'BAD_REQUEST'])(
    'treats the GraphQL code %s as BAD_USER_INPUT',
    (code) => {
      const result = format(
        new GraphQLError('Cannot query field "x"', { extensions: { code } }),
      );

      expect(result.message).toBe('Cannot query field "x"');
      expect(result.extensions).toEqual({ code: 'BAD_USER_INPUT' });
    },
  );

  it('hides the message of unexpected errors', () => {
    const unexpected = new Error('connection string postgres://secret');

    const result = format(
      new GraphQLError(unexpected.message, { originalError: unexpected }),
    );

    expect(result.message).toBe('Internal server error');
    expect(result.extensions).toEqual({ code: 'INTERNAL_SERVER_ERROR' });
  });
});
