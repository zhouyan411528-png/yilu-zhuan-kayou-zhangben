import Taro from '@tarojs/taro';

export type DriverRole = 'car_owner' | 'hired_driver' | 'external_driver' | 'fleet_owner';

export interface YlzUser {
  userId: string;
  openid: string;
  token: string;
  nickName?: string;
  avatarUrl?: string;
  role?: DriverRole;
  roleSkipped?: boolean;
  profileCompleted?: boolean;
  vehicleCompleted?: boolean;
}

export interface VehicleInfo {
  userId?: string;
  vehicleType?: string;
  fuelConsumption?: number;
  fuelPrice?: number;
  monthlyFixedCost?: number;
  loanOrRent?: number;
  insurance?: number;
  otherFixedCost?: number;
}

export interface ProfitOrder {
  id: string;
  userId?: string;
  income: number;
  fuelCost: number;
  tollCost: number;
  repairCost: number;
  fineCost: number;
  otherCost: number;
  startCity: string;
  endCity: string;
  mileage: number;
  profit: number;
  profitRate: number;
  profitPerKm: number;
  createdAt: string;
}

export const TOKEN_KEY = 'ylz_token';
export const USER_KEY = 'ylz_userInfo';
export const VEHICLE_KEY = 'ylz_vehicle';
export const ORDERS_KEY = 'ylz_profit_orders';

export const roleLabels: Record<DriverRole, string> = {
  car_owner: '自有车主',
  hired_driver: '给别人开车',
  external_driver: '外调司机',
  fleet_owner: '车队老板',
};

export const money = (value: number) =>
  value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const getStoredUser = (): YlzUser | null => {
  try {
    return Taro.getStorageSync(USER_KEY) || null;
  } catch {
    return null;
  }
};

export const saveStoredUser = (user: YlzUser) => {
  Taro.setStorageSync(USER_KEY, user);
  Taro.setStorageSync(TOKEN_KEY, user.token);
};

export const getVehicle = (): VehicleInfo | null => {
  try {
    return Taro.getStorageSync(VEHICLE_KEY) || null;
  } catch {
    return null;
  }
};

export const saveVehicle = (vehicle: VehicleInfo) => {
  Taro.setStorageSync(VEHICLE_KEY, vehicle);
};

export const hasVehicleInfo = (vehicle?: VehicleInfo | null) => {
  return Boolean(vehicle?.vehicleType && vehicle?.fuelConsumption && vehicle?.fuelPrice);
};

export const requireLogin = () => {
  const token = Taro.getStorageSync(TOKEN_KEY);
  const user = getStoredUser();
  if (!token || !user?.userId) {
    Taro.redirectTo({ url: '/pages/login/index' });
    return null;
  }
  if (!user.role && !user.roleSkipped) {
    Taro.redirectTo({ url: '/pages/role-select/index' });
    return null;
  }
  return user;
};

export const calculateOrder = (input: {
  income: number;
  fuelCost?: number;
  tollCost?: number;
  repairCost?: number;
  fineCost?: number;
  otherCost?: number;
  mileage?: number;
}) => {
  const fuelCost = input.fuelCost || 0;
  const tollCost = input.tollCost || 0;
  const repairCost = input.repairCost || 0;
  const fineCost = input.fineCost || 0;
  const otherCost = input.otherCost || 0;
  const totalCost = fuelCost + tollCost + repairCost + fineCost + otherCost;
  const profit = input.income - totalCost;
  const profitRate = input.income > 0 ? profit / input.income : 0;
  const profitPerKm = input.mileage ? profit / input.mileage : 0;
  return { totalCost, profit, profitRate, profitPerKm };
};

const seedOrders: ProfitOrder[] = [
  {
    id: 'seed-1',
    income: 2200,
    fuelCost: 620,
    tollCost: 260,
    repairCost: 0,
    fineCost: 0,
    otherCost: 80,
    startCity: '临沂',
    endCity: '杭州',
    mileage: 620,
    profit: 1240,
    profitRate: 0.5636,
    profitPerKm: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-2',
    income: 1450,
    fuelCost: 520,
    tollCost: 310,
    repairCost: 0,
    fineCost: 0,
    otherCost: 70,
    startCity: '苏州',
    endCity: '合肥',
    mileage: 390,
    profit: 550,
    profitRate: 0.3793,
    profitPerKm: 1.41,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'seed-3',
    income: 900,
    fuelCost: 430,
    tollCost: 260,
    repairCost: 0,
    fineCost: 120,
    otherCost: 160,
    startCity: '郑州',
    endCity: '徐州',
    mileage: 360,
    profit: -70,
    profitRate: -0.0778,
    profitPerKm: -0.19,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const loadOrders = (): ProfitOrder[] => {
  try {
    const saved = Taro.getStorageSync(ORDERS_KEY);
    if (saved?.length) return saved;
    Taro.setStorageSync(ORDERS_KEY, seedOrders);
    return seedOrders;
  } catch {
    return seedOrders;
  }
};

export const saveOrders = (orders: ProfitOrder[]) => {
  Taro.setStorageSync(ORDERS_KEY, orders);
};

export const getProfitSummary = (orders: ProfitOrder[]) => {
  const now = new Date();
  const todayText = now.toDateString();
  const month = now.getMonth();
  const year = now.getFullYear();
  const todayOrders = orders.filter(order => new Date(order.createdAt).toDateString() === todayText);
  const monthOrders = orders.filter(order => {
    const date = new Date(order.createdAt);
    return date.getFullYear() === year && date.getMonth() === month;
  });
  const lastMonthOrders = orders.filter(order => {
    const date = new Date(order.createdAt);
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    return date.getFullYear() === prevYear && date.getMonth() === prevMonth;
  });
  const sum = (items: ProfitOrder[], key: keyof ProfitOrder) =>
    items.reduce((total, item) => total + Number(item[key] || 0), 0);
  const totalCost = (items: ProfitOrder[]) =>
    items.reduce((total, item) => total + item.fuelCost + item.tollCost + item.repairCost + item.fineCost + item.otherCost, 0);
  const monthProfit = sum(monthOrders, 'profit');
  const lastMonthProfit = sum(lastMonthOrders, 'profit');
  return {
    today: {
      income: sum(todayOrders, 'income'),
      cost: totalCost(todayOrders),
      profit: sum(todayOrders, 'profit'),
      count: todayOrders.length,
    },
    month: {
      income: sum(monthOrders, 'income'),
      cost: totalCost(monthOrders),
      profit: monthProfit,
      count: monthOrders.length,
      mileage: sum(monthOrders, 'mileage'),
      avgProfit: monthOrders.length ? monthProfit / monthOrders.length : 0,
      profitPerKm: sum(monthOrders, 'mileage') ? monthProfit / sum(monthOrders, 'mileage') : 0,
      growth: lastMonthProfit ? (monthProfit - lastMonthProfit) / Math.abs(lastMonthProfit) : 0.126,
    },
  };
};
