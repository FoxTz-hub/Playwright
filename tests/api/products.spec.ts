import { expect, test } from '@playwright/test';
import { ProductsService } from '../../services/ProductsService';
import {
  CreateEntityResponse,
  ProductResponse,
  ProductsListResponse,
} from '../../types/serverest.types';
import {
  createAndAuthenticateUser,
  safeDeleteProduct,
  safeDeleteUser,
} from '../../utils/apiHelpers';
import { buildProduct } from '../../utils/dataFactory';

test.describe('API - Produtos (/produtos)', () => {
  let adminUserId: string | undefined;
  let adminToken: string | undefined;
  let commonUserId: string | undefined;
  let commonToken: string | undefined;
  let createdProductId: string | undefined;

  test.afterEach(async ({ request }) => {
    await safeDeleteProduct(request, createdProductId, adminToken);
    await safeDeleteUser(request, adminUserId);
    await safeDeleteUser(request, commonUserId);
    createdProductId = undefined;
    adminUserId = undefined;
    adminToken = undefined;
    commonUserId = undefined;
    commonToken = undefined;
  });

  test('RF-API-09: deve retornar 401 ao tentar cadastrar produto sem token', async ({ request }) => {
    const productsService = new ProductsService(request);
    const response = await productsService.create(buildProduct());

    expect(response.status()).toBe(401);
  });

  test('RF-API-10: deve retornar 403 ao tentar cadastrar produto com usuário comum', async ({
    request,
  }) => {
    const commonAuth = await createAndAuthenticateUser(request, 'false');
    commonUserId = commonAuth.userId;
    commonToken = commonAuth.token;

    const productsService = new ProductsService(request);
    const response = await productsService.create(buildProduct(), commonToken);

    expect(response.status()).toBe(403);
  });

  test('RF-API-11: deve executar ciclo completo (cadastrar, listar, editar e excluir) com admin', async ({
    request,
  }) => {
    const adminAuth = await createAndAuthenticateUser(request, 'true');
    adminUserId = adminAuth.userId;
    adminToken = adminAuth.token;

    const productsService = new ProductsService(request);
    const product = buildProduct();

    // Cadastrar
    const createRes = await productsService.create(product, adminToken);
    expect(createRes.status()).toBe(201);
    const createdBody = (await createRes.json()) as CreateEntityResponse;
    createdProductId = createdBody._id;

    // Listar
    const listRes = await productsService.list({ _id: createdProductId });
    expect(listRes.status()).toBe(200);
    const listBody = (await listRes.json()) as ProductsListResponse;
    expect(listBody.produtos.some((p) => p._id === createdProductId)).toBe(true);

    // Editar
    const updatedProduct = buildProduct({ preco: product.preco + 25 });
    const updateRes = await productsService.update(createdProductId, updatedProduct, adminToken);
    expect(updateRes.status()).toBe(200);

    const getRes = await productsService.getById(createdProductId);
    expect(getRes.status()).toBe(200);
    const fetched = (await getRes.json()) as ProductResponse;
    expect(fetched.nome).toBe(updatedProduct.nome);
    expect(fetched.preco).toBe(updatedProduct.preco);

    // Excluir
    const deleteRes = await productsService.remove(createdProductId, adminToken);
    expect(deleteRes.status()).toBe(200);
    createdProductId = undefined;
  });
});
