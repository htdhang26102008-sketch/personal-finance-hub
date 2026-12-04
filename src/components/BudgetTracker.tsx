import { useState, useEffect, FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Pencil, ShieldAlert, X } from 'lucide-react';
import { formatMonthYearVN, formatVND } from '../utils/formatters';

interface BudgetTrackerProps {
  year: number;
  month: number;
  monthlyLimit: number;
  totalExpense: number;
  onUpdateLimit: (newLimit: number) => void;
}

const PRESET_BUDGETS = [8_000_000, 10_000_000, 12_000_000, 15_000_000, 20_000_000];

export function BudgetTracker({
  year,
  month,
  monthlyLimit,
  totalExpense,
  onUpdateLimit,
}: BudgetTrackerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(String(monthlyLimit));
  const [error, setError] = useState('');

  useEffect(() => {
    setInputValue(String(monthlyLimit));
    setError('');
  }, [monthlyLimit, year, month]);

  const rawPercent = monthlyLimit > 0 ? (totalExpense / monthlyLimit) * 100 : 0;
  const clampedPercent = Math.min(rawPercent, 100);
  const remaining = monthlyLimit - totalExpense;

  const isExceeded = monthlyLimit > 0 && rawPercent > 100;
  const isWarning = monthlyLimit > 0 && rawPercent >= 80 && rawPercent <= 100;

  const statusConfig = isExceeded
    ? {
        label: 'Đã vượt ngân sách',
        textClass: 'text-rose-700',
        barClass: 'bg-rose-500',
        icon: <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />,
      }
    : isWarning
    ? {
        label: 'Sắp chạm hạn mức',
        textClass: 'text-amber-700',
        barClass: 'bg-amber-500',
        icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />,
      }
    : {
        label: 'Trong ngưỡng an toàn',
        textClass: 'text-emerald-700',
        barClass: 'bg-emerald-500',
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />,
      };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(inputValue.replace(/[^\d]/g, ''));
    if (!numeric || numeric <= 0) {
      setError('Vui lòng nhập hạn mức lớn hơn 0 ₫');
      return;
    }
    onUpdateLimit(numeric);
    setIsEditing(false);
    setError('');
  };

  return (
    <section
      aria-label="Theo dõi ngân sách tháng"
      className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Ngân sách {formatMonthYearVN(year, month).toLowerCase()}
            </h2>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusConfig.textClass}`}>
              {statusConfig.icon}
              <span>{statusConfig.label}</span>
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Đã chi{' '}
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatVND(totalExpense)}
            </span>{' '}
            trên hạn mức{' '}
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatVND(monthlyLimit)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">
              {remaining >= 0 ? 'Còn lại khả dụng' : 'Đã chi vượt mức'}
            </p>
            <p
              className={`text-base font-semibold tabular-nums ${
                remaining >= 0 ? 'text-slate-900' : 'text-rose-600'
              }`}
            >
              {formatVND(Math.abs(remaining))}
            </p>
          </div>
          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setInputValue(String(monthlyLimit));
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Điều chỉnh</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div
          className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={Math.round(rawPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Phần trăm ngân sách tháng đã sử dụng"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${statusConfig.barClass}`}
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span className="tabular-nums font-medium text-slate-700">
            Đã dùng {rawPercent.toFixed(1).replace('.', ',')}%
          </span>
          <span className="tabular-nums">Mốc cảnh báo: 80% ({formatVND(monthlyLimit * 0.8)})</span>
        </div>
      </div>

      {/* Inline edit budget form */}
      {isEditing && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1 max-w-xs">
              <label
                htmlFor="monthly-budget-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Hạn mức chi tiêu tháng (VND)
              </label>
              <div className="relative">
                <input
                  id="monthly-budget-input"
                  type="text"
                  inputMode="numeric"
                  value={inputValue}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/[^\d]/g, '');
                    setInputValue(digitsOnly);
                    if (error) setError('');
                  }}
                  placeholder="Ví dụ: 12000000"
                  className="w-full px-3.5 py-2 pr-10 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 tabular-nums"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">
                  ₫
                </span>
              </div>
              {inputValue && Number(inputValue) > 0 && (
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Hiển thị: {formatVND(Number(inputValue))}
                </p>
              )}
              {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lưu hạn mức
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError('');
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hủy</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Gợi ý nhanh:</span>
            {PRESET_BUDGETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setInputValue(String(preset));
                  setError('');
                }}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors tabular-nums cursor-pointer"
              >
                {formatVND(preset)}
              </button>
            ))}
          </div>
        </form>
      )}
    </section>
  );
}
