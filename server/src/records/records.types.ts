export interface Record {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  categoryName: string;
  remark: string;
  recordDate: string;
  createdAt: string;
}

export interface TodayStats {
  income: number;
  expense: number;
  balance: number;
  recordCount: number;
}

export interface MonthStats {
  income: number;
  expense: number;
  balance: number;
  recordCount: number;
}

export interface CategoryStat {
  category: string;
  categoryName: string;
  amount: number;
  count: number;
  percentage: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
}
