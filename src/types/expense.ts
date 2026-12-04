export type TransactionType = 'income' | 'expense';

export type Category =
  | 'Ăn uống'
  | 'Di chuyển'
  | 'Mua sắm'
  | 'Hóa đơn'
  | 'Giải trí'
  | 'Sức khỏe'
  | 'Lương'
  | 'Thưởng'
  | 'Khác';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: number;
}

export interface BudgetState {
  defaultLimit: number;
  monthlyLimits: Record<string, number>; // key: YYYY-MM
}

export interface PeriodSelection {
  year: number;
  month: number; // 1-12
}
