import { APIRequestContext, expect } from '@playwright/test';
import { AuthService } from '../services/AuthService';
import { CartsService } from '../services/CartsService';
import { ProductsService } from '../services/ProductsService';
import { UsersService } from '../services/UsersService';
import {
  BooleanString,
  CreateEntityResponse,
  LoginResponse,
  ProductPayload,
  UserPayload,
} from '../types/serverest.types';
import { buildProduct, buildUser } from './dataFactory';

export interface AuthenticatedUser {
  user: UserPayload;
  userId: string;
  token: string;
}

export async function createAndAuthenticateUser(
  request: APIRequestContext,
  administrador: BooleanString = 'false',
): Promise<AuthenticatedUser> {
  const usersService = new UsersService(request);
  const authService = new AuthService(request);
  const user = buildUser(administrador);

  const createRes = await usersService.create(user);
  expect(createRes.status()).toBe(201);
  const createdBody = (await createRes.json()) as CreateEntityResponse;

  const loginRes = await authService.login({
    email: user.email,
    password: user.password,
  });
  expect(loginRes.status()).toBe(200);
  const loginBody = (await loginRes.json()) as LoginResponse;
  expect(loginBody.authorization).toBeTruthy();

  return {
    user,
    userId: createdBody._id,
    token: loginBody.authorization!,
  };
}

export async function createProductViaApi(
  request: APIRequestContext,
  token: string,
  overrides: Partial<ProductPayload> = {},
): Promise<{ product: ProductPayload; productId: string }> {
  const productsService = new ProductsService(request);
  const product = buildProduct(overrides);
  const res = await productsService.create(product, token);
  expect(res.status()).toBe(201);
  const body = (await res.json()) as CreateEntityResponse;
  return { product, productId: body._id };
}

export async function safeCancelCart(request: APIRequestContext, token?: string): Promise<void> {
  if (!token) return;
  const cartsService = new CartsService(request);
  await cartsService.cancelPurchase(token).catch(() => undefined);
}

export async function safeDeleteProduct(
  request: APIRequestContext,
  productId?: string,
  token?: string,
): Promise<void> {
  if (!productId || !token) return;
  const productsService = new ProductsService(request);
  await productsService.remove(productId, token).catch(() => undefined);
}

export async function safeDeleteUser(request: APIRequestContext, userId?: string): Promise<void> {
  if (!userId) return;
  const usersService = new UsersService(request);
  await usersService.remove(userId).catch(() => undefined);
}
