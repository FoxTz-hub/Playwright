import { APIRequestContext, APIResponse } from '@playwright/test';

export abstract class BaseApiClient {
  protected readonly request: APIRequestContext;
  protected readonly baseUrl: string;

  constructor(request: APIRequestContext, baseUrl?: string) {
    this.request = request;
    this.baseUrl = (baseUrl || process.env.API_BASE_URL || 'https://serverest.dev').replace(/\/$/, '');
  }

  protected buildUrl(endpoint: string): string {
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${this.baseUrl}${normalizedEndpoint}`;
  }

  protected authHeaders(token?: string): Record<string, string> {
    return token ? { Authorization: token } : {};
  }

  protected get(
    endpoint: string,
    options?: { params?: Record<string, string | number | boolean>; token?: string },
  ): Promise<APIResponse> {
    return this.request.get(this.buildUrl(endpoint), {
      params: options?.params,
      headers: this.authHeaders(options?.token),
    });
  }

  protected post(endpoint: string, data?: unknown, token?: string): Promise<APIResponse> {
    return this.request.post(this.buildUrl(endpoint), {
      data,
      headers: this.authHeaders(token),
    });
  }

  protected put(endpoint: string, data?: unknown, token?: string): Promise<APIResponse> {
    return this.request.put(this.buildUrl(endpoint), {
      data,
      headers: this.authHeaders(token),
    });
  }

  protected delete(endpoint: string, token?: string): Promise<APIResponse> {
    return this.request.delete(this.buildUrl(endpoint), {
      headers: this.authHeaders(token),
    });
  }
}
