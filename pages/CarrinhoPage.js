import { expect } from '@playwright/test';

export class CarrinhoPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.itens = page.getByTestId('inventory-item');
    this.nomesItens = page.getByTestId('inventory-item-name');
    this.botaoCheckout = page.getByTestId('checkout');
  }

  async validarItens(nomesEsperados) {
    await expect(this.nomesItens).toHaveText(nomesEsperados);
  }

  async irParaCheckout() {
    await this.botaoCheckout.click();
  }
}
