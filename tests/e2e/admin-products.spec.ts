import { expect, test } from '@playwright/test';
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

test.describe('E2E - Gestão Administrativa de Produtos', () => {
  let adminUserId: string | undefined;
  let adminToken: string | undefined;
  let adminEmail: string;
  let adminName: string;
  let createdProductName: string | undefined;
  let createdProductId: string | undefined;

  test.beforeEach(async ({ request }) => {
    const auth = await createAndAuthenticateUser(request, 'true');
    adminUserId = auth.userId;
    adminToken = auth.token;
    adminEmail = auth.user.email;
    adminName = auth.user.nome;
  });

  test.afterEach(async ({ request }) => {
    if (createdProductName && !createdProductId && adminToken) {
      const productsService = new ProductsService(request);
      const listRes = await productsService.list({ nome: createdProductName });
      if (listRes.ok()) {
        const listBody = (await listRes.json()) as ProductsListResponse;
        createdProductId = listBody.produtos?.[0]?._id;
      }
    }

    await safeDeleteProduct(request, createdProductId, adminToken);
    await safeDeleteUser(request, adminUserId);
    createdProductName = undefined;
    createdProductId = undefined;
    adminUserId = undefined;
    adminToken = undefined;
  });

  test('RF-WEB-04: deve cadastrar produto pelo painel administrativo e exibi-lo na listagem', async ({
    page,
  }) => {
    const createPage = new AdminProductCreatePage(page);
    const listPage = new AdminProductListPage(page);
    const product = buildProduct();
    createdProductName = product.nome;

    await createPage.injectSession(adminToken!, adminEmail, adminName);
    await createPage.open();
    await createPage.createProduct(product);

    await page.waitForURL('**/admin/listarprodutos');
    await expect(listPage.rowByProductName(product.nome)).toBeVisible();
  });

  test('RF-WEB-05: deve excluir produto na tabela administrativa e removê-lo da interface', async ({
    page,
    request,
  }) => {
    const { product, productId } = await createProductViaApi(request, adminToken!);
    createdProductId = productId;

    const listPage = new AdminProductListPage(page);
    await listPage.injectSession(adminToken!, adminEmail, adminName);
    await listPage.open();

    const targetRow = listPage.rowByProductName(product.nome);
    await expect(targetRow).toBeVisible();

    await listPage.deleteProductByName(product.nome);
    await expect(targetRow).toHaveCount(0);
    createdProductId = undefined;
  });
});
