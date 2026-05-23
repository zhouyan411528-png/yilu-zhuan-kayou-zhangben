import { View, Text } from '@tarojs/components';
import { useEffect, useState } from 'react';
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
  const advice = result.profitPerKm >= 2.2 && result.profitRate >= 0.35
    ? '值得跑'
    : result.profitPerKm >= 1.2 && result.profitRate >= 0.2
      ? '利润一般'
      : '谨慎接单';

  const row = (label: string, key: string, placeholder: string, digit = true) => (
    <View className="py-3 border-b border-gray-100">
      <Text className="block text-sm text-gray-600 mb-2">{label}</Text>
      <Input
        className="h-11 bg-gray-50 rounded-lg px-3 text-base"
        type={digit ? 'digit' : 'text'}
        placeholder={placeholder}
        value={form[key]}
        onInput={(e: any) => setField(key, e.detail.value)}
      />
    </View>
  );

  return (
    <View className="min-h-screen bg-gray-50 pb-8">
      <View className="px-4 py-5 bg-green-600">
        <Text className="block text-white text-xl font-semibold">接单前算一算</Text>
        <Text className="block text-green-50 text-sm mt-1">别只看报价，先看这一趟能不能赚钱。</Text>
      </View>
      <View className="px-4 mt-4">
        <Card className="rounded-xl">
          <CardContent className="p-4">
            {row('运费报价', 'income', '货主/平台给多少钱')}
            <View className="grid grid-cols-2 gap-3">
              {row('起点', 'startCity', '例如 临沂', false)}
              {row('终点', 'endCity', '例如 杭州', false)}
            </View>
            {row('公里数', 'mileage', '预计总公里数')}
            {row('预计油费', 'fuelCost', '可按车辆油耗估算')}
            {row('预计过路费', 'tollCost', '高速费/路桥费')}
            {row('其他成本', 'otherCost', '装卸、停车、吃饭等')}
          </CardContent>
        </Card>
        <Card className="rounded-xl mt-4 overflow-hidden">
          <CardContent className="p-0">
            <View className={`p-5 ${advice === '值得跑' ? 'bg-green-600' : advice === '利润一般' ? 'bg-amber-500' : 'bg-red-600'}`}>
              <Text className="block text-white text-sm">预计净赚</Text>
              <Text className="block text-white text-4xl font-bold mt-2">¥{money(result.profit)}</Text>
              <Text className="block text-white text-sm mt-3">建议：{advice}</Text>
            </View>
            <View className="p-4">
              <View className="flex items-center justify-between py-2">
                <Text className="block text-sm text-gray-500">利润率</Text>
                <Text className="block text-base text-gray-900">{(result.profitRate * 100).toFixed(1)}%</Text>
              </View>
              <View className="flex items-center justify-between py-2">
                <Text className="block text-sm text-gray-500">每公里利润</Text>
                <Text className="block text-base text-gray-900">¥{result.profitPerKm.toFixed(2)}</Text>
              </View>
              <View className="flex items-center justify-between py-2">
                <Text className="block text-sm text-gray-500">预计总成本</Text>
                <Text className="block text-base text-gray-900">¥{money(result.totalCost)}</Text>
              </View>
              <Text className="block text-xs text-gray-500 mt-3">
                {advice === '值得跑' ? '这趟利润空间不错，重点确认回程和装卸时间。' : advice === '利润一般' ? '这趟能跑，但要盯紧油费、过路费和等待时间。' : '报价偏低或成本偏高，建议重新谈价或找更顺路的货。'}
              </Text>
            </View>
          </CardContent>
        </Card>
        <Button className="w-full h-12 rounded-xl bg-green-600 mt-4" onClick={() => Taro.switchTab({ url: '/pages/add-record/index' })}>
          <Text className="block text-white">跑完后记成一单</Text>
        </Button>
      </View>
    </View>
  );
};

export default FreightCalculator;
