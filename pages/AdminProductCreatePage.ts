import { Locator, Page } from '@playwright/test';
import { ProductPayload } from '../types/serverest.types';
import { BasePage } from './BasePage';

export class AdminProductCreatePage extends BasePage {
  readonly nameInput: Locator;
  readonly priceInput: Locator;
  readonly descriptionInput: Locator;
  readonly quantityInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByTestId('nome');
    this.priceInput = page.getByTestId('preco');
    this.descriptionInput = page.getByTestId('descricao');
    this.quantityInput = page.getByTestId('quantity');
    this.submitButton = page
      .getByTestId('cadastarProdutos')
      .or(page.getByTestId('cadastrarProdutos'));
  }

  async open(): Promise<void> {
    await this.goto('/admin/cadastrarprodutos');
  }

  async createProduct(product: ProductPayload): Promise<void> {
    await this.nameInput.fill(product.nome);
    await this.priceInput.fill(String(product.preco));
    await this.descriptionInput.fill(product.descricao);
    await this.quantityInput.fill(String(product.quantidade));
    await this.submitButton.click();
  }
}
