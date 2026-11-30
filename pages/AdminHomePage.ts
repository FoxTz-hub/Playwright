import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminHomePage extends BasePage {
  readonly welcomeHeading: Locator;
  readonly createProductButton: Locator;
  readonly listProductsButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeHeading = page.locator('h1');
    this.createProductButton = page.getByTestId('cadastrarProdutos');
    this.listProductsButton = page.getByTestId('listarProdutos');
    this.logoutButton = page.getByTestId('logout');
  }

  async open(): Promise<void> {
    await this.goto('/admin/home');
  }
}
