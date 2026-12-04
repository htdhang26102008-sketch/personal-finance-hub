import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, CATEGORY_META, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import { Category, Transaction, TransactionType } from '../types/expense';
import { formatVND, getTodayISO } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    type: TransactionType;
    amount: number;
    category: Category;
    date: string;
    note: string;
  }) => void;
}

const QUICK_AMOUNTS = [50_000, 100_000, 200_000, 500_000, 1_000_000];

export function TransactionModal({
  isOpen,
  editingTransaction,
  defaultDate,
  onClose,
  onSave,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amountRaw, setAmountRaw] = useState('');
  const [category, setCategory] = useState<Category>('Ăn uống');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountRaw(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note);
    } else {
      setType('expense');
      setAmountRaw('');
      setCategory('Ăn uống');
      setDate(defaultDate || getTodayISO());
      setNote('');
    }
    setError('');
  }, [isOpen, editingTransaction, defaultDate]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === 'income' && !INCOME_CATEGORIES.includes(category)) {
      setCategory('Lương');
    } else if (nextType === 'expense' && !EXPENSE_CATEGORIES.includes(category)) {
      setCategory('Ăn uống');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountRaw.replace(/[^\d]/g, ''));
    if (!numericAmount || numericAmount <= 0) {
      setError('Vui lòng nhập số tiền hợp lệ lớn hơn 0 ₫.');
      return;
    }
    if (!date) {
      setError('Vui lòng chọn ngày giao dịch.');
      return;
    }

    onSave({
      id: editingTransaction?.id,
      type,
      amount: numericAmount,
      category,
      date,
      note: note.trim(),
    });
  };

  const parsedPreview = Number(amountRaw.replace(/[^\d]/g, ''));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <h2 id="transaction-modal-title" className="text-base font-semibold text-slate-900">
            {editingTransaction ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto">
          {/* Type Switch */}
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-2">Loại giao dịch</span>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2.5 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  type === 'expense'
                    ? 'bg-white text-rose-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Chi tiêu
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2.5 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  type === 'income'
                    ? 'bg-white text-emerald-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Thu nhập
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="tx-amount" className="text-xs font-medium text-slate-700">
                Số tiền (VND)
              </label>
              {parsedPreview > 0 && (
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {formatVND(parsedPreview, { showSign: true, type })}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="tx-amount"
                type="text"
                inputMode="numeric"
                autoFocus
                value={amountRaw}
                onChange={(e) => {
                  setAmountRaw(e.target.value.replace(/[^\d]/g, ''));
                  if (error) setError('');
                }}
                placeholder="0"
                className="w-full px-3.5 py-2.5 pr-10 text-base font-semibold text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 tabular-nums"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                ₫
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setAmountRaw(String(val));
                    if (error) setError('');
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200/80 hover:text-slate-900 rounded-md transition-colors tabular-nums cursor-pointer"
                >
                  {formatVND(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">Danh mục</span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setCategory(cat)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <CategoryIcon
                      category={cat}
                      className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-white' : meta.textColor}`}
                    />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                Ngày giao dịch
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="tx-note" className="block text-xs font-medium text-slate-700 mb-1.5">
                Ghi chú
              </label>
              <input
                id="tx-note"
                type="text"
                maxLength={120}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: Cơm trưa, Tiền điện..."
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          {/* Footer actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              {editingTransaction ? 'Lưu thay đổi' : 'Thêm giao dịch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
