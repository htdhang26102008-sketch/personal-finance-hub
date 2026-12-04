import {
  Car,
  Gamepad2,
  Gift,
  HeartPulse,
  MoreHorizontal,
  ReceiptText,
  ShoppingBag,
  Utensils,
  Wallet,
} from 'lucide-react';
import { Category } from '../types/expense';

interface CategoryIconProps {
  category: Category;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (category) {
    case 'Ăn uống':
      return <Utensils className={className} aria-hidden="true" />;
    case 'Di chuyển':
      return <Car className={className} aria-hidden="true" />;
    case 'Mua sắm':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'Hóa đơn':
      return <ReceiptText className={className} aria-hidden="true" />;
    case 'Giải trí':
      return <Gamepad2 className={className} aria-hidden="true" />;
    case 'Sức khỏe':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'Lương':
      return <Wallet className={className} aria-hidden="true" />;
    case 'Thưởng':
      return <Gift className={className} aria-hidden="true" />;
    case 'Khác':
    default:
      return <MoreHorizontal className={className} aria-hidden="true" />;
  }
}
