import { ConflictError } from '../../../shared/errors/domain.error.js';

export class EmployeeEmailTakenError extends ConflictError {
  constructor() {
    super('Email already used in this company');
  }
}
