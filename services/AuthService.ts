import { APIRequestContext, APIResponse } from '@playwright/test';
import { LoginPayload } from '../types/serverest.types';
import { BaseApiClient } from './BaseApiClient';

export class AuthService extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl?: string) {
    super(request, baseUrl);
  }

  async login(payload: Partial<LoginPayload>): Promise<APIResponse> {
    return this.post('/login', payload);
  }
}
