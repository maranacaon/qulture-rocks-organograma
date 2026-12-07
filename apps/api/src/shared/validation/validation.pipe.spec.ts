import type { ValidationError } from 'class-validator';
import { flattenValidationErrors } from './validation.pipe.js';

describe('flattenValidationErrors', () => {
  it('returns one detail per violated constraint', () => {
    const errors = [
      {
        property: 'email',
        constraints: {
          isEmail: 'email must be an email',
          isNotEmpty: 'email should not be empty',
        },
      },
    ] as ValidationError[];

    expect(flattenValidationErrors(errors)).toEqual([
      { field: 'email', message: 'email must be an email' },
      { field: 'email', message: 'email should not be empty' },
    ]);
  });

  it('prefixes nested properties with their parent path', () => {
    const errors = [
      {
        property: 'address',
        children: [
          {
            property: 'city',
            constraints: { isString: 'city must be a string' },
          },
        ],
      },
    ] as ValidationError[];

    expect(flattenValidationErrors(errors)).toEqual([
      { field: 'address.city', message: 'city must be a string' },
    ]);
  });
});
