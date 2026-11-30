import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ShoppingListPage extends BasePage {
  readonly increaseQuantityButton: Locator;
  readonly decreaseQuantityButton: Locator;
  readonly clearListButton: Locator;
  readonly emptyListMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.increaseQuantityButton = page.getByTestId('product-increase-quantity');
    this.decreaseQuantityButton = page.getByTestId('product-decrease-quantity');
    this.clearListButton = page.getByTestId('limparLista');
    this.emptyListMessage = page.getByTestId('shopping-cart-empty-message');
  }

  async open(): Promise<void> {
    await this.goto('/minhaListaDeProdutos');
  }

  productRow(productName: string): Locator {
    return this.page.locator('.card', { hasText: productName }).first();
  }

  async incrementFirstProductQuantity(): Promise<void> {
    await this.increaseQuantityButton.first().click();
  }

  async clearList(): Promise<void> {
    await this.clearListButton.click();
  }
}
