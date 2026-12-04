import { Category, Transaction, TransactionType } from '../types/expense';

function buildDate(year: number, month: number, day: number): string {
  const maxDay = new Date(year, month, 0).getDate();
  const clampedDay = Math.min(Math.max(1, day), maxDay);
  return `${year}-${String(month).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

function shiftMonth(baseYear: number, baseMonth: number, delta: number): { year: number; month: number } {
  const d = new Date(baseYear, baseMonth - 1 + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

export const DEFAULT_MONTHLY_BUDGET = 12_000_000;

export function createSampleTransactions(referenceDate = new Date()): Transaction[] {
  const baseYear = referenceDate.getFullYear();
  const baseMonth = referenceDate.getMonth() + 1;
  const todayDay = referenceDate.getDate();

  const items: Array<{
    monthOffset: number;
    day: number;
    type: TransactionType;
    amount: number;
    category: Category;
    note: string;
  }> = [
    // Current month (detailed daily transactions)
    { monthOffset: 0, day: 1, type: 'income', amount: 18_500_000, category: 'Lương', note: 'Lương tháng chính thức' },
    { monthOffset: 0, day: 1, type: 'expense', amount: 4_500_000, category: 'Hóa đơn', note: 'Tiền thuê nhà & phí quản lý' },
    { monthOffset: 0, day: Math.min(todayDay, 2), type: 'expense', amount: 245_000, category: 'Hóa đơn', note: 'Cước Internet cáp quang' },
    { monthOffset: 0, day: Math.min(todayDay, 2), type: 'expense', amount: 115_000, category: 'Ăn uống', note: 'Cà phê Highlands làm việc' },
    { monthOffset: 0, day: Math.min(todayDay, 3), type: 'expense', amount: 680_000, category: 'Ăn uống', note: 'Đi chợ siêu thị WinMart đầu tuần' },
    { monthOffset: 0, day: Math.min(todayDay, 3), type: 'expense', amount: 95_000, category: 'Di chuyển', note: 'Đổ xăng xe máy đầy bình' },
    { monthOffset: 0, day: Math.max(1, todayDay), type: 'income', amount: 3_500_000, category: 'Thưởng', note: 'Thưởng hoàn thành dự án Q4' },
    { monthOffset: 0, day: Math.max(1, todayDay), type: 'expense', amount: 720_000, category: 'Hóa đơn', note: 'Hóa đơn tiền điện & nước sinh hoạt' },
    { monthOffset: 0, day: Math.max(1, todayDay - 1), type: 'expense', amount: 890_000, category: 'Mua sắm', note: 'Áo khoác gió Uniqlo' },
    { monthOffset: 0, day: Math.max(1, todayDay - 1), type: 'expense', amount: 550_000, category: 'Sức khỏe', note: 'Thẻ tập gym hàng tháng' },
    { monthOffset: 0, day: Math.max(1, todayDay - 2), type: 'expense', amount: 260_000, category: 'Giải trí', note: 'Vé xem phim CGV cuối tuần' },
    { monthOffset: 0, day: Math.max(1, todayDay), type: 'expense', amount: 185_000, category: 'Sức khỏe', note: 'Mua vitamin & thuốc bổ sung' },
    { monthOffset: 0, day: Math.max(1, todayDay), type: 'expense', amount: 145_000, category: 'Ăn uống', note: 'Ăn tối bún chả & trà đá' },
    { monthOffset: 0, day: Math.max(1, todayDay), type: 'expense', amount: 78_000, category: 'Di chuyển', note: 'Đặt xe Grab khi trời mưa' },
    { monthOffset: 0, day: Math.max(1, todayDay), type: 'expense', amount: 215_000, category: 'Mua sắm', note: 'Sách chuyên ngành & sổ tay' },

    // -1 month
    { monthOffset: -1, day: 1, type: 'income', amount: 18_500_000, category: 'Lương', note: 'Lương tháng trước' },
    { monthOffset: -1, day: 15, type: 'income', amount: 1_800_000, category: 'Khác', note: 'Thu nhập dự án freelance' },
    { monthOffset: -1, day: 2, type: 'expense', amount: 4_500_000, category: 'Hóa đơn', note: 'Tiền thuê nhà' },
    { monthOffset: -1, day: 6, type: 'expense', amount: 910_000, category: 'Hóa đơn', note: 'Điện, nước & Internet' },
    { monthOffset: -1, day: 9, type: 'expense', amount: 2_350_000, category: 'Ăn uống', note: 'Ăn uống & đi chợ cả tháng' },
    { monthOffset: -1, day: 14, type: 'expense', amount: 1_250_000, category: 'Mua sắm', note: 'Đồ gia dụng & phụ kiện bàn làm việc' },
    { monthOffset: -1, day: 19, type: 'expense', amount: 480_000, category: 'Di chuyển', note: 'Xăng xe & gửi xe tháng' },
    { monthOffset: -1, day: 24, type: 'expense', amount: 640_000, category: 'Giải trí', note: 'Họp mặt bạn bè cuối tháng' },

    // -2 months
    { monthOffset: -2, day: 1, type: 'income', amount: 18_000_000, category: 'Lương', note: 'Lương hàng tháng' },
    { monthOffset: -2, day: 3, type: 'expense', amount: 4_500_000, category: 'Hóa đơn', note: 'Tiền thuê nhà' },
    { monthOffset: -2, day: 8, type: 'expense', amount: 880_000, category: 'Hóa đơn', note: 'Điện, nước & di động' },
    { monthOffset: -2, day: 12, type: 'expense', amount: 2_600_000, category: 'Ăn uống', note: 'Siêu thị & ăn trưa văn phòng' },
    { monthOffset: -2, day: 18, type: 'expense', amount: 1_900_000, category: 'Mua sắm', note: 'Giày chạy bộ thể thao' },
    { monthOffset: -2, day: 22, type: 'expense', amount: 850_000, category: 'Sức khỏe', note: 'Khám sức khỏe định kỳ' },
    { monthOffset: -2, day: 27, type: 'expense', amount: 520_000, category: 'Di chuyển', note: 'Xăng xe & bảo dưỡng xe' },

    // -3 months
    { monthOffset: -3, day: 1, type: 'income', amount: 18_000_000, category: 'Lương', note: 'Lương hàng tháng' },
    { monthOffset: -3, day: 20, type: 'income', amount: 2_500_000, category: 'Thưởng', note: 'Thưởng hiệu suất quý' },
    { monthOffset: -3, day: 2, type: 'expense', amount: 4_500_000, category: 'Hóa đơn', note: 'Tiền thuê nhà' },
    { monthOffset: -3, day: 7, type: 'expense', amount: 940_000, category: 'Hóa đơn', note: 'Điện nước & Internet' },
    { monthOffset: -3, day: 14, type: 'expense', amount: 2_450_000, category: 'Ăn uống', note: 'Ăn uống & cà phê' },
    { monthOffset: -3, day: 21, type: 'expense', amount: 1_350_000, category: 'Giải trí', note: 'Du lịch ngắn ngày cuối tuần' },

    // -4 months
    { monthOffset: -4, day: 1, type: 'income', amount: 17_500_000, category: 'Lương', note: 'Lương hàng tháng' },
    { monthOffset: -4, day: 3, type: 'expense', amount: 4_500_000, category: 'Hóa đơn', note: 'Tiền thuê nhà' },
    { monthOffset: -4, day: 10, type: 'expense', amount: 2_200_000, category: 'Ăn uống', note: 'Thực phẩm & ăn uống' },
    { monthOffset: -4, day: 16, type: 'expense', amount: 1_100_000, category: 'Mua sắm', note: 'Quần áo công sở' },
    { monthOffset: -4, day: 22, type: 'expense', amount: 920_000, category: 'Hóa đơn', note: 'Điện nước & phí dịch vụ' },
    { monthOffset: -4, day: 26, type: 'expense', amount: 450_000, category: 'Di chuyển', note: 'Chi phí đi lại' },

    // -5 months
    { monthOffset: -5, day: 1, type: 'income', amount: 17_500_000, category: 'Lương', note: 'Lương hàng tháng' },
    { monthOffset: -5, day: 2, type: 'expense', amount: 4_500_000, category: 'Hóa đơn', note: 'Tiền thuê nhà' },
    { monthOffset: -5, day: 11, type: 'expense', amount: 2_380_000, category: 'Ăn uống', note: 'Chi tiêu ăn uống hàng ngày' },
    { monthOffset: -5, day: 18, type: 'expense', amount: 1_650_000, category: 'Sức khỏe', note: 'Khám nha khoa định kỳ' },
    { monthOffset: -5, day: 25, type: 'expense', amount: 860_000, category: 'Hóa đơn', note: 'Hóa đơn tiện ích' },
  ];

  const baseTimestamp = referenceDate.getTime();
  return items.map((item, idx) => {
    const { year, month } = shiftMonth(baseYear, baseMonth, item.monthOffset);
    const date = buildDate(year, month, item.day);
    return {
      id: `sample-${idx + 1}`,
      type: item.type,
      amount: item.amount,
      category: item.category,
      date,
      note: item.note,
      createdAt: baseTimestamp - idx * 60_000,
    };
  });
}
