import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly shoppingListNavLink: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('pesquisar');
    this.searchButton = page.getByTestId('botaoPesquisar');
    this.productCards = page.locator('.card');
    this.shoppingListNavLink = page.getByTestId('lista-de-compras');
  }

  async open(): Promise<void> {
    await this.goto('/home');
  }

  async searchProduct(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  cardByProductName(productName: string): Locator {
    return this.productCards.filter({ hasText: productName });
  }

  async addProductToList(productName: string): Promise<void> {
    const card = this.cardByProductName(productName).first();
    await card.getByTestId('adicionarNaLista').click();
  }
}
