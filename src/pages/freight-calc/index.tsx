import { View, Text } from '@tarojs/components';
import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Taro from '@tarojs/taro';
import { calculateOrder, getVehicle, hasVehicleInfo, money, requireLogin } from '@/lib/yiluzhuan';

const FreightCalculator = () => {
  const [form, setForm] = useState<Record<string, string>>({
    income: '',
    startCity: '',
    endCity: '',
    mileage: '',
    fuelCost: '',
    tollCost: '',
    otherCost: '',
  });

  useEffect(() => {
    requireLogin();
    const vehicle = getVehicle();
    if (!hasVehicleInfo(vehicle)) {
      Taro.showModal({
        title: '车辆参数未完善',
        content: '为了帮你算真实利润，需要先设置车辆参数，30秒完成。',
        confirmText: '去完善',
        success: res => {
          if (res.confirm) Taro.navigateTo({ url: '/pages/vehicle/index' });
        },
      });
    }
  }, []);

  const setField = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  const number = (key: string) => Number(form[key]) || 0;
  const result = calculateOrder({
    income: number('income'),
    fuelCost: number('fuelCost'),
    tollCost: number('tollCost'),
    otherCost: number('otherCost'),
    mileage: number('mileage'),
  });

  const status = useMemo(() => {
    if (result.profit > 0 && result.profitRate >= 0.25) return { text: '这单能接', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-100' };
    if (result.profit > 0) return { text: '利润偏低，慎重', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-100' };
    return { text: '可能亏钱，不建议接', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-100' };
  }, [result.profit, result.profitRate]);

  const minQuote = result.totalCost > 0 ? result.totalCost / 0.75 : 0;
  const fuelRatio = result.totalCost ? number('fuelCost') / result.totalCost : 0;
  const aiAdvice = [
    result.profitRate < 0.25 && minQuote > number('income')
      ? `报价偏低，建议至少报 ¥${money(minQuote)} 才值得跑。`
      : '当前报价有利润空间，重点确认装卸等待和回程货源。',
    fuelRatio > 0.45
      ? '油费占比较高，建议确认路线、油耗和是否绕路。'
      : '油费占比可控，可以继续核对过路费和其他成本。',
  ];

  const row = (label: string, key: string, placeholder: string, digit = true) => (
    <View className="py-3 border-b border-gray-100">
      <View className="flex items-center justify-between gap-3">
        <Text className="block text-base text-gray-800">{label}</Text>
        <Input
          className="flex-1 text-right h-10 bg-transparent border-none p-0 text-base"
          type={digit ? 'digit' : 'text'}
          placeholder={placeholder}
          value={form[key]}
          onInput={(e: any) => setField(key, e.detail.value)}
        />
      </View>
    </View>
  );

  return (
    <View className="ylz-page pb-8">
      <View className="px-4 pt-5 pb-5 bg-white border-b border-gray-100">
        <Text className="block text-center text-lg font-semibold text-gray-950">接单前算一算</Text>
        <Text className="block text-center text-sm text-gray-500 mt-1">别只看报价，先看这一趟值不值。</Text>
      </View>

      <View className="px-4 mt-4">
        <Card className={`ylz-card border ${status.border}`}>
          <CardContent className="p-5">
            <View className="flex items-center justify-between">
              <Text className="block text-sm text-gray-500">预计净赚</Text>
              <View className={`px-3 py-1 rounded-full ${status.bg}`}>
                <Text className={`block text-xs font-semibold ${status.color}`}>{status.text}</Text>
              </View>
            </View>
            <Text className={`block text-5xl font-bold mt-3 ${result.profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>¥{money(result.profit)}</Text>
            <View className="grid grid-cols-3 gap-3 mt-5">
              <View className="bg-gray-50 rounded-xl p-3">
                <Text className="block text-xs text-gray-500">利润率</Text>
                <Text className="block text-base font-semibold text-gray-950 mt-1">{(result.profitRate * 100).toFixed(1)}%</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Text className="block text-xs text-gray-500">每公里</Text>
                <Text className="block text-base font-semibold text-gray-950 mt-1">¥{money(result.profitPerKm)}</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Text className="block text-xs text-gray-500">总成本</Text>
                <Text className="block text-base font-semibold text-gray-950 mt-1">¥{money(result.totalCost)}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            {row('运费报价', 'income', '货主/平台给多少钱')}
            <View className="grid grid-cols-2 gap-3">
              {row('起点', 'startCity', '例如 临沂', false)}
              {row('终点', 'endCity', '例如 杭州', false)}
            </View>
            {row('公里数', 'mileage', '预计总公里数')}
            {row('预计油费', 'fuelCost', '可按油耗估算')}
            {row('预计过路费', 'tollCost', '高速费/路桥费')}
            {row('其他成本', 'otherCost', '装卸、停车、吃饭等')}
          </CardContent>
        </Card>

        <Card className="ylz-soft-card mt-4">
          <CardContent className="p-4">
            <Text className="block text-lg font-semibold text-gray-950 mb-3">AI建议</Text>
            {aiAdvice.map(item => (
              <View key={item} className="py-3 border-t border-gray-100">
                <Text className="block text-sm text-gray-700 leading-6">{item}</Text>
              </View>
            ))}
          </CardContent>
        </Card>

        <Button className="w-full h-12 rounded-xl ylz-green-btn mt-4" onClick={() => Taro.switchTab({ url: '/pages/add-record/index' })}>
          <Text className="block text-white font-semibold">跑完后记成一单</Text>
        </Button>
      </View>
    </View>
  );
};

export default FreightCalculator;
