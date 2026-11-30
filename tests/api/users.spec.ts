import { expect, test } from '@playwright/test';
import { UsersService } from '../../services/UsersService';
import {
  CreateEntityResponse,
  MessageResponse,
  UserResponse,
} from '../../types/serverest.types';
import { safeDeleteUser } from '../../utils/apiHelpers';
import { buildUser } from '../../utils/dataFactory';

test.describe('API - Usuários (/usuarios)', () => {
  const createdUserIds: string[] = [];

  test.afterEach(async ({ request }) => {
    while (createdUserIds.length > 0) {
      await safeDeleteUser(request, createdUserIds.pop());
    }
  });

  test('RF-API-04: deve cadastrar usuário administrador e comum com status 201', async ({
    request,
  }) => {
    const usersService = new UsersService(request);

    for (const role of ['true', 'false'] as const) {
      const payload = buildUser(role);
      const response = await usersService.create(payload);

      expect(response.status()).toBe(201);
      const body = (await response.json()) as CreateEntityResponse;
      expect(body._id).toBeTruthy();
      expect(typeof body._id).toBe('string');
      createdUserIds.push(body._id);
    }
  });

  test('RF-API-05: deve rejeitar cadastro com e-mail já existente com status 400', async ({
    request,
  }) => {
    const usersService = new UsersService(request);
    const payload = buildUser('false');

    const firstRes = await usersService.create(payload);
    expect(firstRes.status()).toBe(201);
    const firstBody = (await firstRes.json()) as CreateEntityResponse;
    createdUserIds.push(firstBody._id);

    const duplicateRes = await usersService.create(payload);
    expect(duplicateRes.status()).toBe(400);
    const duplicateBody = (await duplicateRes.json()) as MessageResponse;
    expect(duplicateBody.message).toContain('Este email já está sendo usado');
  });

  test('RF-API-06: deve consultar usuário por ID validando status 200 e contrato JSON', async ({
    request,
  }) => {
    const usersService = new UsersService(request);
    const payload = buildUser('true');

    const createRes = await usersService.create(payload);
    expect(createRes.status()).toBe(201);
    const { _id } = (await createRes.json()) as CreateEntityResponse;
    createdUserIds.push(_id);

    const getRes = await usersService.getById(_id);
    expect(getRes.status()).toBe(200);
    const user = (await getRes.json()) as UserResponse;

    expect(typeof user._id).toBe('string');
    expect(typeof user.nome).toBe('string');
    expect(typeof user.email).toBe('string');
    expect(typeof user.password).toBe('string');
    expect(typeof user.administrador).toBe('string');
    expect(user._id).toBe(_id);
    expect(user.email).toBe(payload.email);
  });

  test('RF-API-07: deve atualizar dados cadastrais de usuário existente e confirmar persistência', async ({
    request,
  }) => {
    const usersService = new UsersService(request);
    const original = buildUser('false');

    const createRes = await usersService.create(original);
    expect(createRes.status()).toBe(201);
    const { _id } = (await createRes.json()) as CreateEntityResponse;
    createdUserIds.push(_id);

    const updated = buildUser('true');
    const updateRes = await usersService.update(_id, updated);
    expect(updateRes.status()).toBe(200);

    const getRes = await usersService.getById(_id);
    expect(getRes.status()).toBe(200);
    const persisted = (await getRes.json()) as UserResponse;
    expect(persisted.nome).toBe(updated.nome);
    expect(persisted.email).toBe(updated.email);
    expect(persisted.administrador).toBe('true');
  });

  test('RF-API-08: deve excluir usuário sem carrinho ativo com status 200', async ({ request }) => {
    const usersService = new UsersService(request);
    const payload = buildUser('false');

    const createRes = await usersService.create(payload);
    expect(createRes.status()).toBe(201);
    const { _id } = (await createRes.json()) as CreateEntityResponse;

    const deleteRes = await usersService.remove(_id);
    expect(deleteRes.status()).toBe(200);
    const deleteBody = (await deleteRes.json()) as MessageResponse;
    expect(deleteBody.message).toContain('Registro excluído com sucesso');
  });
});
