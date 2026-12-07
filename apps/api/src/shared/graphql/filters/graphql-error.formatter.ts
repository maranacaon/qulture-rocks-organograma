import type { GraphQLFormattedError } from 'graphql';
import {
  DomainError,
  DomainErrorCode,
  type ErrorDetail,
} from '../../errors/domain.error.js';

const INTERNAL_ERROR_MESSAGE = 'Internal server error';

const CLIENT_ERROR_CODES = new Set([
  'BAD_USER_INPUT',
  'BAD_REQUEST',
  'GRAPHQL_PARSE_FAILED',
  'GRAPHQL_VALIDATION_FAILED',
]);

function unwrapOriginalError(error: unknown): unknown {
  let current = error;
  while (
    typeof current === 'object' &&
    current !== null &&
    'originalError' in current &&
    current.originalError
  ) {
    current = current.originalError;
  }

  return current;
}

function withCode(
  formatted: GraphQLFormattedError,
  code: DomainErrorCode,
  message: string,
  details: ErrorDetail[] = [],
): GraphQLFormattedError {
  return {
    message,
    locations: formatted.locations,
    path: formatted.path,
    extensions: details.length > 0 ? { code, details } : { code },
  };
}

export function formatGraphQLError(
  formatted: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const original = unwrapOriginalError(error);

  if (original instanceof DomainError) {
    return withCode(
      formatted,
      original.code,
      original.message,
      original.details,
    );
  }

  const code = formatted.extensions?.code;
  if (typeof code === 'string' && CLIENT_ERROR_CODES.has(code)) {
    return withCode(
      formatted,
      DomainErrorCode.BAD_USER_INPUT,
      formatted.message,
    );
  }

  return withCode(
    formatted,
    DomainErrorCode.INTERNAL_SERVER_ERROR,
    INTERNAL_ERROR_MESSAGE,
  );
}
