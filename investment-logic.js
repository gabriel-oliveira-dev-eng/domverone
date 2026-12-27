const pad2 = value => String(value).padStart(2, '0');
const dateParts = value => { const [year, month, day] = String(value).slice(0, 10).split('-').map(Number); return { year, month, day }; };
const monthKey = (year, month) => `${year}-${pad2(month)}`;
const monthDays = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

function previousMonthKeys(today, count) {
  const { year, month } = dateParts(today);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (index + 1), 1));
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, key: monthKey(date.getUTCFullYear(), date.getUTCMonth() + 1) };
  });
}

function hasCompleteHistory(firstCreatedAt, months) {
  if (!firstCreatedAt || months.length < 3) return false;
  const firstCreatedMonth = String(firstCreatedAt).slice(0, 7);
  return months.every(item => item.key > firstCreatedMonth);
}

function addOneMonthClamped(value) {
  const { year, month, day } = dateParts(value);
  const next = new Date(Date.UTC(year, month, 1));
  return `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(Math.min(day, monthDays(next.getUTCFullYear(), next.getUTCMonth() + 1)))}`;
}

function debtInstallmentsDue(debt, monthEnd) {
  if (!debt.due_date || Number(debt.installment_amount) <= 0 || Number(debt.total_amount) <= Number(debt.paid_amount)) return 0;
  const due = dateParts(debt.due_date), end = dateParts(monthEnd);
  if (String(debt.due_date).slice(0, 10) > monthEnd) return 0;
  const occurrences = Math.max(1, (end.year - due.year) * 12 + end.month - due.month + 1);
  return Math.min(Number(debt.total_amount) - Number(debt.paid_amount), Number(debt.installment_amount) * occurrences);
}

function safeInvestmentAmount({ historySufficient, availableBalance, unrecordedRemaining, debtReserve, reserveAmount }) {
  if (!historySufficient) return 0;
  const remaining = Number(availableBalance) - Number(unrecordedRemaining) - Number(debtReserve) - Number(reserveAmount);
  return Math.max(0, Math.floor(remaining * 100 + 1e-8) / 100);
}

module.exports = { dateParts, monthDays, monthKey, previousMonthKeys, hasCompleteHistory, addOneMonthClamped, debtInstallmentsDue, safeInvestmentAmount };
