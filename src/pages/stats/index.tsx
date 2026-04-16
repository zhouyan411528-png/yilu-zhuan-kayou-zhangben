import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';

// 使用简化的饼图和柱状图实现
interface PeriodData {
  income: number;
  expense: number;
  profit: number;
  recordCount: number;
  totalMileage: number;
  avgProfitPerKm: number;
  avgProfitPerOrder: number;
}

interface CostBreakdown {
  fuel: number;
  toll: number;
  rental: number;
  other: number;
}

interface TrendItem {
  date: string;
  income: number;
  expense: number;
  profit: number;
}

type TimeRange = 'today' | 'yesterday' | 'thisMonth' | 'lastMonth' | 'thisYear';

const timeRanges = [
  { key: 'today', label: '今日' },
  { key: 'yesterday', label: '昨日' },
  { key: 'thisMonth', label: '本月' },
  { key: 'lastMonth', label: '上月' },
  { key: 'thisYear', label: '全年' },
];

// 简化的饼图组件
const PieChart = ({ data }: { data: { name: string; value: number; color: string }[] }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return null;

  return (
    <View className="flex items-center gap-4">
      <View className="relative">
        <View className="w-44 h-44 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
          {data.map((item, index) => {
            if (item.value === 0) return null;
            const percentage = item.value / total;
            const sweepAngle = percentage * 360;
            
            // 简化：使用渐变色块表示
            return (
              <View
                key={index}
                className="absolute"
                style={{
                  width: '100%',
                  height: '100%',
                  background: `conic-gradient(${item.color} 0deg ${sweepAngle}deg, transparent ${sweepAngle}deg)`,
                }}
              />
            );
          })}
          <View className="w-24 h-24 rounded-full bg-white z-10 flex items-center justify-center">
            <Text className="block text-sm text-gray-600">成本</Text>
            <Text className="block text-lg text-gray-800">¥{total.toFixed(0)}</Text>
          </View>
        </View>
      </View>
      <View className="flex-1">
        {data.map((item, index) => (
          <View key={index} className="flex items-center justify-between py-1">
            <View className="flex items-center gap-2">
              <View className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
              <Text className="block text-xs text-gray-600">{item.name}</Text>
            </View>
            <Text className="block text-xs text-gray-800">¥{item.value.toFixed(0)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// 简化的柱状图组件
const BarChart = ({ data }: { data: TrendItem[] }) => {
  if (data.length === 0) return (
    <View className="h-40 flex items-center justify-center">
      <Text className="block text-sm text-gray-400">暂无数据</Text>
    </View>
  );

  const maxValue = Math.max(...data.map(d => Math.max(d.income, Math.abs(d.profit))));

  return (
    <View className="h-44 flex items-end justify-between gap-1 px-2">
      {data.map((item, index) => (
        <View key={index} className="flex-1 flex flex-col items-center gap-1">
          <View className="w-full flex flex-col-reverse items-center gap-0.5">
            <View 
              className="w-full bg-green-500 rounded-t-sm"
              style={{ height: `${(item.income / maxValue) * 100}px` }}
            />
            <View 
              className="w-full bg-red-400 rounded-t-sm"
              style={{ height: `${(Math.abs(item.profit) / maxValue) * 60}px` }}
            />
          </View>
          <Text className="block text-xs text-gray-400">{item.date}</Text>
        </View>
      ))}
    </View>
  );
};

const StatsPage = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('thisMonth');
  const [trendType, setTrendType] = useState<'day' | 'month'>('month');
  const [periodData, setPeriodData] = useState<PeriodData>({
    income: 0,
    expense: 0,
    profit: 0,
    recordCount: 0,
    totalMileage: 0,
    avgProfitPerKm: 0,
    avgProfitPerOrder: 0,
  });
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown>({
    fuel: 0,
    toll: 0,
    rental: 0,
    other: 0,
  });
  const [trendData, setTrendData] = useState<TrendItem[]>([]);

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

  const fetchStats = async () => {
    // 模拟数据
    const mockData: Record<TimeRange, PeriodData> = {
      today: { income: 2800, expense: 1200, profit: 1600, recordCount: 3, totalMileage: 450, avgProfitPerKm: 3.56, avgProfitPerOrder: 533.33 },
      yesterday: { income: 3500, expense: 1500, profit: 2000, recordCount: 4, totalMileage: 520, avgProfitPerKm: 3.85, avgProfitPerOrder: 500.00 },
      thisMonth: { income: 45800, expense: 18200, profit: 27600, recordCount: 45, totalMileage: 6800, avgProfitPerKm: 4.06, avgProfitPerOrder: 613.33 },
      lastMonth: { income: 42000, expense: 16800, profit: 25200, recordCount: 42, totalMileage: 6500, avgProfitPerKm: 3.88, avgProfitPerOrder: 600.00 },
      thisYear: { income: 285000, expense: 112000, profit: 173000, recordCount: 285, totalMileage: 42000, avgProfitPerKm: 4.12, avgProfitPerOrder: 607.02 },
    };

    const mockCost: Record<TimeRange, CostBreakdown> = {
      today: { fuel: 600, toll: 400, rental: 0, other: 200 },
      yesterday: { fuel: 750, toll: 500, rental: 0, other: 250 },
      thisMonth: { fuel: 8500, toll: 5200, rental: 2800, other: 1700 },
      lastMonth: { fuel: 7800, toll: 4800, rental: 2600, other: 1600 },
      thisYear: { fuel: 52000, toll: 32000, rental: 16800, other: 11200 },
    };

    const mockTrend: Record<TimeRange, TrendItem[]> = {
      today: [{ date: '8:00', income: 1000, expense: 400, profit: 600 }, { date: '12:00', income: 1800, expense: 800, profit: 1000 }, { date: '18:00', income: 2800, expense: 1200, profit: 1600 }],
      yesterday: [{ date: '8:00', income: 1200, expense: 500, profit: 700 }, { date: '12:00', income: 2200, expense: 900, profit: 1300 }, { date: '18:00', income: 3500, expense: 1500, profit: 2000 }],
      thisMonth: [{ date: '1月', income: 8500, expense: 3400, profit: 5100 }, { date: '2月', income: 9200, expense: 3600, profit: 5600 }, { date: '3月', income: 9800, expense: 3800, profit: 6000 }, { date: '4月', income: 9100, expense: 3700, profit: 5400 }, { date: '5月', income: 9200, expense: 3700, profit: 5500 }],
      lastMonth: [{ date: '1周', income: 10000, expense: 4000, profit: 6000 }, { date: '2周', income: 10500, expense: 4200, profit: 6300 }, { date: '3周', income: 10800, expense: 4300, profit: 6500 }, { date: '4周', income: 10700, expense: 4300, profit: 6400 }],
      thisYear: [{ date: '1月', income: 42000, expense: 16800, profit: 25200 }, { date: '2月', income: 45000, expense: 18000, profit: 27000 }, { date: '3月', income: 48000, expense: 19200, profit: 28800 }, { date: '4月', income: 46000, expense: 18400, profit: 27600 }, { date: '5月', income: 45800, expense: 18200, profit: 27600 }, { date: '6月', income: 48200, expense: 19200, profit: 29000 }],
    };

    setPeriodData(mockData[timeRange]);
    setCostBreakdown(mockCost[timeRange]);
    setTrendData(mockTrend[timeRange]);
  };

  const pieData = [
    { name: '油费', value: costBreakdown.fuel, color: '#f97316' },
    { name: '过路费', value: costBreakdown.toll, color: '#3b82f6' },
    { name: '租车', value: costBreakdown.rental, color: '#ec4899' },
    { name: '其他', value: costBreakdown.other, color: '#64748b' },
  ];

  return (
    <View className="min-h-screen bg-gray-50 pb-6">
      {/* 顶部 */}
      <View className="px-4 py-4" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg">统计</Text>
      </View>

      {/* 时间筛选 */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="flex gap-2 overflow-x-auto">
          {timeRanges.map((range) => (
            <View
              key={range.key}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${
                timeRange === range.key
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
              onClick={() => setTimeRange(range.key as TimeRange)}
            >
              <Text className="block">{range.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 主要指标 */}
      <View className="px-4 mt-4">
        <View className="grid grid-cols-2 gap-3">
          <Card className="rounded-xl">
            <CardContent className="p-3">
              <Text className="block text-xs text-gray-500 mb-1">总收入</Text>
              <Text className="block text-xl text-green-600">¥{periodData.income.toLocaleString()}</Text>
            </CardContent>
          </Card>
          <Card className="rounded-xl">
            <CardContent className="p-3">
              <Text className="block text-xs text-gray-500 mb-1">总支出</Text>
              <Text className="block text-xl text-red-500">¥{periodData.expense.toLocaleString()}</Text>
            </CardContent>
          </Card>
          <Card className="rounded-xl">
            <CardContent className="p-3">
              <Text className="block text-xs text-gray-500 mb-1">总利润</Text>
              <Text className={`block text-xl ${periodData.profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                ¥{periodData.profit.toLocaleString()}
              </Text>
            </CardContent>
          </Card>
          <Card className="rounded-xl">
            <CardContent className="p-3">
              <Text className="block text-xs text-gray-500 mb-1">运单次数</Text>
              <Text className="block text-xl text-gray-800">{periodData.recordCount}</Text>
            </CardContent>
          </Card>
        </View>
      </View>

      {/* 平均指标 */}
      <View className="px-4 mt-3">
        <Card className="rounded-xl">
          <CardContent className="p-4">
            <View className="flex justify-between">
              <View className="flex-1 text-center border-r border-gray-100">
                <Text className="block text-xs text-gray-500 mb-1">每公里利润</Text>
                <Text className={`block text-lg ${periodData.avgProfitPerKm >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  ¥{periodData.avgProfitPerKm.toFixed(2)}
                </Text>
              </View>
              <View className="flex-1 text-center">
                <Text className="block text-xs text-gray-500 mb-1">平均每单利润</Text>
                <Text className={`block text-lg ${periodData.avgProfitPerOrder >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  ¥{periodData.avgProfitPerOrder.toFixed(2)}
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 成本结构饼图 */}
      <View className="px-4 mt-4">
        <Card className="rounded-xl">
          <CardContent className="p-4">
            <Text className="block text-base text-gray-800 mb-4">成本结构</Text>
            <PieChart data={pieData} />
          </CardContent>
        </Card>
      </View>

      {/* 利润趋势 */}
      <View className="px-4 mt-4">
        <Card className="rounded-xl">
          <CardContent className="p-4">
            <View className="flex items-center justify-between mb-4">
              <Text className="block text-base text-gray-800">利润趋势</Text>
              <View className="flex gap-2">
                <View 
                  className={`px-3 py-1 rounded-full text-xs ${
                    trendType === 'day' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                  onClick={() => setTrendType('day')}
                >
                  <Text className="block">按天</Text>
                </View>
                <View 
                  className={`px-3 py-1 rounded-full text-xs ${
                    trendType === 'month' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                  onClick={() => setTrendType('month')}
                >
                  <Text className="block">按月</Text>
                </View>
              </View>
            </View>
            <BarChart data={trendData} />
            <View className="flex justify-center gap-6 mt-3">
              <View className="flex items-center gap-2">
                <View className="w-3 h-3 rounded-sm bg-green-500" />
                <Text className="block text-xs text-gray-500">收入</Text>
              </View>
              <View className="flex items-center gap-2">
                <View className="w-3 h-3 rounded-sm bg-red-400" />
                <Text className="block text-xs text-gray-500">利润</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>
    </View>
  );
};

export default StatsPage;
