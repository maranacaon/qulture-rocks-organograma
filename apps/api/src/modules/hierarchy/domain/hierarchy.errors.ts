import { UnprocessableEntityError } from '../../../shared/errors/domain.error.js';

export class SelfManagementError extends UnprocessableEntityError {
  constructor() {
    super('An employee cannot be their own manager');
  }
}

export class ManagerInDifferentCompanyError extends UnprocessableEntityError {
  constructor() {
    super('Employee and manager must belong to the same company');
  }
}

export class InactiveEmployeeError extends UnprocessableEntityError {
  constructor(role: 'employee' | 'manager') {
    super(`A deactivated ${role} cannot take part in the hierarchy`);
  }
}

export class HierarchyCycleError extends UnprocessableEntityError {
  constructor() {
    super(
      'A manager cannot report, directly or indirectly, to their own report',
    );
  }
}
