import { View, Text } from '@tarojs/components';
import { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Taro, { useDidShow } from '@tarojs/taro';
import {
  getOrderCost,
  getProfitSummary,
  getStoredUser,
  getVehicle,
  hasVehicleInfo,
  loadOrders,
  money,
  requireLogin,
  roleLabels,
  type ProfitOrder,
} from '@/lib/yiluzhuan';
import { CircleDollarSign, Fuel, MoveHorizontal, Route, Truck } from 'lucide-react-taro';

const commonActions = [
  { label: '记运费', icon: CircleDollarSign, color: '#079647', bg: '#ecfdf3' },
  { label: '记油费', icon: Fuel, color: '#f97316', bg: '#fff7ed' },
  { label: '记过路费', icon: Route, color: '#2563eb', bg: '#eff6ff' },
  { label: '更多', icon: MoveHorizontal, color: '#64748b', bg: '#f8fafc' },
];

const IndexPage = () => {
  const [orders, setOrders] = useState<ProfitOrder[]>([]);
  const [vehicleReady, setVehicleReady] = useState(false);
  const [user, setUser] = useState(getStoredUser());

  const refresh = () => {
    const authed = requireLogin();
    if (!authed) return;
    setUser(authed);
    setOrders(loadOrders());
    setVehicleReady(hasVehicleInfo(getVehicle()));
  };

  useDidShow(refresh);

  const summary = useMemo(() => getProfitSummary(orders), [orders]);
  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);
  const hasOrders = orders.length > 0;

  const monthIncome = summary.month.income;
  const monthProfitRate = monthIncome ? (summary.month.profit / monthIncome) * 100 : 0;

  const goAddRecord = () => Taro.switchTab({ url: '/pages/add-record/index' });

  const showMoreActions = () => {
    Taro.showActionSheet({
      itemList: ['记维修', '记罚款', '记其他'],
      success: goAddRecord,
    });
  };

  const goProfitCalc = () => {
    if (!vehicleReady) {
      Taro.showModal({
        title: '先设置车辆参数',
        content: '为了帮你算真实利润，需要先设置车辆参数，30秒完成。',
        confirmText: '去完善',
        success: res => {
          if (res.confirm) Taro.navigateTo({ url: '/pages/vehicle/index' });
        },
      });
      return;
    }
    Taro.switchTab({ url: '/pages/freight-calc/index' });
  };

  return (
    <View className="ylz-page pb-24">
      <View className="px-4 pt-5 pb-7 bg-white border-b border-gray-100">
        <View className="flex items-center justify-between">
          <View>
            <Text className="block text-2xl font-bold text-gray-950">一路赚</Text>
            <Text className="block text-sm text-gray-500 mt-1">卡友账本</Text>
          </View>
          <View className="flex items-center gap-2">
            <View className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center">
              <Truck size={19} color="#079647" />
            </View>
            <Text className="block text-sm text-gray-600">{user?.role ? roleLabels[user.role] : '卡友'}</Text>
          </View>
        </View>
      </View>

      <View className="px-4 mt-4">
        {!vehicleReady && (
          <View className="bg-white border border-green-100 rounded-2xl p-4 mb-4 flex items-center justify-between">
            <View className="flex-1">
              <Text className="block text-base font-semibold text-gray-900">完善车辆信息，利润计算更准确</Text>
              <Text className="block text-sm text-gray-500 mt-1">油耗、油价和固定成本会影响真实净赚。</Text>
            </View>
            <Button className="h-9 px-4 rounded-full ylz-green-btn" onClick={() => Taro.navigateTo({ url: '/pages/vehicle/index' })}>
              <Text className="block text-white text-sm">去完善</Text>
            </Button>
          </View>
        )}

        <Card className="ylz-card overflow-hidden">
          <CardContent className="p-5">
            <Text className="block text-sm text-gray-500">今日净赚</Text>
            <Text className={`block text-5xl font-bold mt-3 ${summary.today.profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>
              ¥{money(summary.today.profit)}
            </Text>
            <View className="flex items-center justify-between mt-4">
              <Text className="block text-base text-gray-700">今天跑了 {summary.today.count} 单</Text>
              <Text className="block text-base text-gray-700">{summary.today.mileage.toLocaleString()} km</Text>
            </View>
            <View className="h-px bg-gray-100 my-4" />
            <View className="flex items-center justify-between">
              <Text className="block text-sm text-gray-500">本月累计净赚</Text>
              <Text className="block text-xl font-semibold text-gray-950">¥{money(summary.month.profit)}</Text>
            </View>
            <Button className="w-full h-12 rounded-xl ylz-green-btn mt-5" onClick={goAddRecord}>
              <Text className="block text-white text-base font-semibold">+ 记一单</Text>
            </Button>
          </CardContent>
        </Card>

        <Card className="ylz-soft-card mt-4">
          <CardContent className="p-4">
            <Text className="block text-lg font-semibold text-gray-950 mb-4">常用记录</Text>
            <View className="grid grid-cols-4 gap-2">
              {commonActions.map(item => {
                const Icon = item.icon;
                return (
                  <View
                    key={item.label}
                    className="rounded-xl py-3 items-center border border-gray-100"
                    style={{ backgroundColor: item.bg }}
                    onClick={item.label === '更多' ? showMoreActions : goAddRecord}
                  >
                    <Icon size={24} color={item.color} />
                    <Text className="block text-xs font-semibold text-gray-800 mt-2">{item.label}</Text>
                  </View>
                );
              })}
            </View>
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <View className="flex items-center justify-between">
              <Text className="block text-lg font-semibold text-gray-950">本月概览</Text>
              <Text className="block text-sm text-gray-500" onClick={() => Taro.switchTab({ url: '/pages/stats/index' })}>赚钱分析 ›</Text>
            </View>
            {hasOrders ? (
              <View className="grid grid-cols-3 gap-3 mt-4">
                <View className="bg-gray-50 rounded-xl p-3">
                  <Text className="block text-xs text-gray-500">收入</Text>
                  <Text className="block text-base font-semibold text-gray-950 mt-1">¥{money(summary.month.income)}</Text>
                </View>
                <View className="bg-gray-50 rounded-xl p-3">
                  <Text className="block text-xs text-gray-500">成本</Text>
                  <Text className="block text-base font-semibold text-gray-950 mt-1">¥{money(summary.month.cost)}</Text>
                </View>
                <View className="bg-gray-50 rounded-xl p-3">
                  <Text className="block text-xs text-gray-500">利润率</Text>
                  <Text className="block text-base font-semibold text-gray-950 mt-1">{monthProfitRate.toFixed(0)}%</Text>
                </View>
              </View>
            ) : (
              <View className="items-center py-6">
                <Text className="block text-gray-500">暂无记录</Text>
                <Text className="block text-green-700 mt-2" onClick={goAddRecord}>去记第一单</Text>
              </View>
            )}
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <Text className="block text-lg font-semibold text-gray-950 mb-3">最近运单利润</Text>
            {recentOrders.length ? (
              recentOrders.map(order => (
                <View key={order.id} className="py-3 border-t border-gray-100 flex items-center justify-between">
                  <View className="flex-1">
                    <Text className="block text-base font-semibold text-gray-900">{order.startCity || '起点'} → {order.endCity || '终点'}</Text>
                    <Text className="block text-xs text-gray-500 mt-1">成本 ¥{money(getOrderCost(order))} · {order.mileage || 0} km</Text>
                  </View>
                  <View className="items-end">
                    <Text className={`block text-base font-bold ${order.profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {order.profit >= 0 ? '+' : '-'}¥{money(Math.abs(order.profit))}
                    </Text>
                    {order.profit < 0 && <Text className="block text-xs text-red-600 mt-1">可能亏钱</Text>}
                  </View>
                </View>
              ))
            ) : (
              <View className="items-center py-6">
                <Text className="block text-gray-500">暂无记录</Text>
                <Text className="block text-green-700 mt-2" onClick={goAddRecord}>去记第一单</Text>
              </View>
            )}
          </CardContent>
        </Card>

        <View className="mt-4 mb-6">
          <Button className="w-full h-12 rounded-xl bg-white border border-green-100" onClick={goProfitCalc}>
            <Text className="block text-green-700 font-semibold">接单前先算一算</Text>
          </Button>
        </View>
      </View>
    </View>
  );
};

export default IndexPage;
