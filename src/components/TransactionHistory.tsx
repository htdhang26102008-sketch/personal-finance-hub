import { useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_META } from '../constants/categories';
import { Category, Transaction, TransactionType } from '../types/expense';
import {
  exportTransactionsToCSV,
  formatDateVN,
  formatMonthYearVN,
  formatVND,
  toMonthKey,
} from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface TransactionHistoryProps {
  allTransactions: Transaction[];
  year: number;
  month: number;
  onAddNew: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

type TypeFilter = 'all' | TransactionType;
type PeriodScope = 'selected_month' | 'all_time';

export function TransactionHistory({
  allTransactions,
  year,
  month,
  onAddNew,
  onEdit,
  onDelete,
}: TransactionHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all');
  const [periodScope, setPeriodScope] = useState<PeriodScope>('selected_month');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const monthKey = toMonthKey(year, month);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return allTransactions
      .filter((tx) => {
        if (periodScope === 'selected_month' && !tx.date.startsWith(monthKey)) {
          return false;
        }
        if (typeFilter !== 'all' && tx.type !== typeFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
          return false;
        }
        if (query) {
          const matchesNote = tx.note.toLowerCase().includes(query);
          const matchesCategory = tx.category.toLowerCase().includes(query);
          const matchesAmount = String(tx.amount).includes(query.replace(/[.\s₫]/g, ''));
          const matchesDate = formatDateVN(tx.date).includes(query);
          if (!matchesNote && !matchesCategory && !matchesAmount && !matchesDate) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      });
  }, [allTransactions, periodScope, monthKey, typeFilter, categoryFilter, searchQuery]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || typeFilter !== 'all' || categoryFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;
    const suffix = periodScope === 'selected_month' ? monthKey : 'tat-ca';
    exportTransactionsToCSV(filteredTransactions, `chi-tieu-${suffix}.csv`);
  };

  return (
    <section
      id="lich-su"
      aria-label="Lịch sử giao dịch"
      className="bg-white border border-slate-200/90 rounded-xl overflow-hidden"
    >
      {/* Header & Actions */}
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Lịch sử giao dịch</h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              Hiển thị {filteredTransactions.length} giao dịch
              {periodScope === 'selected_month'
                ? ` · ${formatMonthYearVN(year, month)}`
                : ' · Toàn bộ thời gian'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Period scope segmented control */}
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setPeriodScope('selected_month')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  periodScope === 'selected_month'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Trong tháng
              </button>
              <button
                type="button"
                onClick={() => setPeriodScope('all_time')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  periodScope === 'all_time'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả thời gian
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filteredTransactions.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xuất CSV</span>
            </button>
          </div>
        </div>

        {/* Search and filters bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search input */}
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo ghi chú, danh mục, số tiền..."
              aria-label="Tìm kiếm giao dịch"
              className="w-full pl-9 pr-9 py-2 text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type filter */}
          <div className="md:col-span-4 flex items-center p-1 bg-slate-100 rounded-lg">
            {(
              [
                { value: 'all', label: 'Tất cả' },
                { value: 'expense', label: 'Chi tiêu' },
                { value: 'income', label: 'Thu nhập' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setTypeFilter(option.value)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === option.value
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Category dropdown */}
          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | Category)}
              aria-label="Lọc theo danh mục"
              className="w-full px-3 py-2 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 cursor-pointer"
            >
              <option value="all">Tất cả danh mục</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Empty States */}
      {filteredTransactions.length === 0 ? (
        <div className="py-14 px-6 text-center flex flex-col items-center justify-center">
          <p className="text-sm font-semibold text-slate-800">
            {hasActiveFilters
              ? 'Không tìm thấy giao dịch phù hợp'
              : 'Chưa có giao dịch nào'}
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-sm">
            {hasActiveFilters
              ? 'Thử thay đổi từ khóa tìm kiếm, loại giao dịch hoặc danh mục đang chọn.'
              : 'Bắt đầu ghi lại thu nhập và chi tiêu hàng ngày để theo dõi ngân sách hiệu quả.'}
          </p>
          <div className="mt-4">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Xóa bộ lọc
              </button>
            ) : (
              <button
                type="button"
                onClick={onAddNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thêm giao dịch đầu tiên</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-6 pr-3 w-32">Ngày</th>
                  <th className="py-3 px-3">Danh mục & Ghi chú</th>
                  <th className="py-3 px-3 w-28">Loại</th>
                  <th className="py-3 px-3 text-right w-40">Số tiền</th>
                  <th className="py-3 pl-3 pr-6 text-right w-40">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTransactions.map((tx) => {
                  const meta = CATEGORY_META[tx.category];
                  const isConfirming = confirmDeleteId === tx.id;

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 pl-6 pr-3 text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                        {formatDateVN(tx.date)}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.subtleBg} ${meta.textColor}`}
                          >
                            <CategoryIcon category={tx.category} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate">
                              {tx.note || tx.category}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{tx.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {tx.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                          tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {formatVND(tx.amount, { showSign: true, type: tx.type })}
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(tx.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md transition-colors cursor-pointer"
                            >
                              Xóa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(tx)}
                              aria-label={`Chỉnh sửa ${tx.note || tx.category}`}
                              className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(tx.id)}
                              aria-label={`Xóa ${tx.note || tx.category}`}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile List */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredTransactions.map((tx) => {
              const meta = CATEGORY_META[tx.category];
              const isConfirming = confirmDeleteId === tx.id;

              return (
                <div key={tx.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${meta.subtleBg} ${meta.textColor}`}
                      >
                        <CategoryIcon category={tx.category} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {tx.note || tx.category}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1.5">
                          <span>{tx.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatDateVN(tx.date)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={`text-sm font-semibold tabular-nums ${
                          tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {formatVND(tx.amount, { showSign: true, type: tx.type })}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {tx.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    {isConfirming ? (
                      <>
                        <span className="text-xs text-slate-500 mr-auto">Xác nhận xóa giao dịch?</span>
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(tx.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-white bg-rose-600 rounded-lg cursor-pointer"
                        >
                          Xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(tx.id)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Xóa</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
