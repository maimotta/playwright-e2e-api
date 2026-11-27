import { test } from '../../support/fixtures.js';
import usuarios from '../../data/usuarios.json' with { type: 'json' };

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.acessar();
  });

  test('login com sucesso leva para a página de produtos', async ({ loginPage, produtosPage }) => {
    await loginPage.entrar(usuarios.padrao);
    await produtosPage.validarQueEstaNaPagina();
  });

  test('usuário bloqueado não consegue entrar', async ({ loginPage }) => {
    await loginPage.entrar(usuarios.bloqueado);
    await loginPage.validarErro('Sorry, this user has been locked out.');
  });

  test('senha incorreta exibe mensagem de erro', async ({ loginPage }) => {
    await loginPage.entrar(usuarios.senhaErrada);
    await loginPage.validarErro('Username and password do not match');
  });

  test('usuário em branco é obrigatório', async ({ loginPage }) => {
    await loginPage.entrar({ usuario: '', senha: 'secret_sauce' });
    await loginPage.validarErro('Username is required');
  });

  test('senha em branco é obrigatória', async ({ loginPage }) => {
    await loginPage.entrar({ usuario: 'standard_user', senha: '' });
    await loginPage.validarErro('Password is required');
  });

  test('página interna não abre sem login', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.validarErro("You can only access '/inventory.html' when you are logged in.");
  });
});
