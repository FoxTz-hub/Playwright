import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly adminCheckbox: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByTestId('nome');
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.adminCheckbox = page.getByTestId('checkbox');
    this.submitButton = page.getByTestId('cadastrar');
  }

  async open(): Promise<void> {
    await this.goto('/cadastrarusuarios');
  }

  async registerUser(data: {
    nome: string;
    email: string;
    password: string;
    isAdmin?: boolean;
  }): Promise<void> {
    await this.nameInput.fill(data.nome);
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);

    if (data.isAdmin) {
      await this.adminCheckbox.check();
    }

    await this.submitButton.click();
  }
}
