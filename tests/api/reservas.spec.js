import { test, expect } from '@playwright/test';
import { novaReserva, gerarToken, criarReserva, validarContratoReserva } from '../../support/api.js';

test.describe('API de reservas: Restful Booker', () => {
  test('autenticação devolve um token', async ({ request }) => {
    const token = await gerarToken(request);
    expect(token).toMatch(/^\w+$/);
  });

  test('autenticação com senha errada não devolve token', async ({ request }) => {
    const resposta = await request.post('/auth', { data: { username: 'admin', password: 'errada' } });

    // A API responde 200 mesmo com credencial inválida; o que muda é o corpo
    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toEqual({ reason: 'Bad credentials' });
  });

  test('POST /booking cria uma reserva com os dados enviados', async ({ request }) => {
    const enviada = novaReserva();
    const { id, reserva } = await criarReserva(request, enviada);

    expect(id).toEqual(expect.any(Number));
    expect(reserva).toEqual(enviada);
    validarContratoReserva(reserva);
  });

  test('GET /booking/:id devolve a reserva criada', async ({ request }) => {
    const { id, reserva } = await criarReserva(request);

    const resposta = await request.get(`/booking/${id}`);

    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toEqual(reserva);
  });

  test('GET /booking filtra reservas pelo nome', async ({ request }) => {
    const { id, reserva } = await criarReserva(request);

    const resposta = await request.get('/booking', {
      params: { firstname: reserva.firstname, lastname: reserva.lastname },
    });

    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toContainEqual({ bookingid: id });
  });

  test('PUT /booking/:id altera todos os dados com token', async ({ request }) => {
    const token = await gerarToken(request);
    const { id } = await criarReserva(request);
    const alterada = novaReserva({ firstname: 'Mai', totalprice: 999, depositpaid: false });

    const resposta = await request.put(`/booking/${id}`, {
      data: alterada,
      headers: { Cookie: `token=${token}` },
    });

    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toEqual(alterada);
  });

  test('PATCH /booking/:id altera só o campo enviado', async ({ request }) => {
    const token = await gerarToken(request);
    const { id, reserva } = await criarReserva(request);

    const resposta = await request.patch(`/booking/${id}`, {
      data: { totalprice: 123 },
      headers: { Cookie: `token=${token}` },
    });

    expect(resposta.status()).toBe(200);
    // Os outros campos não podem mudar
    expect(await resposta.json()).toEqual({ ...reserva, totalprice: 123 });
  });

  test('DELETE /booking/:id remove a reserva e ela não é mais encontrada', async ({ request }) => {
    const token = await gerarToken(request);
    const { id } = await criarReserva(request);

    const exclusao = await request.delete(`/booking/${id}`, { headers: { Cookie: `token=${token}` } });
    expect(exclusao.status()).toBe(201);

    // Não basta o status da exclusão: confirmo que a reserva sumiu
    const busca = await request.get(`/booking/${id}`);
    expect(busca.status()).toBe(404);
  });

  test.describe('Segurança: alterações exigem token', () => {
    test('PUT sem token é recusado e a reserva não muda', async ({ request }) => {
      const { id, reserva } = await criarReserva(request);

      const resposta = await request.put(`/booking/${id}`, { data: novaReserva({ firstname: 'Invasor' }) });
      expect(resposta.status()).toBe(403);

      const busca = await request.get(`/booking/${id}`);
      expect(await busca.json()).toEqual(reserva);
    });

    test('DELETE com token inválido é recusado e a reserva continua existindo', async ({ request }) => {
      const { id } = await criarReserva(request);

      const resposta = await request.delete(`/booking/${id}`, { headers: { Cookie: 'token=invalido' } });
      expect(resposta.status()).toBe(403);

      const busca = await request.get(`/booking/${id}`);
      expect(busca.status()).toBe(200);
    });
  });

  test('GET de reserva inexistente devolve 404', async ({ request }) => {
    const resposta = await request.get('/booking/999999999');
    expect(resposta.status()).toBe(404);
  });
});
