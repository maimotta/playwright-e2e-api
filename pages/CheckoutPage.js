import { expect } from '@playwright/test';

export class CheckoutPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    // Etapa 1: dados do cliente
    this.campoNome = page.getByTestId('firstName');
    this.campoSobrenome = page.getByTestId('lastName');
    this.campoCep = page.getByTestId('postalCode');
    this.botaoContinuar = page.getByTestId('continue');
    this.mensagemErro = page.getByTestId('error');
    // Etapa 2: resumo do pedido
    this.precosItens = page.getByTestId('inventory-item-price');
    this.subtotal = page.getByTestId('subtotal-label');
    this.imposto = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.botaoFinalizar = page.getByTestId('finish');
    // Etapa 3: confirmação
    this.tituloConfirmacao = page.getByTestId('complete-header');
  }

  async preencherDados({ nome, sobrenome, cep }) {
    await this.campoNome.fill(nome);
    await this.campoSobrenome.fill(sobrenome);
    await this.campoCep.fill(cep);
    await this.botaoContinuar.click();
  }

  async validarErro(texto) {
    await expect(this.mensagemErro).toContainText(texto);
  }

  /** Extrai o valor numérico de textos como "Item total: $39.98" */
  static valorDe(texto) {
    return Number(texto.split('$')[1]);
  }

  /**
   * allTextContents() e textContent() não esperam a tela carregar.
   * Por isso, antes de ler, espero o total aparecer e a lista ter a quantidade certa de itens.
   */
  async lerResumo(quantidadeItens) {
    await expect(this.total).toBeVisible();
    await expect(this.precosItens).toHaveCount(quantidadeItens);
    const precos = (await this.precosItens.allTextContents()).map((t) => Number(t.replace('$', '')));
    return {
      precos,
      subtotal: CheckoutPage.valorDe(await this.subtotal.textContent()),
      imposto: CheckoutPage.valorDe(await this.imposto.textContent()),
      total: CheckoutPage.valorDe(await this.total.textContent()),
    };
  }

  async finalizar() {
    await this.botaoFinalizar.click();
  }
}
