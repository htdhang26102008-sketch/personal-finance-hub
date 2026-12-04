import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORY_META } from '../constants/categories';
import { Category, Transaction } from '../types/expense';
import { formatCompactVND, formatMonthYearVN, formatVND } from '../utils/formatters';

interface ChartsSectionProps {
  allTransactions: Transaction[];
  periodTransactions: Transaction[];
  year: number;
  month: number;
}

type BarMode = 'monthly' | 'daily';

interface CategorySlice {
  name: Category;
  value: number;
  color: string;
  percentage: number;
}

export function ChartsSection({
  allTransactions,
  periodTransactions,
  year,
  month,
}: ChartsSectionProps) {
  const [barMode, setBarMode] = useState<BarMode>('monthly');

  // Expense breakdown by category for the selected month
  const categoryData: CategorySlice[] = useMemo(() => {
    const totals = new Map<Category, number>();
    let grandTotal = 0;

    for (const tx of periodTransactions) {
      if (tx.type === 'expense') {
        totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
        grandTotal += tx.amount;
      }
    }

    if (grandTotal === 0) return [];

    return Array.from(totals.entries())
      .map(([name, value]) => ({
        name,
        value,
        color: CATEGORY_META[name]?.color ?? '#64748B',
        percentage: (value / grandTotal) * 100,
      }))
      .sort((a, b) => b.value - a.value);
  }, [periodTransactions]);

  const totalPeriodExpense = useMemo(
    () => categoryData.reduce((sum, item) => sum + item.value, 0),
    [categoryData]
  );

  // Bar chart data: 6 recent months ending at selected month/year, OR days in selected month
  const barData = useMemo(() => {
    if (barMode === 'monthly') {
      const buckets: Array<{
        key: string;
        label: string;
        income: number;
        expense: number;
      }> = [];

      for (let offset = -5; offset <= 0; offset++) {
        const d = new Date(year, month - 1 + offset, 1);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const key = `${y}-${String(m).padStart(2, '0')}`;
        buckets.push({
          key,
          label: `T${m}/${String(y).slice(-2)}`,
          income: 0,
          expense: 0,
        });
      }

      const map = new Map(buckets.map((b) => [b.key, b]));
      for (const tx of allTransactions) {
        const key = tx.date.slice(0, 7);
        const bucket = map.get(key);
        if (bucket) {
          if (tx.type === 'income') bucket.income += tx.amount;
          else bucket.expense += tx.amount;
        }
      }

      return buckets;
    }

    // Daily mode for selected month: show days that have transactions or span 1..daysInMonth grouped cleanly
    const daysInMonth = new Date(year, month, 0).getDate();
    const dayMap = new Map<number, { label: string; income: number; expense: number }>();

    for (let day = 1; day <= daysInMonth; day++) {
      dayMap.set(day, {
        label: String(day).padStart(2, '0'),
        income: 0,
        expense: 0,
      });
    }

    for (const tx of periodTransactions) {
      const dayNum = Number(tx.date.slice(8, 10));
      const entry = dayMap.get(dayNum);
      if (entry) {
        if (tx.type === 'income') entry.income += tx.amount;
        else entry.expense += tx.amount;
      }
    }

    return Array.from(dayMap.values());
  }, [allTransactions, periodTransactions, barMode, year, month]);

  const hasBarActivity = useMemo(
    () => barData.some((d) => d.income > 0 || d.expense > 0),
    [barData]
  );

  return (
    <section
      id="phan-tich"
      aria-label="Biểu đồ phân tích tài chính"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5"
    >
      {/* Donut chart: Expense breakdown */}
      <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 flex flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Cơ cấu chi tiêu theo danh mục
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatMonthYearVN(year, month)}
            </p>
          </div>
        </div>

        {categoryData.length === 0 ? (
          <div className="flex-1 min-h-[280px] flex flex-col items-center justify-center text-center px-4">
            <p className="text-sm font-medium text-slate-700">
              Chưa có dữ liệu chi tiêu
            </p>
            <p className="mt-1 text-xs text-slate-500 max-w-xs">
              Thêm giao dịch chi tiêu trong {formatMonthYearVN(year, month).toLowerCase()} để xem biểu đồ phân bổ theo danh mục.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-5">
            <div className="relative h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={90}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatVND(Number(value))}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '10px',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-medium text-slate-500">Tổng chi</span>
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {formatCompactVND(totalPeriodExpense)}
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {categoryData.map((item) => (
                <div
                  key={item.name}
                  className="py-2 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="text-slate-700 font-medium truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 tabular-nums">
                    <span className="text-xs text-slate-500">
                      {item.percentage.toFixed(1).replace('.', ',')}%
                    </span>
                    <span className="font-semibold text-slate-900 text-xs sm:text-sm min-w-[92px] text-right">
                      {formatVND(item.value)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bar chart: Income vs Expense */}
      <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              So sánh Thu nhập & Chi tiêu
            </h2>
            <div className="mt-1 flex items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
                <span>Thu nhập</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" aria-hidden="true" />
                <span>Chi tiêu</span>
              </span>
            </div>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
            role="tablist"
            aria-label="Chế độ xem biểu đồ"
          >
            <button
              type="button"
              role="tab"
              aria-selected={barMode === 'monthly'}
              onClick={() => setBarMode('monthly')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                barMode === 'monthly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6 tháng gần nhất
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={barMode === 'daily'}
              onClick={() => setBarMode('daily')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                barMode === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Theo ngày
            </button>
          </div>
        </div>

        {!hasBarActivity ? (
          <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center text-center px-4">
            <p className="text-sm font-medium text-slate-700">
              Chưa có giao dịch để so sánh
            </p>
            <p className="mt-1 text-xs text-slate-500 max-w-xs">
              Ghi nhận khoản thu nhập hoặc chi tiêu mới để theo dõi biến động dòng tiền theo thời gian.
            </p>
          </div>
        ) : (
          <div className="mt-5 flex-1 min-h-[300px] w-full">
            <ResponsiveContainer width="100%" height={310}>
              <BarChart
                data={barData}
                margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                barGap={barMode === 'monthly' ? 6 : 2}
              >
                <CartesianGrid vertical={false} stroke="#E2E8F0" strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  interval={barMode === 'daily' ? 2 : 0}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  tickFormatter={(val: number) => formatCompactVND(val)}
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  labelFormatter={(label) =>
                    barMode === 'monthly' ? `Kỳ ${label}` : `Ngày ${label}/${month}`
                  }
                  formatter={(value, name) => [
                    formatVND(Number(value)),
                    name === 'income' ? 'Thu nhập' : 'Chi tiêu',
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '10px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Bar
                  dataKey="income"
                  name="income"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={barMode === 'monthly' ? 28 : 12}
                />
                <Bar
                  dataKey="expense"
                  name="expense"
                  fill="#F43F5E"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={barMode === 'monthly' ? 28 : 12}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
