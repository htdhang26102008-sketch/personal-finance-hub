import { Transaction, TransactionType } from '../types/expense';

const numberFormatter = new Intl.NumberFormat('vi-VN');

export function formatVND(
  amount: number,
  options?: { showSign?: boolean; type?: TransactionType }
): string {
  const absFormatted = numberFormatter.format(Math.round(Math.abs(amount)));
  if (options?.showSign && options.type) {
    const sign = options.type === 'income' ? '+' : '-';
    return `${sign}${absFormatted} ₫`;
  }
  if (amount < 0) {
    return `-${absFormatted} ₫`;
  }
  return `${absFormatted} ₫`;
}

export function formatCompactVND(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const millions = abs / 1_000_000;
    const formatted = millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1).replace('.', ',');
    return `${sign}${formatted} tr`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000)}k`;
  }
  return `${sign}${abs}`;
}

export function formatDateVN(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function formatMonthYearVN(year: number, month: number): string {
  return `Tháng ${month}, ${year}`;
}

export function toMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escapeCSVCell(value: string): string {
  const needsQuotes = /[",\n\r]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function exportTransactionsToCSV(transactions: Transaction[], filename: string): void {
  const header = ['Ngày', 'Loại giao dịch', 'Danh mục', 'Số tiền (VND)', 'Ghi chú'];
  const rows = transactions.map((tx) => [
    formatDateVN(tx.date),
    tx.type === 'income' ? 'Thu nhập' : 'Chi tiêu',
    tx.category,
    String(tx.amount),
    tx.note || '',
  ]);

  const csvContent =
    '\uFEFF' +
    [header, ...rows]
      .map((row) => row.map((cell) => escapeCSVCell(cell)).join(','))
      .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
