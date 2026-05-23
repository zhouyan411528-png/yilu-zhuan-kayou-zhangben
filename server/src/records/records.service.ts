import { Injectable } from '@nestjs/common';
import { CreateRecordDto, QueryRecordsDto } from './dto';

export interface RecordItem {
  id: number;
  type: 'income' | 'expense' | 'order';
  amount: number;
  category: string;
  categoryName: string;
  remark: string;
  recordDate: string;
  createdAt: string;
  truckId?: string;
  truckPlateNumber?: string;
  userId?: string;
  income?: number;
  fuelCost?: number;
  tollCost?: number;
  repairCost?: number;
  fineCost?: number;
  otherCost?: number;
  startCity?: string;
  endCity?: string;
  mileage?: number;
  profit?: number;
  profitRate?: number;
  profitPerKm?: number;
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

export interface TruckItem {
  id: string;
  plateNumber: string;
}

@Injectable()
export class RecordsService {
  // 模拟数据存储
  private records: RecordItem[] = [];
  private idCounter = 1;
  private trucks: TruckItem[] = [
    { id: '1', plateNumber: '京A12345' },
    { id: '2', plateNumber: '冀B67890' },
    { id: '3', plateNumber: '津C11111' },
  ];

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

    const truckPlates: { [key: string]: string } = {
      '1': '京A12345',
      '2': '冀B67890',
      '3': '津C11111',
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

      // 随机分配车辆
      const truckKeys = Object.keys(truckPlates);
      const truckId = truckKeys[Math.floor(Math.random() * truckKeys.length)];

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
        truckId,
        truckPlateNumber: truckPlates[truckId],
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

    const isProfitOrder = typeof createRecordDto.income === 'number';
    const cost = (createRecordDto.fuelCost || 0) + (createRecordDto.tollCost || 0) + (createRecordDto.repairCost || 0) + (createRecordDto.fineCost || 0) + (createRecordDto.otherCost || 0);
    const profit = typeof createRecordDto.profit === 'number' ? createRecordDto.profit : (createRecordDto.income || 0) - cost;
    const profitRate = createRecordDto.profitRate ?? ((createRecordDto.income || 0) > 0 ? profit / (createRecordDto.income || 1) : 0);
    const profitPerKm = createRecordDto.profitPerKm ?? (createRecordDto.mileage ? profit / createRecordDto.mileage : 0);

    const record: RecordItem = {
      id: this.idCounter++,
      type: isProfitOrder ? 'order' : (createRecordDto.type || 'income'),
      amount: createRecordDto.amount || createRecordDto.income || 0,
      category: createRecordDto.category || 'freight',
      categoryName: isProfitOrder ? '运单利润' : categoryNames[createRecordDto.category || 'other'] || '其他',
      remark: createRecordDto.remark || '',
      recordDate: createRecordDto.recordDate || createRecordDto.createdAt || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      truckId: createRecordDto.truckId,
      truckPlateNumber: createRecordDto.truckPlateNumber,
      userId: createRecordDto.userId,
      income: createRecordDto.income,
      fuelCost: createRecordDto.fuelCost,
      tollCost: createRecordDto.tollCost,
      repairCost: createRecordDto.repairCost,
      fineCost: createRecordDto.fineCost,
      otherCost: createRecordDto.otherCost,
      startCity: createRecordDto.startCity,
      endCity: createRecordDto.endCity,
      mileage: createRecordDto.mileage,
      profit,
      profitRate,
      profitPerKm,
    };

    this.records.unshift(record);
    return record;
  }

  async findAll(query: QueryRecordsDto): Promise<{ records: RecordItem[]; total: number }> {
    let filtered = [...this.records];

    // 按车辆筛选
    if (query.truckId && query.truckId !== 'all') {
      filtered = filtered.filter(r => r.truckId === query.truckId);
    }

    // 按类型筛选
    if (query.type) {
      filtered = filtered.filter(r => r.type === query.type);
    }

    // 按关键词搜索
    if (query.keyword) {
      const keyword = query.keyword.toLowerCase();
      filtered = filtered.filter(r => 
        r.categoryName.toLowerCase().includes(keyword) ||
        r.remark.toLowerCase().includes(keyword) ||
        (r.truckPlateNumber && r.truckPlateNumber.toLowerCase().includes(keyword))
      );
    }

    // 按时间倒序
    filtered.sort((a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime());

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

  async delete(id: number): Promise<boolean> {
    const index = this.records.findIndex(r => r.id === id);
    if (index !== -1) {
      this.records.splice(index, 1);
      return true;
    }
    return false;
  }

  private filterByTruck(records: RecordItem[], truckId?: string): RecordItem[] {
    if (!truckId || truckId === 'all') {
      return records;
    }
    return records.filter(r => r.truckId === truckId);
  }

  async getTodayStats(truckId?: string): Promise<TodayStats> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const allRecords = this.filterByTruck(this.records, truckId);
    const todayRecords = allRecords.filter(r => 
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

  async getMonthStats(truckId?: string): Promise<MonthStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allRecords = this.filterByTruck(this.records, truckId);
    const monthRecords = allRecords.filter(r => 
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

  async getCategoryStats(truckId?: string): Promise<CategoryStat[]> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allRecords = this.filterByTruck(this.records, truckId);
    const expenseRecords = allRecords.filter(r => 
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

  async getMonthlyTrend(truckId?: string): Promise<MonthlyTrend[]> {
    const trends: MonthlyTrend[] = [];
    const now = new Date();

    for (let i = 4; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonthDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const allRecords = this.filterByTruck(this.records, truckId);
      const monthRecords = allRecords.filter(r => {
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

  async getTrucks(): Promise<TruckItem[]> {
    return this.trucks;
  }
}
