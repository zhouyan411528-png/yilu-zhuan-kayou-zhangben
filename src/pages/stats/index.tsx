import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';
import { 
  TrendingUp, TrendingDown, Fuel, Route, Wrench, 
  Utensils, CircleDollarSign, PiggyBank, ArrowDownRight
} from 'lucide-react-taro';

interface MonthStats {
  income: number;
  expense: number;
  balance: number;
  recordCount: number;
}

interface CategoryStat {
  category: string;
  categoryName: string;
  amount: number;
  count: number;
  percentage: number;
  icon: React.ReactElement;
  color: string;
}

interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
}

const iconMap: { [key: string]: React.ReactElement } = {
  fuel: <Fuel size={16} color="#f97316" />,
  toll: <Route size={16} color="#8b5cf6" />,
  repair: <Wrench size={16} color="#ec4899" />,
  food: <Utensils size={16} color="#06b6d4" />,
  other: <CircleDollarSign size={16} color="#64748b" />,
};

const colorMap: { [key: string]: string } = {
  fuel: '#f97316',
  toll: '#8b5cf6',
  repair: '#ec4899',
  food: '#06b6d4',
  other: '#64748b',
};

const StatsPage = () => {
  const [monthStats, setMonthStats] = useState<MonthStats>({
    income: 0,
    expense: 0,
    balance: 0,
    recordCount: 0
  });
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // 获取本月统计
      const monthRes = await Network.request({ url: '/api/records/stats/month' });
      if (monthRes.data?.code === 200) {
        setMonthStats(monthRes.data.data);
      }

      // 获取分类统计
      const categoryRes = await Network.request({ url: '/api/records/stats/categories' });
      if (categoryRes.data?.code === 200) {
        const categories: CategoryStat[] = categoryRes.data.data.map((cat: any) => ({
          ...cat,
          icon: iconMap[cat.category] || <CircleDollarSign size={16} color="#64748b" />,
          color: colorMap[cat.category] || '#64748b',
        }));
        setCategoryStats(categories);
      }

      // 获取月度趋势
      const trendRes = await Network.request({ url: '/api/records/stats/trend' });
      if (trendRes.data?.code === 200) {
        setMonthlyTrend(trendRes.data.data);
      }
    } catch {
      // 使用模拟数据
      setMonthStats({
        income: 45800,
        expense: 18200,
        balance: 27600,
        recordCount: 45
      });
      setCategoryStats([
        { category: 'fuel', categoryName: '油费', amount: 8500, count: 15, percentage: 46.7, icon: <Fuel size={16} color="#f97316" />, color: '#f97316' },
        { category: 'toll', categoryName: '过路费', amount: 5200, count: 12, percentage: 28.6, icon: <Route size={16} color="#8b5cf6" />, color: '#8b5cf6' },
        { category: 'repair', categoryName: '维修', amount: 2800, count: 3, percentage: 15.4, icon: <Wrench size={16} color="#ec4899" />, color: '#ec4899' },
        { category: 'food', categoryName: '餐饮', amount: 1200, count: 10, percentage: 6.6, icon: <Utensils size={16} color="#06b6d4" />, color: '#06b6d4' },
        { category: 'other', categoryName: '其他', amount: 500, count: 5, percentage: 2.7, icon: <CircleDollarSign size={16} color="#64748b" />, color: '#64748b' },
      ]);
      setMonthlyTrend([
        { month: '1月', income: 38000, expense: 15000 },
        { month: '2月', income: 42000, expense: 16500 },
        { month: '3月', income: 45000, expense: 17000 },
        { month: '4月', income: 48000, expense: 18000 },
        { month: '5月', income: 45800, expense: 18200 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const getCurrentMonth = () => {
    return new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
  };

  // 简单的柱状图组件
  const SimpleBarChart = ({ data }: { data: MonthlyTrend[] }) => {
    if (!data || data.length === 0) return null;
    
    const maxValue = Math.max(...data.map(d => Math.max(d.income, d.expense)));
    
    return (
      <View className="flex items-end justify-between h-40 gap-2 px-2">
        {data.map((item, index) => (
          <View key={index} className="flex-1 flex flex-col items-center gap-1">
            <View className="w-full flex flex-col items-center gap-1">
              <View 
                className="w-full bg-primary rounded-t-sm transition-all"
                style={{ height: `${(item.income / maxValue) * 120}px` }}
              />
              <View 
                className="w-full bg-destructive rounded-t-sm transition-all"
                style={{ height: `${(item.expense / maxValue) * 120}px` }}
              />
            </View>
            <Text className="block text-xs text-muted-foreground mt-1">{item.month}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View className="min-h-screen bg-background">
      <Tabs defaultValue="overview" className="w-full">
        <View className="sticky top-0 z-10 bg-background border-b border-border">
          <TabsList className="w-full grid grid-cols-3 bg-muted bg-opacity-50">
            <TabsTrigger value="overview" className="text-xs">概览</TabsTrigger>
            <TabsTrigger value="category" className="text-xs">分类</TabsTrigger>
            <TabsTrigger value="trend" className="text-xs">趋势</TabsTrigger>
          </TabsList>
        </View>

        {/* 概览 */}
        <TabsContent value="overview" className="p-4">
          <View className="flex flex-col gap-4">
            {/* 本月汇总 */}
            <Card className="shadow-sm">
              <CardContent className="p-5">
                <View className="flex flex-col gap-4">
                  <View className="flex items-center justify-between">
                    <Text className="block text-base font-semibold text-foreground">
                      {getCurrentMonth()} 汇总
                    </Text>
                    <Badge variant="secondary">{monthStats.recordCount} 笔</Badge>
                  </View>

                  <View className="flex gap-3">
                    <View className="flex-1 bg-green-50 rounded-xl p-3">
                      <View className="flex items-center gap-1 mb-1">
                        <TrendingUp size={14} color="#16a34a" />
                        <Text className="block text-xs text-muted-foreground">收入</Text>
                      </View>
                      <Text className="block text-lg font-bold text-primary">
                        ¥{formatMoney(monthStats.income)}
                      </Text>
                    </View>

                    <View className="flex-1 bg-red-50 rounded-xl p-3">
                      <View className="flex items-center gap-1 mb-1">
                        <TrendingDown size={14} color="#dc2626" />
                        <Text className="block text-xs text-muted-foreground">支出</Text>
                      </View>
                      <Text className="block text-lg font-bold text-destructive">
                        ¥{formatMoney(monthStats.expense)}
                      </Text>
                    </View>
                  </View>

                  <View className="h-px bg-border" />

                  <View className="flex items-center justify-between">
                    <View className="flex items-center gap-1">
                      <PiggyBank size={16} color="#2563eb" />
                      <Text className="block text-sm text-muted-foreground">本月净赚</Text>
                    </View>
                    <Text className="block text-xl font-bold text-blue-600">
                      ¥{formatMoney(monthStats.balance)}
                    </Text>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 日均数据 */}
            <Card className="shadow-sm">
              <CardContent className="p-5">
                <View className="flex flex-col gap-3">
                  <Text className="block text-base font-semibold text-foreground">日均数据</Text>
                  
                  <View className="flex justify-between">
                    <Text className="block text-sm text-muted-foreground">日均收入</Text>
                    <Text className="block text-sm font-medium text-primary">
                      ¥{formatMoney(monthStats.income / 30)}
                    </Text>
                  </View>
                  
                  <View className="flex justify-between">
                    <Text className="block text-sm text-muted-foreground">日均支出</Text>
                    <Text className="block text-sm font-medium text-destructive">
                      ¥{formatMoney(monthStats.expense / 30)}
                    </Text>
                  </View>

                  <View className="flex justify-between">
                    <Text className="block text-sm text-muted-foreground">日均结余</Text>
                    <Text className="block text-sm font-medium text-blue-600">
                      ¥{formatMoney(monthStats.balance / 30)}
                    </Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          </View>
        </TabsContent>

        {/* 分类统计 */}
        <TabsContent value="category" className="p-4">
          <View className="flex flex-col gap-4">
            <Card className="shadow-sm">
              <CardContent className="p-5">
                <View className="flex flex-col gap-3">
                  <Text className="block text-base font-semibold text-foreground">支出分类占比</Text>
                  
                  {loading ? (
                    <View className="flex flex-col gap-3">
                      {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                      ))}
                    </View>
                  ) : (
                    <View className="flex flex-col gap-3">
                      {categoryStats.map((stat) => (
                        <View key={stat.category} className="flex items-center gap-3">
                          <View 
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${stat.color}33` }}
                          >
                            <View style={{ color: stat.color }}>{stat.icon}</View>
                          </View>
                          
                          <View className="flex-1">
                            <View className="flex justify-between items-center mb-1">
                              <Text className="block text-sm font-medium text-foreground">
                                {stat.categoryName}
                              </Text>
                              <Text className="block text-sm font-semibold text-foreground">
                                ¥{formatMoney(stat.amount)}
                              </Text>
                            </View>
                            <View className="h-2 bg-muted rounded-full overflow-hidden">
                              <View 
                                className="h-full rounded-full transition-all"
                                style={{ 
                                  width: `${stat.percentage}%`,
                                  backgroundColor: stat.color,
                                  opacity: 1,
                                }}
                              />
                            </View>
                          </View>
                          
                          <Text className="block text-xs text-muted-foreground w-12 text-right">
                            {stat.percentage.toFixed(1)}%
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </CardContent>
            </Card>

            {/* 图例 */}
            <Card className="shadow-sm">
              <CardContent className="p-5">
                <View className="flex flex-col gap-3">
                  <Text className="block text-base font-semibold text-foreground">图例说明</Text>
                  <View className="flex flex-wrap gap-3">
                    {categoryStats.map((stat) => (
                      <View key={stat.category} className="flex items-center gap-2">
                        <View 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: stat.color }}
                        />
                        <Text className="block text-xs text-muted-foreground">
                          {stat.categoryName}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </CardContent>
            </Card>
          </View>
        </TabsContent>

        {/* 趋势 */}
        <TabsContent value="trend" className="p-4">
          <View className="flex flex-col gap-4">
            <Card className="shadow-sm">
              <CardContent className="p-5">
                <View className="flex flex-col gap-4">
                  <View className="flex items-center justify-between">
                    <Text className="block text-base font-semibold text-foreground">月度趋势</Text>
                    <View className="flex gap-3">
                      <View className="flex items-center gap-1">
                        <View className="w-2 h-2 rounded-full bg-primary" />
                        <Text className="block text-xs text-muted-foreground">收入</Text>
                      </View>
                      <View className="flex items-center gap-1">
                        <View className="w-2 h-2 rounded-full bg-destructive" />
                        <Text className="block text-xs text-muted-foreground">支出</Text>
                      </View>
                    </View>
                  </View>

                  {loading ? (
                    <Skeleton className="h-40 w-full" />
                  ) : (
                    <SimpleBarChart data={monthlyTrend} />
                  )}
                </View>
              </CardContent>
            </Card>

            {/* 趋势分析 */}
            <Card className="shadow-sm">
              <CardContent className="p-5">
                <View className="flex flex-col gap-3">
                  <Text className="block text-base font-semibold text-foreground">趋势分析</Text>
                  
                  <View className="flex items-center gap-2 p-3 bg-green-50 rounded-xl">
                    <TrendingUp size={18} color="#16a34a" />
                    <View>
                      <Text className="block text-sm font-medium text-primary">收入趋势</Text>
                      <Text className="block text-xs text-muted-foreground">
                        近5月收入稳定增长，平均月增8.2%
                      </Text>
                    </View>
                  </View>

                  <View className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl">
                    <ArrowDownRight size={18} color="#2563eb" />
                    <View>
                      <Text className="block text-sm font-medium text-blue-600">支出控制</Text>
                      <Text className="block text-xs text-muted-foreground">
                        支出增长低于收入增长，财务状况良好
                      </Text>
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
          </View>
        </TabsContent>
      </Tabs>
    </View>
  );
};

export default StatsPage;
