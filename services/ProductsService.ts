import { APIRequestContext, APIResponse } from '@playwright/test';
import { ProductPayload } from '../types/serverest.types';
import { BaseApiClient } from './BaseApiClient';

export class ProductsService extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl?: string) {
    super(request, baseUrl);
  }

  async create(payload: ProductPayload, token?: string): Promise<APIResponse> {
    return this.post('/produtos', payload, token);
  }

  async list(params?: Record<string, string | number>): Promise<APIResponse> {
    return this.get('/produtos', { params });
  }

  async getById(id: string): Promise<APIResponse> {
    return this.get(`/produtos/${id}`);
  }

  async update(id: string, payload: ProductPayload, token?: string): Promise<APIResponse> {
    return this.put(`/produtos/${id}`, payload, token);
  }

  async remove(id: string, token?: string): Promise<APIResponse> {
    return this.delete(`/produtos/${id}`, token);
  }
}
