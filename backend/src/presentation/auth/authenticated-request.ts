import type { Request } from 'express';
import type { AuthTokenPayload } from '../../application/services/auth.service.js';

export type AuthenticatedRequest = Request & {
  user: AuthTokenPayload;
};
