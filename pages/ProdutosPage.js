import { expect } from '@playwright/test';

export class ProdutosPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.titulo = page.getByTestId('title');
    this.ordenacao = page.getByTestId('product-sort-container');
    this.precos = page.getByTestId('inventory-item-price');
    this.contadorCarrinho = page.getByTestId('shopping-cart-badge');
    this.linkCarrinho = page.getByTestId('shopping-cart-link');
  }

  async validarQueEstaNaPagina() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.titulo).toHaveText('Products');
  }

  /** Adiciona um produto pelo nome exibido, ex.: "Sauce Labs Backpack" */
  async adicionarAoCarrinho(nomeProduto) {
    const item = this.page.getByTestId('inventory-item').filter({ hasText: nomeProduto });
    await item.getByRole('button', { name: 'Add to cart' }).click();
  }

  async removerDoCarrinho(nomeProduto) {
    const item = this.page.getByTestId('inventory-item').filter({ hasText: nomeProduto });
    await item.getByRole('button', { name: 'Remove' }).click();
  }

  async ordenarPor(opcao) {
    await this.ordenacao.selectOption(opcao);
  }

  /** Lê os preços exibidos na tela e devolve como números */
  async lerPrecos() {
    // allTextContents() não espera a lista carregar; a loja tem 6 produtos
    await expect(this.precos).toHaveCount(6);
    const textos = await this.precos.allTextContents();
    return textos.map((texto) => Number(texto.replace('$', '')));
  }

  async abrirCarrinho() {
    await this.linkCarrinho.click();
  }
}
