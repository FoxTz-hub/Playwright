import { APIRequestContext, APIResponse } from '@playwright/test';
import { CartPayload } from '../types/serverest.types';
import { BaseApiClient } from './BaseApiClient';

export class CartsService extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl?: string) {
    super(request, baseUrl);
  }

  async create(payload: CartPayload, token?: string): Promise<APIResponse> {
    return this.post('/carrinhos', payload, token);
  }

  async getById(id: string): Promise<APIResponse> {
    return this.get(`/carrinhos/${id}`);
  }

  async cancelPurchase(token?: string): Promise<APIResponse> {
    return this.delete('/carrinhos/cancelar-compra', token);
  }

  async finishPurchase(token?: string): Promise<APIResponse> {
    return this.delete('/carrinhos/concluir-compra', token);
  }
}
