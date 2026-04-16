import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import { 
  TrendingUp, TrendingDown, Wallet, PiggyBank, Fuel, Route, 
  CircleDollarSign
} from 'lucide-react-taro';
import Taro from '@tarojs/taro';
import './index.css';

interface TodayStats {
  income: number;
  expense: number;
  balance: number;
  recordCount: number;
}

interface MonthStats {
  income: number;
  expense: number;
}

const IndexPage = () => {
  const [todayStats, setTodayStats] = useState<TodayStats>({
    income: 0,
    expense: 0,
    balance: 0,
    recordCount: 0
  });
  const [monthStats, setMonthStats] = useState<MonthStats>({
    income: 0,
    expense: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // 获取今日统计
      const todayRes = await Network.request({ url: '/api/records/stats/today' });
      if (todayRes.data?.code === 200) {
        setTodayStats(todayRes.data.data);
      }

      // 获取本月统计
      const monthRes = await Network.request({ url: '/api/records/stats/month' });
      if (monthRes.data?.code === 200) {
        setMonthStats(monthRes.data.data);
      }
    } catch {
      // 使用模拟数据展示
      setTodayStats({
        income: 3500,
        expense: 1200,
        balance: 2300,
        recordCount: 5
      });
      setMonthStats({
        income: 45000,
        expense: 18000
      });
    }
  };

  const formatMoney = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const goToAddRecord = (type: 'income' | 'expense') => {
    Taro.navigateTo({ url: `/pages/add-record/index?type=${type}` });
  };

  return (
    <View className="min-h-screen bg-background p-4">
      {/* 今日概览卡片 */}
      <Card className="mb-4 shadow-sm">
        <CardContent className="p-5">
          <View className="flex flex-col gap-4">
            <View className="flex items-center justify-between">
              <Text className="block text-lg font-semibold text-foreground">今日概览</Text>
              <Text className="block text-sm text-muted-foreground">
                {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}
              </Text>
            </View>

            <View className="flex justify-between gap-3">
              <View className="flex-1 bg-green-50 rounded-xl p-3 text-center">
                <TrendingUp size={24} color="#16a34a" className="mx-auto mb-1" />
                <Text className="block text-xs text-muted-foreground mb-1">收入</Text>
                <Text className="block text-lg font-bold text-primary">
                  ¥{formatMoney(todayStats.income)}
                </Text>
              </View>

              <View className="flex-1 bg-red-50 rounded-xl p-3 text-center">
                <TrendingDown size={24} color="#dc2626" className="mx-auto mb-1" />
                <Text className="block text-xs text-muted-foreground mb-1">支出</Text>
                <Text className="block text-lg font-bold text-destructive">
                  ¥{formatMoney(todayStats.expense)}
                </Text>
              </View>

              <View className="flex-1 bg-blue-50 rounded-xl p-3 text-center">
                <Wallet size={24} color="#2563eb" className="mx-auto mb-1" />
                <Text className="block text-xs text-muted-foreground mb-1">结余</Text>
                <Text className="block text-lg font-bold text-blue-600">
                  ¥{formatMoney(todayStats.balance)}
                </Text>
              </View>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 本月累计 */}
      <Card className="mb-4 shadow-sm">
        <CardContent className="p-5">
          <View className="flex flex-col gap-3">
            <Text className="block text-lg font-semibold text-foreground">本月累计</Text>

            <View className="flex justify-between items-center">
              <View className="flex items-center gap-2">
                <View className="w-2 h-2 rounded-full bg-primary" />
                <Text className="block text-sm text-muted-foreground">累计收入</Text>
              </View>
              <Text className="block text-base font-semibold text-primary">
                ¥{formatMoney(monthStats.income)}
              </Text>
            </View>

            <View className="flex justify-between items-center">
              <View className="flex items-center gap-2">
                <View className="w-2 h-2 rounded-full bg-destructive" />
                <Text className="block text-sm text-muted-foreground">累计支出</Text>
              </View>
              <Text className="block text-base font-semibold text-destructive">
                ¥{formatMoney(monthStats.expense)}
              </Text>
            </View>

            <View className="h-px bg-border my-1" />

            <View className="flex justify-between items-center">
              <Text className="block text-sm text-muted-foreground">本月净赚</Text>
              <Text className="block text-lg font-bold text-foreground">
                ¥{formatMoney(monthStats.income - monthStats.expense)}
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 快捷记账 */}
      <Card className="mb-4 shadow-sm">
        <CardContent className="p-5">
          <View className="flex flex-col gap-4">
            <Text className="block text-lg font-semibold text-foreground">快捷记账</Text>

            <View className="flex gap-3">
              <Button
                className="flex-1 bg-primary hover:bg-primary text-primary-foreground"
                onClick={() => goToAddRecord('income')}
              >
                <TrendingUp size={18} color="#ffffff" className="mr-1" />
                <Text className="block">记收入</Text>
              </Button>

              <Button
                className="flex-1 bg-destructive hover:bg-destructive text-destructive-foreground"
                onClick={() => goToAddRecord('expense')}
              >
                <TrendingDown size={18} color="#ffffff" className="mr-1" />
                <Text className="block">记支出</Text>
              </Button>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 常见支出分类 */}
      <Card className="mb-4 shadow-sm">
        <CardContent className="p-5">
          <View className="flex flex-col gap-4">
            <Text className="block text-lg font-semibold text-foreground">常用支出</Text>

            <View className="flex flex-wrap gap-3">
              <View
                className="flex flex-col items-center gap-1 bg-muted rounded-xl p-3 w-[calc(25%-9px)]"
                onClick={() => goToAddRecord('expense')}
              >
                <Fuel size={24} color="#f97316" />
                <Text className="block text-xs text-muted-foreground">油费</Text>
              </View>

              <View
                className="flex flex-col items-center gap-1 bg-muted rounded-xl p-3 w-[calc(25%-9px)]"
                onClick={() => goToAddRecord('expense')}
              >
                <Route size={24} color="#8b5cf6" />
                <Text className="block text-xs text-muted-foreground">过路费</Text>
              </View>

              <View
                className="flex flex-col items-center gap-1 bg-muted rounded-xl p-3 w-[calc(25%-9px)]"
                onClick={() => goToAddRecord('expense')}
              >
                <PiggyBank size={24} color="#ec4899" />
                <Text className="block text-xs text-muted-foreground">维修</Text>
              </View>

              <View
                className="flex flex-col items-center gap-1 bg-muted rounded-xl p-3 w-[calc(25%-9px)]"
                onClick={() => goToAddRecord('expense')}
              >
                <CircleDollarSign size={24} color="#64748b" />
                <Text className="block text-xs text-muted-foreground">其他</Text>
              </View>
            </View>
          </View>
        </CardContent>
      </Card>
    </View>
  );
};

export default IndexPage;
