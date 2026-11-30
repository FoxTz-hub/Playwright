import { expect, test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ShoppingListPage } from '../../pages/ShoppingListPage';
import {
  createAndAuthenticateUser,
  createProductViaApi,
  safeDeleteProduct,
  safeDeleteUser,
} from '../../utils/apiHelpers';

test.describe('E2E - Vitrine, Busca e Lista de Compras', () => {
  let adminUserId: string | undefined;
  let adminToken: string | undefined;
  let buyerUserId: string | undefined;
  let buyerToken: string | undefined;
  let buyerEmail: string;
  let buyerName: string;
  const createdProductIds: string[] = [];

  test.beforeEach(async ({ request }) => {
    const adminAuth = await createAndAuthenticateUser(request, 'true');
    adminUserId = adminAuth.userId;
    adminToken = adminAuth.token;

    const buyerAuth = await createAndAuthenticateUser(request, 'false');
    buyerUserId = buyerAuth.userId;
    buyerToken = buyerAuth.token;
    buyerEmail = buyerAuth.user.email;
    buyerName = buyerAuth.user.nome;
  });

  test.afterEach(async ({ request }) => {
    while (createdProductIds.length > 0) {
      await safeDeleteProduct(request, createdProductIds.pop(), adminToken);
    }
    await safeDeleteUser(request, buyerUserId);
    await safeDeleteUser(request, adminUserId);
  });

  test('RF-WEB-06: deve pesquisar produto específico na vitrine e filtrar os cards exibidos', async ({
    page,
    request,
  }) => {
    const first = await createProductViaApi(request, adminToken!);
    const second = await createProductViaApi(request, adminToken!);
    createdProductIds.push(first.productId, second.productId);

    const homePage = new HomePage(page);
    await homePage.injectSession(buyerToken!, buyerEmail, buyerName);
    await homePage.open();

    // Aguarda a vitrine carregar os produtos iniciais antes de acionar o filtro
    await expect(homePage.cardByProductName(first.product.nome)).toBeVisible();
    await expect(homePage.cardByProductName(second.product.nome)).toBeVisible();

    await homePage.searchProduct(first.product.nome);

    await expect(homePage.cardByProductName(first.product.nome)).toBeVisible();
    await expect(homePage.cardByProductName(second.product.nome)).toHaveCount(0);
  });

  test('RF-WEB-07: deve adicionar produto à lista, incrementar quantidade, conferir total e limpar lista', async ({
    page,
    request,
  }) => {
    const unitPrice = 120;
    const { product, productId } = await createProductViaApi(request, adminToken!, {
      preco: unitPrice,
      quantidade: 10,
    });
    createdProductIds.push(productId);

    const homePage = new HomePage(page);
    const shoppingListPage = new ShoppingListPage(page);

    await homePage.injectSession(buyerToken!, buyerEmail, buyerName);
    await homePage.open();
    await homePage.searchProduct(product.nome);
    await expect(homePage.cardByProductName(product.nome)).toBeVisible();

    await homePage.addProductToList(product.nome);
    await page.waitForURL('**/minhaListaDeProdutos');

    await expect(shoppingListPage.productRow(product.nome)).toBeVisible();
    await expect(page.getByText(`Preço R$${unitPrice}`)).toBeVisible();
    await expect(page.getByText('Total: 1')).toBeVisible();

    await shoppingListPage.incrementFirstProductQuantity();
    await expect(page.getByText(`Preço R$${unitPrice * 2}`)).toBeVisible();
    await expect(page.getByText('Total: 2')).toBeVisible();

    await shoppingListPage.clearList();
    await expect(shoppingListPage.emptyListMessage).toBeVisible();
  });
});
