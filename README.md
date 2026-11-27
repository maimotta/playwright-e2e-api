# Testes E2E e de API com Playwright

[![Testes Playwright](https://github.com/maimotta/playwright-e2e-api/actions/workflows/playwright.yml/badge.svg)](https://github.com/maimotta/playwright-e2e-api/actions/workflows/playwright.yml)

Projeto de automação com [Playwright](https://playwright.dev/) que reúne, no mesmo repositório, **testes de interface (E2E)** e **testes de API REST**, rodando automaticamente no GitHub Actions.

📊 **[Ver o último relatório de execução](https://maimotta.github.io/playwright-e2e-api/)**, publicado automaticamente a cada execução.

## O que é testado

### E2E: loja [SauceDemo](https://www.saucedemo.com/), em Chromium, Firefox e WebKit

| Funcionalidade | Cenários |
|---|---|
| **Login** | sucesso, usuário bloqueado, senha incorreta, campos obrigatórios, acesso a página interna sem login |
| **Produtos e carrinho** | ordenação por preço, adicionar e remover itens, conteúdo do carrinho, carrinho mantido após recarregar |
| **Checkout** | compra concluída, **validação dos valores do pedido** (subtotal = soma dos itens; total = subtotal + imposto), campos obrigatórios |

### API: [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html)

| Método | Cenário |
|---|---|
| `POST /auth` | gera token; credencial inválida não gera token |
| `POST /booking` | cria reserva e valida o **contrato** (tipos e formato dos campos) |
| `GET /booking/:id` e `GET /booking?firstname=` | busca por id e filtro por nome |
| `PUT` e `PATCH /booking/:id` | alteração completa e parcial (o PATCH não pode mudar os outros campos) |
| `DELETE /booking/:id` | exclusão, confirmada com um GET que precisa devolver **404** |
| **Segurança** | `PUT` sem token e `DELETE` com token inválido são recusados (**403**) e os dados **não são alterados** |

**Total:** 62 execuções (17 cenários E2E × 3 navegadores + 11 de API).

## Tecnologias

- [Playwright Test](https://playwright.dev/) 1.61, com JavaScript e Node.js
- Page Objects e **fixtures customizadas** do Playwright
- GitHub Actions e GitHub Pages para o relatório HTML

## Estrutura

```
tests/
├── e2e/            # login, carrinho e checkout
└── api/            # CRUD de reservas, autenticação e segurança
pages/              # Page Objects (um por tela)
support/
├── fixtures.js     # fixtures: Page Objects prontos e usuário já logado
└── api.js          # helpers de API: token, criação de reserva, validação de contrato
data/               # massa de dados (usuários e cliente)
playwright.config.js
```

## Boas práticas aplicadas

- **Fixtures customizadas.** Cada teste recebe os Page Objects prontos, e a fixture `logado` já entrega o usuário autenticado:

  ```js
  test('carrinho mostra exatamente os produtos escolhidos', async ({ logado, carrinhoPage }) => {
    await logado.adicionarAoCarrinho('Sauce Labs Backpack');
    await logado.abrirCarrinho();
    await carrinhoPage.validarItens(['Sauce Labs Backpack']);
  });
  ```
- **Seletores estáveis**, com `getByTestId` (atributo `data-test`) e `getByRole`, sem depender de CSS ou XPath frágeis.
- **Testes independentes.** Cada teste de API cria a própria reserva, com nome único.
- **Testes parametrizados.** Um único bloco gera os cenários de campos obrigatórios do checkout.
- **Validação além do status code.** Confere corpo, contrato e efeito colateral, por exemplo se a reserva continua intacta depois de uma alteração recusada.
- **Evidências automáticas.** Screenshot em caso de falha e *trace* na nova tentativa.

## Lições aprendidas

Na primeira execução nos três navegadores, o teste de valores do checkout **falhou só no WebKit**. A soma dos itens deu 0 porque `allTextContents()` lê a tela **sem esperar** os elementos carregarem, e o teste lia os preços antes de a lista aparecer. Uma condição de corrida que passaria despercebida rodando só no Chromium.

A correção foi esperar explicitamente o resumo do pedido (`toBeVisible` e `toHaveCount`) antes de ler os valores. Depois disso a suíte rodou 3 vezes seguidas sem falhas (186/186). Também forcei erros de propósito para confirmar que os testes **falham quando devem**.

## Como executar

Pré-requisito: [Node.js](https://nodejs.org/) 20 ou superior.

```bash
npm install
npx playwright install    # baixa os navegadores

npm test                  # tudo: API + E2E nos 3 navegadores
npm run test:api          # só API
npm run test:e2e          # só E2E no Chromium
npm run test:headed       # E2E com o navegador visível
npm run report            # abre o relatório HTML
```

## Autora

**Maiara Motta**, Analista de Qualidade de Software · [LinkedIn](https://www.linkedin.com/in/maiara-costa-motta-477b34b5)
