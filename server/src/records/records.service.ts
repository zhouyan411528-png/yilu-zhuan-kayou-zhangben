import { Injectable } from '@nestjs/common';
import { CreateRecordDto, QueryRecordsDto } from './dto';

export interface RecordItem {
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

@Injectable()
export class RecordsService {
  // 模拟数据存储
  private records: RecordItem[] = [];
  private idCounter = 1;

  constructor() {
    // 初始化一些模拟数据
    this.initMockData();
  }

  private initMockData() {
    const categoryNames: { [key: string]: string } = {
      freight: '运费',
      bonus: '额外收入',
      fuel: '油费',
      toll: '过路费',
      repair: '维修',
      food: '餐饮',
      other: '其他',
    };

    // 生成最近30天的数据
    for (let i = 0; i < 50; i++) {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(i / 2));
      date.setHours(Math.floor(Math.random() * 12) + 8);

      const isIncome = Math.random() > 0.6;
      const type = isIncome ? 'income' : 'expense';
      const expenseCats = ['fuel', 'toll', 'repair', 'food', 'other'];
      const incomeCats = ['freight', 'bonus'];
      const cat = isIncome 
        ? incomeCats[Math.floor(Math.random() * incomeCats.length)]
        : expenseCats[Math.floor(Math.random() * expenseCats.length)];

      this.records.push({
        id: this.idCounter++,
        type,
        amount: isIncome 
          ? Math.floor(Math.random() * 3000) + 500
          : Math.floor(Math.random() * 500) + 50,
        category: cat,
        categoryName: categoryNames[cat] || '其他',
        remark: '',
        recordDate: date.toISOString(),
        createdAt: date.toISOString(),
      });
    }
  }

  async create(createRecordDto: CreateRecordDto): Promise<RecordItem> {
    const categoryNames: { [key: string]: string } = {
      freight: '运费',
      bonus: '额外收入',
      fuel: '油费',
      toll: '过路费',
      repair: '维修',
      food: '餐饮',
      other: '其他',
    };

    const record: RecordItem = {
      id: this.idCounter++,
      type: createRecordDto.type,
      amount: createRecordDto.amount,
      category: createRecordDto.category,
      categoryName: categoryNames[createRecordDto.category] || '其他',
      remark: createRecordDto.remark || '',
      recordDate: createRecordDto.recordDate || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    this.records.unshift(record);
    return record;
  }

  async findAll(query: QueryRecordsDto): Promise<{ records: RecordItem[]; total: number }> {
    let filtered = [...this.records];

    // 按类型筛选
    if (query.type) {
      filtered = filtered.filter(r => r.type === query.type);
    }

    // 按关键词搜索
    if (query.keyword) {
      const keyword = query.keyword.toLowerCase();
      filtered = filtered.filter(r => 
        r.categoryName.toLowerCase().includes(keyword) ||
        r.remark.toLowerCase().includes(keyword)
      );
    }

    // 分页
    const page = query.page || 1;
    const pageSize = query.pageSize || 10;
    const start = (page - 1) * pageSize;
    const paginatedRecords = filtered.slice(start, start + pageSize);

    return {
      records: paginatedRecords,
      total: filtered.length,
    };
  }

  async getTodayStats(): Promise<TodayStats> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayRecords = this.records.filter(r => 
      new Date(r.recordDate) >= today
    );

    const income = todayRecords
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);

    const expense = todayRecords
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);

    return {
      income,
      expense,
      balance: income - expense,
      recordCount: todayRecords.length,
    };
  }

  async getMonthStats(): Promise<MonthStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthRecords = this.records.filter(r => 
      new Date(r.recordDate) >= startOfMonth
    );

    const income = monthRecords
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);

    const expense = monthRecords
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);

    return {
      income,
      expense,
      balance: income - expense,
      recordCount: monthRecords.length,
    };
  }

  async getCategoryStats(): Promise<CategoryStat[]> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const expenseRecords = this.records.filter(r => 
      r.type === 'expense' && new Date(r.recordDate) >= startOfMonth
    );

    const totalExpense = expenseRecords.reduce((sum, r) => sum + r.amount, 0);

    const categoryMap = new Map<string, { amount: number; count: number }>();
    expenseRecords.forEach(r => {
      const existing = categoryMap.get(r.category) || { amount: 0, count: 0 };
      categoryMap.set(r.category, {
        amount: existing.amount + r.amount,
        count: existing.count + 1,
      });
    });

    const categoryNames: { [key: string]: string } = {
      fuel: '油费',
      toll: '过路费',
      repair: '维修',
      food: '餐饮',
      other: '其他',
    };

    return Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        categoryName: categoryNames[category] || '其他',
        amount: data.amount,
        count: data.count,
        percentage: totalExpense > 0 ? (data.amount / totalExpense) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  async getMonthlyTrend(): Promise<MonthlyTrend[]> {
    const trends: MonthlyTrend[] = [];
    const now = new Date();

    for (let i = 4; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonthDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const monthRecords = this.records.filter(r => {
        const recordDate = new Date(r.recordDate);
        return recordDate >= monthDate && recordDate < nextMonthDate;
      });

      const income = monthRecords
        .filter(r => r.type === 'income')
        .reduce((sum, r) => sum + r.amount, 0);

      const expense = monthRecords
        .filter(r => r.type === 'expense')
        .reduce((sum, r) => sum + r.amount, 0);

      trends.push({
        month: `${monthDate.getMonth() + 1}月`,
        income,
        expense,
      });
    }

    return trends;
  }
}
