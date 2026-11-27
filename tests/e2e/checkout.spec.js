import { test, expect } from '../../support/fixtures.js';
import cliente from '../../data/cliente.json' with { type: 'json' };

test.describe('Checkout', () => {
  test.beforeEach(async ({ logado, carrinhoPage }) => {
    await logado.adicionarAoCarrinho('Sauce Labs Backpack');
    await logado.adicionarAoCarrinho('Sauce Labs Bolt T-Shirt');
    await logado.abrirCarrinho();
    await carrinhoPage.irParaCheckout();
  });

  test('compra concluída com sucesso', async ({ page, checkoutPage }) => {
    await checkoutPage.preencherDados(cliente);
    await checkoutPage.finalizar();

    await expect(checkoutPage.tituloConfirmacao).toHaveText('Thank you for your order!');
    // Depois da compra o carrinho deve ficar vazio
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });

  test('valores do pedido: subtotal é a soma dos itens e total = subtotal + imposto', async ({ checkoutPage }) => {
    await checkoutPage.preencherDados(cliente);
    const resumo = await checkoutPage.lerResumo(2);

    const somaItens = resumo.precos.reduce((soma, preco) => soma + preco, 0);
    // toBeCloseTo evita falso erro de arredondamento com centavos
    expect(resumo.subtotal).toBeCloseTo(somaItens, 2);
    expect(resumo.imposto).toBeGreaterThan(0);
    expect(resumo.total).toBeCloseTo(resumo.subtotal + resumo.imposto, 2);
  });

  const camposObrigatorios = [
    { campo: 'nome', dados: { ...cliente, nome: '' }, erro: 'First Name is required' },
    { campo: 'sobrenome', dados: { ...cliente, sobrenome: '' }, erro: 'Last Name is required' },
    { campo: 'CEP', dados: { ...cliente, cep: '' }, erro: 'Postal Code is required' },
  ];

  for (const { campo, dados, erro } of camposObrigatorios) {
    test(`não avança sem preencher ${campo}`, async ({ page, checkoutPage }) => {
      await checkoutPage.preencherDados(dados);

      await checkoutPage.validarErro(erro);
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  }
});
