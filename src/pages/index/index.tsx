import { View, Text } from '@tarojs/components';
import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Taro from '@tarojs/taro';
import {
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
import { Car, CircleDollarSign, Fuel, Hammer, ReceiptText, Route, Settings, ShieldAlert, TrendingUp, Truck } from 'lucide-react-taro';

const quickActions = [
  { label: '记运费', icon: CircleDollarSign, color: '#08a64b', bg: '#effdf5' },
  { label: '记油费', icon: Fuel, color: '#f97316', bg: '#fff7ed' },
  { label: '记过路费', icon: Route, color: '#2563eb', bg: '#eff6ff' },
  { label: '记维修', icon: Hammer, color: '#7c3aed', bg: '#f5f3ff' },
  { label: '记罚款', icon: ShieldAlert, color: '#ef233c', bg: '#fff1f2' },
  { label: '记其他', icon: ReceiptText, color: '#64748b', bg: '#f8fafc' },
];

const IndexPage = () => {
  const [orders, setOrders] = useState<ProfitOrder[]>([]);
  const [vehicleReady, setVehicleReady] = useState(false);
  const user = getStoredUser();

  useEffect(() => {
    const authed = requireLogin();
    if (!authed) return;
    setOrders(loadOrders());
    setVehicleReady(hasVehicleInfo(getVehicle()));
  }, []);

  const summary = useMemo(() => getProfitSummary(orders), [orders]);
  const recentOrders = orders.slice(0, 3);
  const fuelCost = orders.reduce((total, order) => total + order.fuelCost, 0);
  const totalCost = orders.reduce((total, order) => total + order.fuelCost + order.tollCost + order.repairCost + order.fineCost + order.otherCost, 0);
  const todayRate = summary.today.income ? (summary.today.profit / summary.today.income) * 100 : 0;
  const suggestions = [
    fuelCost / Math.max(totalCost, 1) > 0.45 ? '最近油费占比偏高，注意控制成本' : '油费占比稳定，继续保持记录习惯',
    recentOrders.some(order => order.profit < 0) ? '有低利润路线，接单前建议先算一算' : '最近运单利润健康，可以复用高利润路线',
    summary.month.growth < 0 ? '本月净利润下滑，建议复盘亏损线路' : '天津线利润较高，可以多关注这条线路',
  ];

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
      <View className="px-4 pt-4 pb-24 ylz-hero">
        <View className="flex items-center justify-between mb-5">
          <Text className="block text-white text-lg font-semibold">首页</Text>
          <View className="flex items-center gap-3">
            <Text className="block text-white text-2xl">...</Text>
            <View className="w-6 h-6 rounded-full border border-white flex items-center justify-center">
              <Text className="block text-white text-xs">○</Text>
            </View>
          </View>
        </View>
        <View className="flex items-center justify-between">
          <View>
            <Text className="block text-white text-2xl font-bold">一路赚</Text>
            <Text className="block text-green-50 text-sm mt-1">卡友账本</Text>
          </View>
          <View className="flex items-center gap-2">
            <View className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
              <Text className="block text-green-700 text-sm font-semibold">司</Text>
            </View>
            <Text className="block text-white text-sm">{user?.role ? roleLabels[user.role] : '微信用户'}</Text>
          </View>
        </View>
      </View>

      <View className="px-4 -mt-20">
        {!vehicleReady && (
          <View className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-3 flex items-center justify-between">
            <View className="flex-1">
              <Text className="block text-sm font-semibold text-amber-900">完善车辆信息，利润计算更准确</Text>
              <Text className="block text-xs text-amber-700 mt-1">油耗、油价和固定成本会影响真实净赚。</Text>
            </View>
            <Button className="h-9 px-3 rounded-lg bg-amber-500" onClick={() => Taro.navigateTo({ url: '/pages/vehicle/index' })}>
              <Text className="block text-white text-xs">去完善</Text>
            </Button>
          </View>
        )}

        <Card className="ylz-card overflow-hidden">
          <CardContent className="p-0">
            <View className="p-5">
              <View className="flex items-center justify-between">
                <Text className="block text-xl font-semibold text-gray-900">今日净赚</Text>
                <Text className="block text-xs text-gray-400">i</Text>
              </View>
              <View className="flex items-center justify-between mt-4">
                <View className="flex-1">
                  <Text className={`block text-5xl font-bold ${summary.today.profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>¥{money(summary.today.profit)}</Text>
                  <Text className="block text-base text-gray-700 mt-3">今天跑了 {summary.today.count} 单</Text>
                  <Text className="block text-sm text-gray-500 mt-2">{recentOrders[0] ? `${recentOrders[0].startCity} → ${recentOrders[0].endCity}` : '先记一单，马上看到净赚'}</Text>
                  <View className="ylz-chip px-3 py-1 mt-3 self-start">
                    <Text className="block text-xs font-semibold">超过 82% 司机</Text>
                  </View>
                </View>
                <View className="w-32 h-28 rounded-xl bg-green-50 flex flex-col items-center justify-center">
                  <TrendingUp size={36} color="#59c27d" />
                  <Truck size={58} color="#08a64b" />
                </View>
              </View>
            </View>
            <View className="grid grid-cols-3 border-t border-gray-100">
              <View className="p-4 items-center border-r border-gray-100">
                <Text className="block text-sm text-gray-500">收入</Text>
                <Text className="block text-xl font-bold text-green-700 mt-1">¥{money(summary.today.income)}</Text>
              </View>
              <View className="p-4 items-center border-r border-gray-100">
                <Text className="block text-sm text-gray-500">成本</Text>
                <Text className="block text-xl font-bold text-red-600 mt-1">¥{money(summary.today.cost)}</Text>
              </View>
              <View className="p-4 items-center">
                <Text className="block text-sm text-gray-500">利润率</Text>
                <Text className="block text-xl font-bold text-gray-900 mt-1">{todayRate.toFixed(0)}%</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card className="ylz-soft-card mt-4">
          <CardContent className="p-4">
            <View className="flex items-center justify-between mb-4">
              <Text className="block text-xl font-semibold text-gray-900">快捷记录</Text>
              <View className="flex items-center gap-1" onClick={() => Taro.navigateTo({ url: '/pages/vehicle/index' })}>
                <Settings size={14} color="#64748b" />
                <Text className="block text-sm text-gray-500">设置</Text>
              </View>
            </View>
            <View className="grid grid-cols-3 gap-3">
              {quickActions.map(item => {
                const Icon = item.icon;
                return (
                  <View key={item.label} className="rounded-xl p-3 flex flex-col items-center gap-2 border border-gray-100" style={{ backgroundColor: item.bg }} onClick={() => Taro.switchTab({ url: '/pages/add-record/index' })}>
                    <Icon size={26} color={item.color} />
                    <Text className="block text-base font-semibold text-gray-800">{item.label}</Text>
                  </View>
                );
              })}
            </View>
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <View className="flex items-center justify-between">
              <View>
                <Text className="block text-xl font-semibold text-gray-900">本月赚了多少</Text>
                <Text className="block text-4xl font-bold text-green-700 mt-3">¥{money(summary.month.profit)}</Text>
                <Text className="block text-sm text-gray-500 mt-2">比上月 {summary.month.growth >= 0 ? '+' : ''}{(summary.month.growth * 100).toFixed(0)}%</Text>
              </View>
              <View className="w-32 h-20 flex flex-row items-end gap-1">
                {[28, 30, 48, 36, 54, 48, 70].map((height, index) => (
                  <View key={String(index)} className="flex-1 rounded-t-sm bg-green-500" style={{ height: `${height}px`, opacity: index < 2 ? 0.45 : 1 }} />
                ))}
              </View>
            </View>
            <View className="flex items-center justify-between mt-4">
              <Text className="block text-sm text-gray-600">累计 {summary.month.count} 单</Text>
              <Text className="block text-sm text-gray-600">总里程 {summary.month.mileage.toLocaleString()} km</Text>
            </View>
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <View className="flex items-center justify-between mb-3">
              <Text className="block text-xl font-semibold text-gray-900">最近赚钱排行</Text>
              <Text className="block text-sm text-gray-500" onClick={() => Taro.switchTab({ url: '/pages/stats/index' })}>查看全部 ›</Text>
            </View>
            {recentOrders.map((order, index) => (
              <View key={order.id} className="py-3 border-t border-gray-100 flex items-center justify-between">
                <View className="flex items-center gap-3">
                  <View className={`w-8 h-8 rounded-full flex items-center justify-center ${index === 0 ? 'bg-yellow-100' : index === 1 ? 'bg-gray-200' : 'bg-orange-100'}`}>
                    <Text className={`block font-bold ${index === 0 ? 'text-yellow-600' : index === 1 ? 'text-gray-500' : 'text-orange-600'}`}>{index + 1}</Text>
                  </View>
                  <View>
                    <Text className="block text-base font-semibold text-gray-900">{order.startCity || '起点'} → {order.endCity || '终点'}</Text>
                    <Text className="block text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}</Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className={`block text-base font-semibold ${order.profit >= 0 ? 'text-red-600' : 'text-green-700'}`}>{order.profit >= 0 ? '+' : ''}¥{money(order.profit)}</Text>
                  {order.profit < 0 && <Text className="block text-xs text-orange-600 mt-1">利润偏低</Text>}
                </View>
              </View>
            ))}
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            <View className="flex items-center justify-between mb-3">
              <Text className="block text-xl font-semibold text-gray-900">AI 赚钱建议</Text>
              <Text className="block text-sm text-gray-500">换一批</Text>
            </View>
            {suggestions.map((item, index) => (
              <View key={item} className="flex items-center justify-between py-3 border-t border-gray-100">
                <View className={`w-8 h-8 rounded-lg flex items-center justify-center ${index === 0 ? 'bg-orange-50' : index === 1 ? 'bg-blue-50' : 'bg-green-50'}`}>
                  <TrendingUp size={18} color={index === 0 ? '#f97316' : index === 1 ? '#2563eb' : '#08a64b'} />
                </View>
                <Text className="block flex-1 text-sm text-gray-700 ml-3">{item}</Text>
                <Text className="block text-gray-400">›</Text>
              </View>
            ))}
          </CardContent>
        </Card>

        <View className="mt-4 mb-6">
          <Button className="w-full h-12 rounded-xl ylz-green-btn" onClick={goProfitCalc}>
            <View className="flex items-center justify-center gap-2">
              <Car size={18} color="#fff" />
              <Text className="block text-white">接单前先算一趟</Text>
            </View>
          </Button>
        </View>
      </View>
    </View>
  );
};

export default IndexPage;
