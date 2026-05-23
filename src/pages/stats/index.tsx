import { View, Text } from '@tarojs/components';
import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { getProfitSummary, loadOrders, money, requireLogin, type ProfitOrder } from '@/lib/yiluzhuan';

const tabs = ['今日', '本周', '本月', '上月', '全部'];

const StatsPage = () => {
  const [orders, setOrders] = useState<ProfitOrder[]>([]);
  const [activeTab, setActiveTab] = useState('本月');

  useEffect(() => {
    requireLogin();
    setOrders(loadOrders());
  }, []);

  const summary = useMemo(() => getProfitSummary(orders), [orders]);
  const totalIncome = orders.reduce((sum, order) => sum + order.income, 0);
  const totalCost = orders.reduce((sum, order) => sum + order.fuelCost + order.tollCost + order.repairCost + order.fineCost + order.otherCost, 0);
  const best = [...orders].sort((a, b) => b.profit - a.profit)[0];
  const worst = [...orders].sort((a, b) => a.profit - b.profit)[0];
  const fuel = orders.reduce((sum, order) => sum + order.fuelCost, 0);
  const toll = orders.reduce((sum, order) => sum + order.tollCost, 0);
  const repair = orders.reduce((sum, order) => sum + order.repairCost, 0);
  const other = totalCost - fuel - toll - repair;
  const fuelRatio = totalCost ? fuel / totalCost : 0;

  return (
    <View className="ylz-page pb-8">
      <View className="px-4 pt-4 pb-6 ylz-hero">
        <Text className="block text-center text-white text-lg font-semibold">赚钱分析</Text>
      </View>

      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="flex justify-between">
          {tabs.map(tab => (
            <View key={tab} className={`px-3 py-1 rounded-full ${activeTab === tab ? 'bg-green-600' : 'bg-transparent'}`} onClick={() => setActiveTab(tab)}>
              <Text className={`block text-sm ${activeTab === tab ? 'text-white' : 'text-gray-600'}`}>{tab}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="px-4 mt-4">
        <Card className="ylz-card">
          <CardContent className="p-4">
            <View className="flex items-center justify-between">
              <View>
                <Text className="block text-sm text-gray-500">净赚</Text>
                <Text className="block text-4xl font-bold text-green-700 mt-2">¥{money(summary.month.profit)}</Text>
              </View>
              <View className="ylz-chip px-3 py-1">
                <Text className="block text-xs font-semibold">比上月 +18%</Text>
              </View>
            </View>
            <View className="grid grid-cols-3 mt-5 border-t border-gray-100 pt-4">
              <View className="items-center border-r border-gray-100">
                <Text className="block text-xs text-gray-500">总收入</Text>
                <Text className="block text-base font-semibold text-gray-900 mt-1">¥{money(totalIncome)}</Text>
              </View>
              <View className="items-center border-r border-gray-100">
                <Text className="block text-xs text-gray-500">总支出</Text>
                <Text className="block text-base font-semibold text-gray-900 mt-1">¥{money(totalCost)}</Text>
              </View>
              <View className="items-center">
                <Text className="block text-xs text-gray-500">利润率</Text>
                <Text className="block text-base font-semibold text-gray-900 mt-1">{totalIncome ? ((summary.month.profit / totalIncome) * 100).toFixed(0) : 0}%</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <Text className="block text-lg font-semibold text-gray-900 mb-4">预计净赚</Text>
            <View className="flex items-center gap-5">
              <View className="w-36 h-36 rounded-full flex items-center justify-center" style={{ background: 'conic-gradient(#08a64b 0deg 169deg, #2563eb 169deg 273deg, #7c3aed 273deg 331deg, #f97316 331deg 360deg)' }}>
                <View className="w-20 h-20 rounded-full bg-white flex flex-col items-center justify-center">
                  <Text className="block text-xs text-gray-500">成本</Text>
                  <Text className="block text-sm font-semibold text-gray-900">¥{money(totalCost)}</Text>
                </View>
              </View>
              <View className="flex-1">
                {[
                  ['油费', fuel, '#08a64b'],
                  ['过路费', toll, '#2563eb'],
                  ['维修保养', repair, '#7c3aed'],
                  ['其他', other, '#f97316'],
                ].map(([label, value, color]) => (
                  <View key={label as string} className="flex items-center justify-between py-1">
                    <View className="flex items-center gap-2">
                      <View className="w-2 h-2 rounded-full" style={{ backgroundColor: color as string }} />
                      <Text className="block text-xs text-gray-600">{label as string}</Text>
                    </View>
                    <Text className="block text-xs text-gray-900">¥{money(value as number)}</Text>
                  </View>
                ))}
              </View>
            </View>
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <Text className="block text-lg font-semibold text-gray-900 mb-3">路线表现</Text>
            {best && (
              <View className="p-3 rounded-lg bg-green-50 mb-3">
                <Text className="block text-xs text-green-700">最赚钱线路</Text>
                <Text className="block text-base font-semibold text-gray-900 mt-1">{best.startCity} → {best.endCity}</Text>
                <Text className="block text-sm text-green-700 mt-1">净赚 ¥{money(best.profit)} | 每公里 ¥{best.profitPerKm.toFixed(2)}</Text>
              </View>
            )}
            {worst && (
              <View className="p-3 rounded-lg bg-red-50">
                <Text className="block text-xs text-red-700">最亏钱线路</Text>
                <Text className="block text-base font-semibold text-gray-900 mt-1">{worst.startCity} → {worst.endCity}</Text>
                <Text className="block text-sm text-red-700 mt-1">净赚 ¥{money(worst.profit)} | 下次接单前先算利润</Text>
              </View>
            )}
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <Text className="block text-lg font-semibold text-gray-900 mb-3">结论</Text>
            <Text className="block text-sm text-gray-700 leading-6">
              {fuelRatio > 0.45 ? '油费占比偏高，优先复盘长途低价单。' : '成本结构暂时健康，继续记录路线能看出更准结论。'}
            </Text>
            <Text className="block text-sm text-gray-700 leading-6">平均每单利润 ¥{money(summary.month.avgProfit)}，每公里利润 ¥{summary.month.profitPerKm.toFixed(2)}。</Text>
          </CardContent>
        </Card>
      </View>
    </View>
  );
};

export default StatsPage;
