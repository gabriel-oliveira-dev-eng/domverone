'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseNfceQrCode, parseNfceHtml } = require('../nfce-parser');

const qrUrl = 'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx?p=35261171322150008497651580001188831302580924|2|1|1|CB2D9D70BEEB5C8CBF9D0C4EEA8BD9DE83F9AFA7';

test('accepts a São Paulo NFC-e QR URL and extracts its access key', () => {
  const result = parseNfceQrCode(qrUrl);
  assert.equal(result.access_key, '35261171322150008497651580001188831302580924');
});

test('rejects arbitrary URLs to prevent server-side request forgery', () => {
  assert.throws(() => parseNfceQrCode('https://example.com/?p=35261171322150008497651580001188831302580924'), /não é uma consulta/);
});

test('reads item rows and validates the total from an NFC-e consultation table', () => {
  const html = `<h1>Nota Fiscal de Consumidor Eletrônica</h1><div>Emitente: Mercado Exemplo CNPJ: 12.345.678/0001-99</div><div>Data e Hora de Emissão: 21/12/2026 12:30:00</div><table><tr><th>Código</th><th>Descrição</th><th>Quantidade</th><th>Un.</th><th>Valor Unitário</th><th>Valor Total</th></tr><tr><td>789123</td><td>Arroz Integral 1kg</td><td>2,000</td><td>UN</td><td>5,50</td><td>11,00</td></tr><tr><td>456789</td><td>Feijão Carioca</td><td>1,000</td><td>UN</td><td>3,00</td><td>3,00</td></tr></table><div>Valor Total da Nota: R$ 14,00</div>`;
  const parsed = parseNfceHtml(html, '35261171322150008497651580001188831302580924');
  assert.equal(parsed.store_name, 'Mercado Exemplo');
  assert.equal(parsed.transaction_date, '2026-12-21');
  assert.equal(parsed.total_amount, 14);
  assert.equal(parsed.items.length, 2);
  assert.equal(parsed.items[0].line_total, 11);
  assert.equal(parsed.items[0].product_code, '789123');
});

test('blocks CAPTCHA pages and mismatched receipt totals', () => {
  assert.throws(() => parseNfceHtml('<div>Digite os caracteres da imagem ao lado</div>', 'key'), /validação humana/);
  const html = `<div>Data de Emissão: 21/12/2026</div><table><tr><th>Descrição</th><th>Quantidade</th><th>Valor Total</th></tr><tr><td>Produto</td><td>1</td><td>10,00</td></tr></table><div>Valor Total da Nota: 11,00</div>`;
  assert.throws(() => parseNfceHtml(html, 'key'), /não confere/);
});
