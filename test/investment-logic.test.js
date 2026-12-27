const test = require('node:test');
const assert = require('node:assert/strict');
const { previousMonthKeys, hasCompleteHistory, addOneMonthClamped, debtInstallmentsDue, safeInvestmentAmount } = require('../investment-logic');

test('lists the previous three complete months across a year boundary', () => {
  assert.deepEqual(previousMonthKeys('2027-01-18', 3).map(month => month.key), ['2026-12', '2026-11', '2026-10']);
});

test('requires three calendar months after the month tracking began', () => {
  const months = previousMonthKeys('2027-04-10', 3).reverse();
  assert.equal(hasCompleteHistory('2026-12-20 12:00:00', months), true);
  assert.equal(hasCompleteHistory('2027-02-20 12:00:00', months), false);
  assert.equal(hasCompleteHistory(null, months), false);
});

test('clamps a monthly due date to the last day of a shorter month', () => {
  assert.equal(addOneMonthClamped('2027-01-31'), '2027-02-28');
  assert.equal(addOneMonthClamped('2028-01-31'), '2028-02-29');
});

test('reserves all overdue monthly installments through month end', () => {
  const debt = { due_date: '2026-10-15', total_amount: 1200, paid_amount: 200, installment_amount: 100 };
  assert.equal(debtInstallmentsDue(debt, '2026-12-31'), 300);
});

test('caps debt reserve at the remaining debt amount and excludes future due dates', () => {
  assert.equal(debtInstallmentsDue({ due_date: '2026-12-01', total_amount: 500, paid_amount: 480, installment_amount: 100 }, '2026-12-31'), 20);
  assert.equal(debtInstallmentsDue({ due_date: '2027-01-01', total_amount: 500, paid_amount: 0, installment_amount: 100 }, '2026-12-31'), 0);
});

test('computes a nonnegative safe amount and returns zero without sufficient history', () => {
  assert.equal(safeInvestmentAmount({ historySufficient: true, availableBalance: 5000, unrecordedRemaining: 700, debtReserve: 500, reserveAmount: 2000 }), 1800);
  assert.equal(safeInvestmentAmount({ historySufficient: true, availableBalance: 900, unrecordedRemaining: 700, debtReserve: 500, reserveAmount: 2000 }), 0);
  assert.equal(safeInvestmentAmount({ historySufficient: false, availableBalance: 100000, unrecordedRemaining: 0, debtReserve: 0, reserveAmount: 0 }), 0);
});
