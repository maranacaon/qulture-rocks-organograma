import type { INestApplication } from '@nestjs/common';
import { createValidationPipe } from './shared/validation/validation.pipe.js';

const DEFAULT_WEB_ORIGIN = 'http://localhost:3000';

export function configureApp(app: INestApplication): void {
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? DEFAULT_WEB_ORIGIN });
  app.useGlobalPipes(createValidationPipe());
}
