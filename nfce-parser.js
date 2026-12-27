'use strict';

const ALLOWED_HOSTS = new Set(['www.nfce.fazenda.sp.gov.br', 'nfce.fazenda.sp.gov.br']);
const ALLOWED_PATHS = new Set(['/qrcode', '/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx']);

function parseNfceQrCode(rawValue) {
  let url;
  try { url = new URL(String(rawValue || '').trim()); } catch { throw new Error('O QR Code não contém uma URL válida.'); }
  if (url.protocol !== 'https:' || url.port || !ALLOWED_HOSTS.has(url.hostname.toLowerCase()) || !ALLOWED_PATHS.has(url.pathname)) {
    throw new Error('Este QR Code não é uma consulta de NFC-e de São Paulo.');
  }
  const packed = url.searchParams.get('p');
  const key = (packed ? packed.split('|')[0] : url.searchParams.get('chNFe') || url.searchParams.get('chave') || '').trim();
  if (!/^35\d{42}$/.test(key)) throw new Error('Não foi possível encontrar uma chave de NFC-e de São Paulo no QR Code.');
  return { url: url.toString(), access_key: key };
}

function decodeHtml(value) {
  return String(value || '').replace(/<br\s*\/?\s*>/gi, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/\s+/g, ' ').trim();
}

function normalizeHeader(value) {
  return decodeHtml(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function parseBrl(value) {
  const text = decodeHtml(value).replace(/R\$\s*/i, '').replace(/\s/g, '').replace(/[^\d,.-]/g, '');
  if (!text) return null;
  const normalized = text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function parseNfceHtml(html, accessKey) {
  const source = String(html || '');
  if (/captcha|não sou um rob[oô]|caracteres da imagem|acesso negado/i.test(source)) {
    throw new Error('A consulta da SEFAZ pediu uma validação humana. Não foi possível importar este cupom.');
  }
  const text = decodeHtml(source).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
  const store = text.match(/(?:Emitente|Razao Social|Nome\/Razao Social)\s*:?\s*([^|]{3,120}?)(?=\s+(?:CNPJ|CPF|Endereco|NFC-e|Nota Fiscal)\b)/i)?.[1]?.trim();
  const dateText = text.match(/(?:Data\s*(?:e\s*Hora)?\s*(?:(?:da|de)\s*)?Emissao|Emissao|Data)\s*:?\s*(\d{2}\/\d{2}\/\d{4})(?:\s+\d{2}:\d{2}(?::\d{2})?)?/i)?.[1];
  const totalMatch = text.match(/(?:Valor\s+Total\s+(?:da\s+)?Nota|Valor\s+Total\s+da\s+NFC-e|Total\s+Geral|Valor\s+a\s+Pagar)\s*:?\s*(?:R\$\s*)?([\d.]+,\d{2})/i);
  const tables = [...source.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)].map(match => match[0]);
  let items = null;
  for (const table of tables) {
    const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(match => [...match[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(cell => decodeHtml(cell[1]))).filter(row => row.length);
    const headerIndex = rows.findIndex(row => {
      const joined = row.map(normalizeHeader).join(' ');
      return /descricao|produto/.test(joined) && /quantidade|qtd/.test(joined) && /valor/.test(joined);
    });
    if (headerIndex < 0) continue;
    const headers = rows[headerIndex].map(normalizeHeader);
    const col = (...patterns) => headers.findIndex(header => patterns.some(pattern => pattern.test(header)));
    const descriptionIndex = col(/^descricao/, /descricao do produto/, /^produto$/);
    const codeIndex = col(/codigo do produto/, /^codigo$/, /codigo ean/);
    const quantityIndex = col(/^quantidade/, /^qtd/);
    const unitIndex = col(/valor unitario/, /vl unitario/, /^unitario/);
    const totalIndex = col(/valor total/, /valor item/, /vl total/, /^total/);
    if (descriptionIndex < 0 || quantityIndex < 0 || totalIndex < 0) continue;
    items = rows.slice(headerIndex + 1).map(row => {
      const description = decodeHtml(row[descriptionIndex] || '').replace(/\s+/g, ' ').trim();
      const quantity = parseBrl(row[quantityIndex]);
      const lineTotal = parseBrl(row[totalIndex]);
      if (!description || quantity === null || lineTotal === null || quantity <= 0 || lineTotal <= 0) return null;
      const unitPrice = unitIndex < 0 ? lineTotal / quantity : parseBrl(row[unitIndex]);
      return { product_code: codeIndex < 0 ? null : decodeHtml(row[codeIndex]).replace(/\D/g, '').slice(0, 80) || null, description: description.slice(0, 180), quantity, unit_price: unitPrice === null ? lineTotal / quantity : unitPrice, line_total: Math.round(lineTotal * 100) / 100 };
    }).filter(Boolean);
    if (items.length) break;
  }
  if (!items?.length) throw new Error('A consulta não apresentou uma tabela de produtos reconhecível. Nenhum lançamento foi criado.');
  const transactionDate = dateText ? dateText.split('/').reverse().join('-') : null;
  if (!transactionDate || !/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) throw new Error('Não foi possível identificar a data do cupom. Nenhum lançamento foi criado.');
  const total = totalMatch ? parseBrl(totalMatch[1]) : items.reduce((sum, item) => sum + item.line_total, 0);
  const itemTotal = Math.round(items.reduce((sum, item) => sum + item.line_total, 0) * 100) / 100;
  if (total === null || total <= 0 || Math.abs(total - itemTotal) > 0.02) throw new Error('O total dos produtos não confere com o total da NFC-e. Nenhum lançamento foi criado.');
  return { access_key: accessKey, store_name: (store || 'Estabelecimento').slice(0, 160), transaction_date: transactionDate, total_amount: Math.round(total * 100) / 100, items };
}

module.exports = { parseNfceQrCode, parseNfceHtml };

