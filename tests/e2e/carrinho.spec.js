import { test, expect } from '../../support/fixtures.js';

test.describe('Produtos e carrinho', () => {
  test('ordenar por preço do menor para o maior', async ({ logado }) => {
    await logado.ordenarPor('lohi');
    const precos = await logado.lerPrecos();
    const ordenados = [...precos].sort((a, b) => a - b);
    expect(precos).toEqual(ordenados);
  });

  test('ordenar por preço do maior para o menor', async ({ logado }) => {
    await logado.ordenarPor('hilo');
    const precos = await logado.lerPrecos();
    const ordenados = [...precos].sort((a, b) => b - a);
    expect(precos).toEqual(ordenados);
  });

  test('adicionar produtos atualiza o contador do carrinho', async ({ logado }) => {
    await logado.adicionarAoCarrinho('Sauce Labs Backpack');
    await expect(logado.contadorCarrinho).toHaveText('1');

    await logado.adicionarAoCarrinho('Sauce Labs Bike Light');
    await expect(logado.contadorCarrinho).toHaveText('2');
  });

  test('remover produto atualiza o contador do carrinho', async ({ logado }) => {
    await logado.adicionarAoCarrinho('Sauce Labs Backpack');
    await logado.adicionarAoCarrinho('Sauce Labs Bike Light');
    await logado.removerDoCarrinho('Sauce Labs Backpack');

    await expect(logado.contadorCarrinho).toHaveText('1');
  });

  test('carrinho mostra exatamente os produtos escolhidos', async ({ logado, carrinhoPage }) => {
    await logado.adicionarAoCarrinho('Sauce Labs Backpack');
    await logado.adicionarAoCarrinho('Sauce Labs Fleece Jacket');
    await logado.abrirCarrinho();

    await carrinhoPage.validarItens(['Sauce Labs Backpack', 'Sauce Labs Fleece Jacket']);
  });

  test('carrinho continua com os itens depois de recarregar a página', async ({ page, logado, carrinhoPage }) => {
    await logado.adicionarAoCarrinho('Sauce Labs Onesie');
    await page.reload();
    await logado.abrirCarrinho();

    await carrinhoPage.validarItens(['Sauce Labs Onesie']);
  });
});
