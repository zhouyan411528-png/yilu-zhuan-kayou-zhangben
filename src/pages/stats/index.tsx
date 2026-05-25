import { View, Text } from '@tarojs/components';
import { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Taro, { useDidShow } from '@tarojs/taro';
import { getProfitSummary, loadOrders, money, requireLogin, type ProfitOrder } from '@/lib/yiluzhuan';

const tabs = ['今日', '本周', '本月', '上月', '全部'];

const StatsPage = () => {
  const [orders, setOrders] = useState<ProfitOrder[]>([]);
  const [activeTab, setActiveTab] = useState('本月');

  useDidShow(() => {
    const authed = requireLogin();
    if (!authed) return;
    setOrders(loadOrders());
  });

  const summary = useMemo(() => getProfitSummary(orders), [orders]);
  const totalIncome = orders.reduce((sum, order) => sum + order.income, 0);
  const totalCost = orders.reduce((sum, order) => sum + order.fuelCost + order.tollCost + order.repairCost + order.fineCost + order.otherCost, 0);
  const best = [...orders].sort((a, b) => b.profit - a.profit)[0];
  const worst = [...orders].sort((a, b) => a.profit - b.profit)[0];
  const fuel = orders.reduce((sum, order) => sum + order.fuelCost, 0);
  const toll = orders.reduce((sum, order) => sum + order.tollCost, 0);
  const repair = orders.reduce((sum, order) => sum + order.repairCost, 0);
  const other = orders.reduce((sum, order) => sum + order.fineCost + order.otherCost, 0);
  const costItems = [
    { label: '油费', value: fuel, color: '#f97316' },
    { label: '过路费', value: toll, color: '#2563eb' },
    { label: '维修保养', value: repair, color: '#7c3aed' },
    { label: '其他', value: other, color: '#64748b' },
  ].sort((a, b) => b.value - a.value);
  const fuelRatio = totalCost ? fuel / totalCost : 0;
  const profitRate = totalIncome ? (summary.month.profit / totalIncome) * 100 : 0;
  const hasOrders = orders.length > 0;

  const insight = !hasOrders
    ? '先记第一单，系统会自动分析你的成本结构和路线表现。'
    : fuelRatio > 0.45
      ? '本月油费占比较高，建议关注油耗和路线。'
      : best
        ? `${best.startCity || '这条'} → ${best.endCity || '线路'} 是当前最赚钱路线。`
        : '继续记录更多运单，路线利润会越来越准。';

  return (
    <View className="ylz-page pb-24">
      <View className="px-4 pt-5 pb-5 bg-white border-b border-gray-100">
        <Text className="block text-center text-lg font-semibold text-gray-950">赚钱分析</Text>
      </View>

      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="flex justify-between">
          {tabs.map(tab => (
            <View key={tab} className={`px-3 py-1 rounded-full ${activeTab === tab ? 'bg-green-700' : 'bg-gray-50'}`} onClick={() => setActiveTab(tab)}>
              <Text className={`block text-sm ${activeTab === tab ? 'text-white' : 'text-gray-600'}`}>{tab}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="px-4 mt-4">
        <Card className="ylz-card">
          <CardContent className="p-4">
            <Text className="block text-sm text-gray-500">本月净赚</Text>
            <Text className={`block text-4xl font-bold mt-2 ${summary.month.profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>¥{money(summary.month.profit)}</Text>
            <View className="grid grid-cols-3 gap-3 mt-5">
              <View className="bg-gray-50 rounded-xl p-3">
                <Text className="block text-xs text-gray-500">总收入</Text>
                <Text className="block text-base font-semibold text-gray-950 mt-1">¥{money(totalIncome)}</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Text className="block text-xs text-gray-500">总支出</Text>
                <Text className="block text-base font-semibold text-gray-950 mt-1">¥{money(totalCost)}</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Text className="block text-xs text-gray-500">利润率</Text>
                <Text className="block text-base font-semibold text-gray-950 mt-1">{profitRate.toFixed(0)}%</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {!hasOrders ? (
          <Card className="ylz-card mt-4">
            <CardContent className="p-6 items-center">
              <Text className="block text-gray-500">暂无记录</Text>
              <Button className="h-11 px-5 rounded-xl ylz-green-btn mt-4" onClick={() => Taro.switchTab({ url: '/pages/add-record/index' })}>
                <Text className="block text-white">去记第一单</Text>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="ylz-card mt-4">
              <CardContent className="p-4">
                <Text className="block text-lg font-semibold text-gray-950 mb-4">成本排行榜</Text>
                {costItems.map(item => {
                  const ratio = totalCost ? (item.value / totalCost) * 100 : 0;
                  return (
                    <View key={item.label} className="py-3 border-t border-gray-100">
                      <View className="flex items-center justify-between">
                        <Text className="block text-sm font-semibold text-gray-800">{item.label}</Text>
                        <Text className="block text-sm text-gray-900">¥{money(item.value)} · {ratio.toFixed(0)}%</Text>
                      </View>
                      <View className="h-2 bg-gray-100 rounded-full mt-2 overflow-hidden">
                        <View className="h-2 rounded-full" style={{ width: `${Math.min(ratio, 100)}%`, backgroundColor: item.color }} />
                      </View>
                    </View>
                  );
                })}
              </CardContent>
            </Card>

            <Card className="ylz-soft-card mt-4">
              <CardContent className="p-4">
                <Text className="block text-lg font-semibold text-gray-950 mb-2">经营洞察</Text>
                <Text className="block text-sm text-gray-700 leading-6">{insight}</Text>
                <Text className="block text-sm text-gray-700 leading-6 mt-2">
                  平均每单利润 ¥{money(summary.month.avgProfit)}，每公里净赚 ¥{money(summary.month.profitPerKm)}。
                </Text>
              </CardContent>
            </Card>

            <Card className="ylz-card mt-4">
              <CardContent className="p-4">
                <Text className="block text-lg font-semibold text-gray-950 mb-3">路线表现</Text>
                {best && (
                  <View className="p-4 rounded-xl bg-green-50 border border-green-100 mb-3">
                    <Text className="block text-xs text-green-700 font-semibold">最赚钱线路</Text>
                    <Text className="block text-lg font-semibold text-gray-950 mt-1">{best.startCity || '起点'} → {best.endCity || '终点'}</Text>
                    <Text className="block text-sm text-green-700 mt-2">净赚 ¥{money(best.profit)} · 每公里 ¥{money(best.profitPerKm)}</Text>
                  </View>
                )}
                {worst && worst.profit < 0 && (
                  <View className="p-4 rounded-xl bg-red-50 border border-red-100">
                    <Text className="block text-xs text-red-700 font-semibold">需要复盘线路</Text>
                    <Text className="block text-lg font-semibold text-gray-950 mt-1">{worst.startCity || '起点'} → {worst.endCity || '终点'}</Text>
                    <Text className="block text-sm text-red-700 mt-2">净赚 ¥{money(worst.profit)} · 下次接单前先算利润</Text>
                  </View>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </View>
    </View>
  );
};

export default StatsPage;
