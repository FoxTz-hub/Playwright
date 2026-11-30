import { expect, test } from '@playwright/test';
import { AuthService } from '../../services/AuthService';
import { UsersService } from '../../services/UsersService';
import { CreateEntityResponse, LoginResponse, UserPayload } from '../../types/serverest.types';
import { safeDeleteUser } from '../../utils/apiHelpers';
import { buildUser } from '../../utils/dataFactory';

test.describe('API - Autenticação (/login)', () => {
  let createdUserId: string | undefined;
  let testUser: UserPayload;

  test.beforeEach(async ({ request }) => {
    const usersService = new UsersService(request);
    testUser = buildUser('false');
    const res = await usersService.create(testUser);
    expect(res.status()).toBe(201);
    const body = (await res.json()) as CreateEntityResponse;
    createdUserId = body._id;
  });

  test.afterEach(async ({ request }) => {
    await safeDeleteUser(request, createdUserId);
    createdUserId = undefined;
  });

  test('RF-API-01: deve autenticar com credenciais válidas e retornar token Bearer', async ({
    request,
  }) => {
    const authService = new AuthService(request);
    const response = await authService.login({
      email: testUser.email,
      password: testUser.password,
    });

    expect(response.status()).toBe(200);
    const body = (await response.json()) as LoginResponse;
    expect(body.message).toBe('Login realizado com sucesso');
    expect(body.authorization).toBeTruthy();
    expect(body.authorization).toMatch(/^Bearer\s.+/);
  });

  test('RF-API-02: deve retornar 401 para e-mail inexistente ou senha incorreta', async ({
    request,
  }) => {
    const authService = new AuthService(request);

    const wrongPasswordRes = await authService.login({
      email: testUser.email,
      password: 'senha-incorreta-123',
    });
    expect(wrongPasswordRes.status()).toBe(401);

    const unknownEmailRes = await authService.login({
      email: `inexistente.${Date.now()}@qa.com.br`,
      password: testUser.password,
    });
    expect(unknownEmailRes.status()).toBe(401);
  });

  test('RF-API-03: deve retornar 400 para payload vazio ou e-mail mal formatado', async ({
    request,
  }) => {
    const authService = new AuthService(request);

    const emptyPayloadRes = await authService.login({});
    expect(emptyPayloadRes.status()).toBe(400);

    const invalidEmailRes = await authService.login({
      email: 'email-invalido',
      password: testUser.password,
    });
    expect(invalidEmailRes.status()).toBe(400);
  });
});
