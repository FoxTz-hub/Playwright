import { APIRequestContext, APIResponse } from '@playwright/test';
import { UserPayload } from '../types/serverest.types';
import { BaseApiClient } from './BaseApiClient';

export class UsersService extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl?: string) {
    super(request, baseUrl);
  }

  async create(payload: UserPayload): Promise<APIResponse> {
    return this.post('/usuarios', payload);
  }

  async getById(id: string): Promise<APIResponse> {
    return this.get(`/usuarios/${id}`);
  }

  async list(params?: Record<string, string>): Promise<APIResponse> {
    return this.get('/usuarios', { params });
  }

  async update(id: string, payload: UserPayload): Promise<APIResponse> {
    return this.put(`/usuarios/${id}`, payload);
  }

  async remove(id: string): Promise<APIResponse> {
    return this.delete(`/usuarios/${id}`);
  }
}
