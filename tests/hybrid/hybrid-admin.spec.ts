import { expect, test } from '@playwright/test';
import { AdminHomePage } from '../../pages/AdminHomePage';
import { AdminProductCreatePage } from '../../pages/AdminProductCreatePage';
import { AdminProductListPage } from '../../pages/AdminProductListPage';
import { ProductsService } from '../../services/ProductsService';
import { ProductsListResponse } from '../../types/serverest.types';
import {
  createAndAuthenticateUser,
  createProductViaApi,
  safeDeleteProduct,
  safeDeleteUser,
} from '../../utils/apiHelpers';
import { buildProduct } from '../../utils/dataFactory';

test.describe('Híbrido - Integração API + UI', () => {
  let adminUserId: string | undefined;
  let adminToken: string | undefined;
  let adminEmail: string;
  let adminName: string;
  let seededProductId: string | undefined;
  let seededProductName: string;
  let uiCreatedProductId: string | undefined;

  test.beforeEach(async ({ request }) => {
    const auth = await createAndAuthenticateUser(request, 'true');
    adminUserId = auth.userId;
    adminToken = auth.token;
    adminEmail = auth.user.email;
    adminName = auth.user.nome;

    const seeded = await createProductViaApi(request, adminToken);
    seededProductId = seeded.productId;
    seededProductName = seeded.product.nome;
  });

  test.afterEach(async ({ request }) => {
    await safeDeleteProduct(request, uiCreatedProductId, adminToken);
    await safeDeleteProduct(request, seededProductId, adminToken);
    await safeDeleteUser(request, adminUserId);
    uiCreatedProductId = undefined;
    seededProductId = undefined;
    adminUserId = undefined;
    adminToken = undefined;
  });

  test('RF-HIB-01: deve injetar token no localStorage e acessar painel administrativo sem login via UI', async ({
    page,
  }) => {
    const adminHomePage = new AdminHomePage(page);
    const listPage = new AdminProductListPage(page);

    await adminHomePage.injectSession(adminToken!, adminEmail, adminName);
    await adminHomePage.open();

    await expect(page).toHaveURL(/\/admin\/home/);
    await expect(adminHomePage.welcomeHeading).toContainText(adminName);

    await adminHomePage.listProductsButton.click();
    await page.waitForURL('**/admin/listarprodutos');
    await expect(listPage.rowByProductName(seededProductName)).toBeVisible();
  });

  test('RF-HIB-02: deve cadastrar produto pela UI e auditar persistência via GET /produtos na API', async ({
    page,
    request,
  }) => {
    const createPage = new AdminProductCreatePage(page);
    const productsService = new ProductsService(request);
    const product = buildProduct();

    await createPage.injectSession(adminToken!, adminEmail, adminName);
    await createPage.open();
    await createPage.createProduct(product);

    await page.waitForURL('**/admin/listarprodutos');

    const apiRes = await productsService.list({ nome: product.nome });
    expect(apiRes.status()).toBe(200);
    const listBody = (await apiRes.json()) as ProductsListResponse;

    expect(listBody.quantidade).toBe(1);
    const persisted = listBody.produtos[0];
    uiCreatedProductId = persisted._id;

    expect(persisted.nome).toBe(product.nome);
    expect(persisted.preco).toBe(product.preco);
    expect(persisted.descricao).toBe(product.descricao);
    expect(persisted.quantidade).toBe(product.quantidade);
  });
});
