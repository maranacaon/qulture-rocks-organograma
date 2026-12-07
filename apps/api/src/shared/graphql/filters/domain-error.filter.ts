import { Catch, type ExceptionFilter } from '@nestjs/common';
import { DomainError } from '../../errors/domain.error.js';

@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter<DomainError> {
  catch(exception: DomainError): DomainError {
    return exception;
  }
}
