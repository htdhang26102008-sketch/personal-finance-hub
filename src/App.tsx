import { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { BudgetTracker } from './components/BudgetTracker';
import { ChartsSection } from './components/ChartsSection';
import { SummaryCards } from './components/SummaryCards';
import { TransactionHistory } from './components/TransactionHistory';
import { TransactionModal } from './components/TransactionModal';
import { createSampleTransactions, DEFAULT_MONTHLY_BUDGET } from './data/sampleData';
import { BudgetState, Category, Transaction, TransactionType } from './types/expense';
import { getTodayISO, toMonthKey } from './utils/formatters';

const STORAGE_KEY_TRANSACTIONS = 'qlct_transactions_v1';
const STORAGE_KEY_BUDGET = 'qlct_budget_v1';
const STORAGE_KEY_INITIALIZED = 'qlct_initialized_v1';

function loadInitialTransactions(): Transaction[] {
  try {
    const initialized = localStorage.getItem(STORAGE_KEY_INITIALIZED);
    const saved = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    if (initialized && saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
    if (!initialized) {
      const sample = createSampleTransactions();
      localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(sample));
      localStorage.setItem(STORAGE_KEY_INITIALIZED, 'true');
      return sample;
    }
    return [];
  } catch {
    return createSampleTransactions();
  }
}

function loadInitialBudget(): BudgetState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_BUDGET);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.defaultLimit === 'number') {
        return {
          defaultLimit: parsed.defaultLimit,
          monthlyLimits: parsed.monthlyLimits ?? {},
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    defaultLimit: DEFAULT_MONTHLY_BUDGET,
    monthlyLimits: {},
  };
}

export default function App() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [transactions, setTransactions] = useState<Transaction[]>(loadInitialTransactions);
  const [budgetState, setBudgetState] = useState<BudgetState>(loadInitialBudget);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
      localStorage.setItem(STORAGE_KEY_INITIALIZED, 'true');
    } catch {
      // ignore quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BUDGET, JSON.stringify(budgetState));
    } catch {
      // ignore quota errors
    }
  }, [budgetState]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => setFeedbackMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const monthKey = toMonthKey(selectedYear, selectedMonth);

  const periodTransactions = useMemo(
    () => transactions.filter((tx) => tx.date.startsWith(monthKey)),
    [transactions, monthKey]
  );

  const { totalIncome, totalExpense, incomeCount, expenseCount } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let incCount = 0;
    let expCount = 0;

    for (const tx of periodTransactions) {
      if (tx.type === 'income') {
        income += tx.amount;
        incCount += 1;
      } else {
        expense += tx.amount;
        expCount += 1;
      }
    }

    return {
      totalIncome: income,
      totalExpense: expense,
      incomeCount: incCount,
      expenseCount: expCount,
    };
  }, [periodTransactions]);

  const activeMonthlyLimit =
    budgetState.monthlyLimits[monthKey] ?? budgetState.defaultLimit;

  const yearOptions = useMemo(() => {
    const years = new Set<number>([
      currentYear - 1,
      currentYear,
      currentYear + 1,
      selectedYear,
    ]);
    for (const tx of transactions) {
      const y = Number(tx.date.slice(0, 4));
      if (!Number.isNaN(y)) years.add(y);
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [transactions, currentYear, selectedYear]);

  const hasSampleData = useMemo(
    () => transactions.some((tx) => tx.id.startsWith('sample-')),
    [transactions]
  );

  const isViewingCurrentMonth =
    selectedYear === currentYear && selectedMonth === currentMonth;

  const handleShiftMonth = (delta: number) => {
    const next = new Date(selectedYear, selectedMonth - 1 + delta, 1);
    setSelectedYear(next.getFullYear());
    setSelectedMonth(next.getMonth() + 1);
  };

  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = (data: {
    id?: string;
    type: TransactionType;
    amount: number;
    category: Category;
    date: string;
    note: string;
  }) => {
    if (data.id) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === data.id
            ? {
                ...tx,
                type: data.type,
                amount: data.amount,
                category: data.category,
                date: data.date,
                note: data.note,
              }
            : tx
        )
      );
      setFeedbackMessage('Đã cập nhật giao dịch.');
    } else {
      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: data.type,
        amount: data.amount,
        category: data.category,
        date: data.date,
        note: data.note,
        createdAt: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);

      // Automatically switch view to the new transaction's month if different
      const txYear = Number(data.date.slice(0, 4));
      const txMonth = Number(data.date.slice(5, 7));
      if (txYear && txMonth && (txYear !== selectedYear || txMonth !== selectedMonth)) {
        setSelectedYear(txYear);
        setSelectedMonth(txMonth);
      }
      setFeedbackMessage('Đã thêm giao dịch mới.');
    }
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    setFeedbackMessage('Đã xóa giao dịch.');
  };

  const handleUpdateBudgetLimit = (newLimit: number) => {
    setBudgetState((prev) => ({
      defaultLimit: prev.defaultLimit,
      monthlyLimits: {
        ...prev.monthlyLimits,
        [monthKey]: newLimit,
      },
    }));
    setFeedbackMessage('Đã cập nhật ngân sách tháng.');
  };

  const handleClearAllData = () => {
    setTransactions([]);
    setBudgetState({
      defaultLimit: DEFAULT_MONTHLY_BUDGET,
      monthlyLimits: {},
    });
    setConfirmClearDemo(false);
    setFeedbackMessage('Đã xóa dữ liệu mẫu.');
  };

  const handleRestoreSampleData = () => {
    const freshSamples = createSampleTransactions();
    setTransactions(freshSamples);
    setBudgetState({
      defaultLimit: DEFAULT_MONTHLY_BUDGET,
      monthlyLimits: {},
    });
    setSelectedYear(currentYear);
    setSelectedMonth(currentMonth);
    setConfirmClearDemo(false);
    setFeedbackMessage('Đã khôi phục dữ liệu mẫu.');
  };

  const defaultModalDate = isViewingCurrentMonth
    ? getTodayISO()
    : `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#tong-quan"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Quản lý Chi tiêu Cá nhân
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#tong-quan"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Tổng quan
            </a>
            <a
              href="#ngan-sach"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Ngân sách
            </a>
            <a
              href="#phan-tich"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Biểu đồ
            </a>
            <a
              href="#lich-su"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Giao dịch
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Thêm giao dịch</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Period Filter & Demo Data Controls */}
        <section
          id="tong-quan"
          aria-label="Bộ lọc kỳ báo cáo và dữ liệu"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center bg-white border border-slate-200/90 rounded-lg p-1">
              <button
                type="button"
                onClick={() => handleShiftMonth(-1)}
                aria-label="Tháng trước"
                className="w-8 h-8 rounded-md flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1 px-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 hidden sm:block" aria-hidden="true" />
                <select
                  aria-label="Chọn tháng"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="text-sm font-semibold text-slate-900 bg-transparent py-1 pr-1 focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>
                <span className="text-slate-300">/</span>
                <select
                  aria-label="Chọn năm"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="text-sm font-semibold text-slate-900 bg-transparent py-1 pl-1 focus:outline-none tabular-nums cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => handleShiftMonth(1)}
                aria-label="Tháng sau"
                className="w-8 h-8 rounded-md flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {!isViewingCurrentMonth && (
              <button
                type="button"
                onClick={() => {
                  setSelectedYear(currentYear);
                  setSelectedMonth(currentMonth);
                }}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Về tháng hiện tại
              </button>
            )}
          </div>

          {/* Demo / Reset Data Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {confirmClearDemo ? (
              <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
                <span className="text-xs text-slate-600">Xóa toàn bộ dữ liệu?</span>
                <button
                  type="button"
                  onClick={handleClearAllData}
                  className="px-2.5 py-1 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md transition-colors cursor-pointer"
                >
                  Xác nhận
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearDemo(false)}
                  className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <>
                {transactions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmClearDemo(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-rose-600 hover:border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hasSampleData ? 'Xóa dữ liệu mẫu' : 'Xóa tất cả dữ liệu'}</span>
                  </button>
                )}
                {(!hasSampleData || transactions.length === 0) && (
                  <button
                    type="button"
                    onClick={handleRestoreSampleData}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Khôi phục dữ liệu mẫu</span>
                  </button>
                )}
              </>
            )}
          </div>
        </section>

        {/* 3 Summary Cards */}
        <SummaryCards
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          incomeCount={incomeCount}
          expenseCount={expenseCount}
          year={selectedYear}
          month={selectedMonth}
        />

        {/* Monthly Budget Tracker */}
        <div id="ngan-sach">
          <BudgetTracker
            year={selectedYear}
            month={selectedMonth}
            monthlyLimit={activeMonthlyLimit}
            totalExpense={totalExpense}
            onUpdateLimit={handleUpdateBudgetLimit}
          />
        </div>

        {/* Data Visualization Charts */}
        <ChartsSection
          allTransactions={transactions}
          periodTransactions={periodTransactions}
          year={selectedYear}
          month={selectedMonth}
        />

        {/* Transaction History, Search, Filter & Export */}
        <TransactionHistory
          allTransactions={transactions}
          year={selectedYear}
          month={selectedMonth}
          onAddNew={handleOpenAddModal}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteTransaction}
        />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Quản lý Chi tiêu Cá nhân · Đơn vị tiền tệ Việt Nam Đồng (VND)</span>
          <span>Dữ liệu được lưu trữ tự động trên trình duyệt của bạn</span>
        </div>
      </footer>

      {/* Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        editingTransaction={editingTransaction}
        defaultDate={defaultModalDate}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
      />

      {/* Lightweight Action Feedback Toast */}
      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg"
        >
          {feedbackMessage}
        </div>
      )}
    </div>
  );
}
