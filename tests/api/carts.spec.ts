import { expect, test } from '@playwright/test';
import { CartsService } from '../../services/CartsService';
import { ProductsService } from '../../services/ProductsService';
import { UsersService } from '../../services/UsersService';
import { CreateEntityResponse, ProductResponse } from '../../types/serverest.types';
import {
  createAndAuthenticateUser,
  createProductViaApi,
  safeCancelCart,
  safeDeleteProduct,
  safeDeleteUser,
} from '../../utils/apiHelpers';

test.describe('API - Carrinhos e Integridade (/carrinhos)', () => {
  let adminUserId: string | undefined;
  let adminToken: string | undefined;
  let buyerUserId: string | undefined;
  let buyerToken: string | undefined;
  let productId: string | undefined;

  test.beforeEach(async ({ request }) => {
    const adminAuth = await createAndAuthenticateUser(request, 'true');
    adminUserId = adminAuth.userId;
    adminToken = adminAuth.token;

    const buyerAuth = await createAndAuthenticateUser(request, 'false');
    buyerUserId = buyerAuth.userId;
    buyerToken = buyerAuth.token;

    const created = await createProductViaApi(request, adminToken, { quantidade: 20 });
    productId = created.productId;
  });

  test.afterEach(async ({ request }) => {
    await safeCancelCart(request, buyerToken);
    await safeDeleteProduct(request, productId, adminToken);
    await safeDeleteUser(request, buyerUserId);
    await safeDeleteUser(request, adminUserId);
  });

  test('RF-API-12: deve criar carrinho e decrementar automaticamente o estoque do produto', async ({
    request,
  }) => {
    const cartsService = new CartsService(request);
    const productsService = new ProductsService(request);
    const quantityToBuy = 4;

    const createCartRes = await cartsService.create(
      { produtos: [{ idProduto: productId!, quantidade: quantityToBuy }] },
      buyerToken,
    );
    expect(createCartRes.status()).toBe(201);
    const cartBody = (await createCartRes.json()) as CreateEntityResponse;
    expect(cartBody._id).toBeTruthy();

    const productRes = await productsService.getById(productId!);
    expect(productRes.status()).toBe(200);
    const product = (await productRes.json()) as ProductResponse;
    expect(product.quantidade).toBe(16);
  });

  test('RF-API-13: deve cancelar compra ativa e estornar quantidade ao estoque original', async ({
    request,
  }) => {
    const cartsService = new CartsService(request);
    const productsService = new ProductsService(request);

    const createCartRes = await cartsService.create(
      { produtos: [{ idProduto: productId!, quantidade: 5 }] },
      buyerToken,
    );
    expect(createCartRes.status()).toBe(201);

    const cancelRes = await cartsService.cancelPurchase(buyerToken);
    expect(cancelRes.status()).toBe(200);

    const productRes = await productsService.getById(productId!);
    expect(productRes.status()).toBe(200);
    const product = (await productRes.json()) as ProductResponse;
    expect(product.quantidade).toBe(20);
  });

  test('RF-API-14: deve bloquear exclusão de usuário com carrinho ativo vinculado (400 Bad Request)', async ({
    request,
  }) => {
    const cartsService = new CartsService(request);
    const usersService = new UsersService(request);

    const createCartRes = await cartsService.create(
      { produtos: [{ idProduto: productId!, quantidade: 2 }] },
      buyerToken,
    );
    expect(createCartRes.status()).toBe(201);

    const deleteUserRes = await usersService.remove(buyerUserId!);
    expect(deleteUserRes.status()).toBe(400);
  });
});
