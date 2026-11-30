import { expect, test } from '@playwright/test';
import { AdminHomePage } from '../../pages/AdminHomePage';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { RegisterPage } from '../../pages/RegisterPage';
import { UsersService } from '../../services/UsersService';
import { safeDeleteUser } from '../../utils/apiHelpers';
import { buildUser } from '../../utils/dataFactory';

test.describe('E2E - Autenticação e Cadastro', () => {
  let registeredEmail: string | undefined;

  test.afterEach(async ({ request }) => {
    if (!registeredEmail) return;
    const usersService = new UsersService(request);
    const listRes = await usersService.list({ email: registeredEmail });
    if (listRes.ok()) {
      const data = (await listRes.json()) as { usuarios?: Array<{ _id: string }> };
      const userId = data.usuarios?.[0]?._id;
      await safeDeleteUser(request, userId);
    }
    registeredEmail = undefined;
  });

  test('RF-WEB-01: deve cadastrar usuário comum pela interface e redirecionar para /home', async ({
    page,
  }) => {
    const registerPage = new RegisterPage(page);
    const homePage = new HomePage(page);
    const user = buildUser('false');
    registeredEmail = user.email;

    await registerPage.open();
    await registerPage.registerUser({
      nome: user.nome,
      email: user.email,
      password: user.password,
      isAdmin: false,
    });

    await page.waitForURL('**/home');
    await expect(homePage.searchInput).toBeVisible();
  });

  test('RF-WEB-02: deve cadastrar usuário administrador e redirecionar para /admin/home', async ({
    page,
  }) => {
    const registerPage = new RegisterPage(page);
    const adminHomePage = new AdminHomePage(page);
    const user = buildUser('true');
    registeredEmail = user.email;

    await registerPage.open();
    await registerPage.registerUser({
      nome: user.nome,
      email: user.email,
      password: user.password,
      isAdmin: true,
    });

    await page.waitForURL('**/admin/home');
    await expect(adminHomePage.welcomeHeading).toContainText(user.nome);
    await expect(adminHomePage.createProductButton).toBeVisible();
  });

  test('RF-WEB-03: deve exibir alertas visuais ao tentar login com campos vazios ou credenciais inválidas', async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.submitEmpty();
    await expect(loginPage.alertBanner.first()).toBeVisible();

    await loginPage.login(`invalido.${Date.now()}@qa.com.br`, 'senha-errada');
    await expect(loginPage.alertBanner.first()).toBeVisible();
    await expect(loginPage.alertBanner.first()).toContainText(/email e\/ou senha inválidos/i);
  });
});
