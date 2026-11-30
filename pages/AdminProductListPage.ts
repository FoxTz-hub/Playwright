import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminProductListPage extends BasePage {
  readonly tableRows: Locator;

  constructor(page: Page) {
    super(page);
    this.tableRows = page.locator('tbody tr');
  }

  async open(): Promise<void> {
    await this.goto('/admin/listarprodutos');
  }

  rowByProductName(productName: string): Locator {
    return this.tableRows.filter({ hasText: productName });
  }

  async deleteProductByName(productName: string): Promise<void> {
    const row = this.rowByProductName(productName).first();
    await row.getByRole('button', { name: /excluir/i }).click();
  }
}
