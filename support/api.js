import { expect } from '@playwright/test';

/**
 * Credenciais públicas de demonstração da API Restful Booker
 * (documentadas em https://restful-booker.herokuapp.com/apidoc).
 */
const CREDENCIAIS_DEMO = { username: 'admin', password: 'password123' };

/** Gera uma reserva com nome único, para um teste não interferir no outro */
export function novaReserva(sobrescrever = {}) {
  return {
    firstname: 'Maiara',
    lastname: `QA-${Date.now()}`,
    totalprice: 450,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-15' },
    additionalneeds: 'Breakfast',
    ...sobrescrever,
  };
}

/** @param {import('@playwright/test').APIRequestContext} request */
export async function gerarToken(request) {
  const resposta = await request.post('/auth', { data: CREDENCIAIS_DEMO });
  expect(resposta.status()).toBe(200);
  const { token } = await resposta.json();
  expect(token).toBeTruthy();
  return token;
}

/** @param {import('@playwright/test').APIRequestContext} request */
export async function criarReserva(request, reserva = novaReserva()) {
  const resposta = await request.post('/booking', { data: reserva });
  expect(resposta.status()).toBe(200);
  const corpo = await resposta.json();
  return { id: corpo.bookingid, reserva: corpo.booking };
}

/** Validação de contrato: confere tipos e campos obrigatórios da reserva */
export function validarContratoReserva(reserva) {
  expect(reserva).toEqual({
    firstname: expect.any(String),
    lastname: expect.any(String),
    totalprice: expect.any(Number),
    depositpaid: expect.any(Boolean),
    bookingdates: {
      checkin: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      checkout: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    },
    // additionalneeds é opcional na API
    ...(reserva.additionalneeds !== undefined && { additionalneeds: expect.any(String) }),
  });
}
