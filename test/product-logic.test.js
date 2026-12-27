'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeProductName } = require('../product-logic');

test('normalizes case, accents, punctuation and repeated whitespace', () => {
  assert.equal(normalizeProductName('  Café—Sem   Açúcar 1,0kg '), 'cafe sem acucar 1 0kg');
  assert.equal(normalizeProductName('CAFE sem acucar 1 0kg'), 'cafe sem acucar 1 0kg');
});

test('does not merge descriptions with different normalized words', () => {
  assert.notEqual(normalizeProductName('Leite Integral 1L'), normalizeProductName('Leite Desnatado 1L'));
});
