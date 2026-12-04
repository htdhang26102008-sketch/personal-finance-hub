import { Category, TransactionType } from '../types/expense';

export interface CategoryMeta {
  name: Category;
  defaultType: TransactionType;
  color: string;
  subtleBg: string;
  textColor: string;
}

export const CATEGORIES: Category[] = [
  'Ăn uống',
  'Di chuyển',
  'Mua sắm',
  'Hóa đơn',
  'Giải trí',
  'Sức khỏe',
  'Lương',
  'Thưởng',
  'Khác',
];

export const EXPENSE_CATEGORIES: Category[] = [
  'Ăn uống',
  'Di chuyển',
  'Mua sắm',
  'Hóa đơn',
  'Giải trí',
  'Sức khỏe',
  'Khác',
];

export const INCOME_CATEGORIES: Category[] = ['Lương', 'Thưởng', 'Khác'];

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  'Ăn uống': {
    name: 'Ăn uống',
    defaultType: 'expense',
    color: '#F43F5E',
    subtleBg: 'bg-rose-50',
    textColor: 'text-rose-600',
  },
  'Di chuyển': {
    name: 'Di chuyển',
    defaultType: 'expense',
    color: '#F59E0B',
    subtleBg: 'bg-amber-50',
    textColor: 'text-amber-600',
  },
  'Mua sắm': {
    name: 'Mua sắm',
    defaultType: 'expense',
    color: '#8B5CF6',
    subtleBg: 'bg-violet-50',
    textColor: 'text-violet-600',
  },
  'Hóa đơn': {
    name: 'Hóa đơn',
    defaultType: 'expense',
    color: '#0EA5E9',
    subtleBg: 'bg-sky-50',
    textColor: 'text-sky-600',
  },
  'Giải trí': {
    name: 'Giải trí',
    defaultType: 'expense',
    color: '#EC4899',
    subtleBg: 'bg-pink-50',
    textColor: 'text-pink-600',
  },
  'Sức khỏe': {
    name: 'Sức khỏe',
    defaultType: 'expense',
    color: '#14B8A6',
    subtleBg: 'bg-teal-50',
    textColor: 'text-teal-600',
  },
  'Lương': {
    name: 'Lương',
    defaultType: 'income',
    color: '#10B981',
    subtleBg: 'bg-emerald-50',
    textColor: 'text-emerald-600',
  },
  'Thưởng': {
    name: 'Thưởng',
    defaultType: 'income',
    color: '#059669',
    subtleBg: 'bg-emerald-50',
    textColor: 'text-emerald-700',
  },
  'Khác': {
    name: 'Khác',
    defaultType: 'expense',
    color: '#64748B',
    subtleBg: 'bg-slate-100',
    textColor: 'text-slate-600',
  },
};
