import { expect } from '@playwright/test';

export class LoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.campoUsuario = page.getByTestId('username');
    this.campoSenha = page.getByTestId('password');
    this.botaoEntrar = page.getByTestId('login-button');
    this.mensagemErro = page.getByTestId('error');
  }

  async acessar() {
    await this.page.goto('/');
  }

  async entrar({ usuario, senha }) {
    await this.campoUsuario.fill(usuario);
    await this.campoSenha.fill(senha);
    await this.botaoEntrar.click();
  }

  async validarErro(texto) {
    await expect(this.mensagemErro).toContainText(texto);
  }
}
