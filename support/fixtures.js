import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { ProdutosPage } from '../pages/ProdutosPage.js';
import { CarrinhoPage } from '../pages/CarrinhoPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';
import usuarios from '../data/usuarios.json' with { type: 'json' };

/**
 * Fixtures customizadas: cada teste recebe os Page Objects já criados.
 * A fixture "logado" faz o login antes do teste e entrega a página de produtos.
 */
export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  produtosPage: async ({ page }, use) => {
    await use(new ProdutosPage(page));
  },
  carrinhoPage: async ({ page }, use) => {
    await use(new CarrinhoPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  logado: async ({ loginPage, produtosPage }, use) => {
    await loginPage.acessar();
    await loginPage.entrar(usuarios.padrao);
    await produtosPage.validarQueEstaNaPagina();
    await use(produtosPage);
  },
});

export { expect };
