import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async injectSession(token: string, email: string, nome: string): Promise<void> {
    await this.page.goto('/login');
    await this.page.evaluate(
      ({ userToken, userEmail, userNome }) => {
        localStorage.setItem('serverest/userToken', userToken);
        localStorage.setItem('serverest/userEmail', userEmail);
        localStorage.setItem('serverest/userNome', userNome);
      },
      { userToken: token, userEmail: email, userNome: nome },
    );
  }

  get alertBanner(): Locator {
    return this.page.locator('.alert');
  }
}
