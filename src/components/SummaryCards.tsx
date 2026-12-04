import { ArrowDownLeft, ArrowUpRight, Scale } from 'lucide-react';
import { formatMonthYearVN, formatVND } from '../utils/formatters';

interface SummaryCardsProps {
  totalIncome: number;
  totalExpense: number;
  incomeCount: number;
  expenseCount: number;
  year: number;
  month: number;
}

export function SummaryCards({
  totalIncome,
  totalExpense,
  incomeCount,
  expenseCount,
  year,
  month,
}: SummaryCardsProps) {
  const balance = totalIncome - totalExpense;
  const periodLabel = formatMonthYearVN(year, month);
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : null;

  return (
    <section aria-label="Tổng quan tài chính" className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
      {/* Tổng thu nhập */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">Tổng thu nhập</span>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3">
          <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-emerald-600 tabular-nums">
            {formatVND(totalIncome)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
            <span className="tabular-nums">{incomeCount} khoản thu</span>
            <span aria-hidden="true">·</span>
            <span>{periodLabel}</span>
          </p>
        </div>
      </div>

      {/* Tổng chi tiêu */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">Tổng chi tiêu</span>
          <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3">
          <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-rose-600 tabular-nums">
            {formatVND(totalExpense)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
            <span className="tabular-nums">{expenseCount} khoản chi</span>
            <span aria-hidden="true">·</span>
            <span>{periodLabel}</span>
          </p>
        </div>
      </div>

      {/* Số dư hiện tại */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">Số dư hiện tại</span>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3">
          <p
            className={`text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums ${
              balance > 0
                ? 'text-slate-900'
                : balance < 0
                ? 'text-rose-600'
                : 'text-slate-700'
            }`}
          >
            {formatVND(balance)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
            {savingsRate !== null ? (
              savingsRate >= 0 ? (
                <span>Giữ lại {savingsRate}% thu nhập trong kỳ</span>
              ) : (
                <span className="text-rose-600 font-medium">
                  Chi tiêu vượt thu nhập {Math.abs(savingsRate)}%
                </span>
              )
            ) : (
              <span>Chưa có thu nhập trong kỳ</span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
