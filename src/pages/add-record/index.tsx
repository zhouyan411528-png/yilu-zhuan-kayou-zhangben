import { View, Text } from '@tarojs/components';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Network } from '@/network';
import Taro from '@tarojs/taro';
import { calculateOrder, getStoredUser, loadOrders, money, requireLogin, saveOrders, type ProfitOrder } from '@/lib/yiluzhuan';
import { Fuel, Hammer, ReceiptText, Route, ShieldAlert, WalletCards } from 'lucide-react-taro';

const commonCosts = [
  { key: 'fuelCost', label: '油费', icon: Fuel, color: '#f97316', bg: '#fff7ed' },
  { key: 'tollCost', label: '过路费', icon: Route, color: '#2563eb', bg: '#eff6ff' },
  { key: 'otherCost', label: '其他费用', icon: ReceiptText, color: '#64748b', bg: '#f8fafc' },
];

const moreCosts = [
  { key: 'repairCost', label: '维修保养', icon: Hammer, color: '#7c3aed', bg: '#f5f3ff' },
  { key: 'fineCost', label: '罚款', icon: ShieldAlert, color: '#ef233c', bg: '#fff1f2' },
];

const AddRecordPage = () => {
  const [mode, setMode] = useState<'expense' | 'income'>('expense');
  const [activeCost, setActiveCost] = useState('fuelCost');
  const [showMore, setShowMore] = useState(false);
  const [showRoute, setShowRoute] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({
    income: '',
    startCity: '',
    endCity: '',
    mileage: '',
    fuelCost: '',
    tollCost: '',
    otherCost: '',
    repairCost: '',
    fineCost: '',
    remark: '',
  });

  useEffect(() => {
    requireLogin();
  }, []);

  const setField = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  const number = (key: string) => Number(form[key]) || 0;
  const activeAmountKey = mode === 'income' ? 'income' : activeCost;
  const calc = calculateOrder({
    income: number('income'),
    fuelCost: number('fuelCost'),
    tollCost: number('tollCost'),
    repairCost: number('repairCost'),
    fineCost: number('fineCost'),
    otherCost: number('otherCost'),
    mileage: number('mileage'),
  });

  const save = async () => {
    if (!number(activeAmountKey)) {
      Taro.showToast({ title: mode === 'income' ? '先填写收入金额' : '先填写支出金额', icon: 'none' });
      return;
    }

    const user = getStoredUser();
    const order: ProfitOrder = {
      id: String(Date.now()),
      userId: user?.userId,
      income: number('income'),
      fuelCost: number('fuelCost'),
      tollCost: number('tollCost'),
      repairCost: number('repairCost'),
      fineCost: number('fineCost'),
      otherCost: number('otherCost'),
      startCity: form.startCity,
      endCity: form.endCity,
      mileage: number('mileage'),
      profit: calc.profit,
      profitRate: calc.profitRate,
      profitPerKm: calc.profitPerKm,
      createdAt: new Date().toISOString(),
    };

    try {
      setLoading(true);
      await Network.request({
        url: '/api/records',
        method: 'POST',
        header: user?.token ? { Authorization: `Bearer ${user.token}` } : undefined,
        data: order,
      });
    } catch {}

    saveOrders([order, ...loadOrders()]);
    Taro.showToast({ title: '已保存', icon: 'success' });
    setTimeout(() => Taro.switchTab({ url: '/pages/index/index' }), 300);
    setLoading(false);
  };

  const formLine = (label: string, key: string, placeholder: string, digit = true) => (
    <View className="py-4 border-b border-gray-100">
      <View className="flex items-center justify-between gap-3">
        <Text className="block text-base text-gray-800">{label}</Text>
        <Input
          className="flex-1 text-right bg-transparent border-none p-0 h-auto text-base"
          type={digit ? 'digit' : 'text'}
          placeholder={placeholder}
          value={form[key]}
          onInput={(e: any) => setField(key, e.detail.value)}
        />
      </View>
    </View>
  );

  const renderCategory = (item: typeof commonCosts[number]) => {
    const Icon = item.icon;
    const active = activeCost === item.key;
    return (
      <View
        key={`${item.key}-${item.label}`}
        className={`rounded-xl p-3 items-center border ${active ? 'border-green-500 bg-green-50' : 'border-gray-100 bg-white'}`}
        onClick={() => setActiveCost(item.key)}
      >
        <Icon size={24} color={item.color} />
        <Text className="block text-sm font-semibold text-gray-800 mt-2">{item.label}</Text>
      </View>
    );
  };

  return (
    <View className="ylz-page pb-32">
      <View className="px-4 pt-5 pb-5 bg-white border-b border-gray-100">
        <Text className="block text-center text-lg font-semibold text-gray-950">记一单</Text>
      </View>

      <View className="px-4 mt-4">
        <View className="bg-white rounded-2xl p-1 grid grid-cols-2 border border-gray-100">
          {(['expense', 'income'] as const).map(item => (
            <View key={item} className={`h-10 rounded-xl items-center justify-center ${mode === item ? 'bg-green-700' : 'bg-transparent'}`} onClick={() => setMode(item)}>
              <Text className={`block text-sm font-semibold ${mode === item ? 'text-white' : 'text-gray-500'}`}>{item === 'expense' ? '支出' : '收入'}</Text>
            </View>
          ))}
        </View>

        {mode === 'expense' ? (
          <Card className="ylz-card mt-4">
            <CardContent className="p-4">
              <View className="flex items-center justify-between mb-3">
                <Text className="block text-base font-semibold text-gray-950">常用分类</Text>
                <Text className="block text-sm text-gray-500" onClick={() => setShowMore(!showMore)}>{showMore ? '收起' : '更多'}</Text>
              </View>
              <View className="grid grid-cols-3 gap-3">{commonCosts.map(renderCategory)}</View>
              {showMore && <View className="grid grid-cols-2 gap-3 mt-3">{moreCosts.map(renderCategory)}</View>}
            </CardContent>
          </Card>
        ) : (
          <Card className="ylz-card mt-4">
            <CardContent className="p-4 flex items-center gap-3">
              <View className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
                <WalletCards size={26} color="#079647" />
              </View>
              <View>
                <Text className="block text-base font-semibold text-gray-950">记运费收入</Text>
                <Text className="block text-sm text-gray-500 mt-1">填完路线后自动算这趟净赚</Text>
              </View>
            </CardContent>
          </Card>
        )}

        <Card className="ylz-card mt-4">
          <CardContent className="p-5">
            <Text className="block text-sm text-gray-500">{mode === 'income' ? '收入金额' : '支出金额'}</Text>
            <View className="flex items-end mt-2 border-b border-gray-100 pb-4">
              <Text className="block text-3xl font-bold text-gray-950 mr-2">¥</Text>
              <Input
                className="flex-1 bg-transparent border-none p-0 h-12 text-4xl font-bold text-gray-950"
                type="digit"
                placeholder="0.00"
                value={form[activeAmountKey]}
                onInput={(e: any) => setField(activeAmountKey, e.detail.value)}
              />
            </View>
            {formLine('备注', 'remark', '选填', false)}
            <View className="pt-4" onClick={() => setShowRoute(!showRoute)}>
              <Text className="block text-green-700 text-sm">{showRoute ? '收起高级字段' : '展开高级字段：路线、公里数、运费'}</Text>
            </View>
            {showRoute && (
              <>
                {mode === 'expense' && formLine('运费', 'income', '这趟收多少钱')}
                {formLine('起点', 'startCity', '例如 临沂', false)}
                {formLine('终点', 'endCity', '例如 杭州', false)}
                {formLine('公里数', 'mileage', '用于算每公里利润')}
              </>
            )}
          </CardContent>
        </Card>

        <Card className="ylz-soft-card mt-4">
          <CardContent className="p-4">
            <View className="flex items-center justify-between">
              <Text className="block text-sm text-gray-500">当前整趟净赚</Text>
              <Text className={`block text-2xl font-bold ${calc.profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>¥{money(calc.profit)}</Text>
            </View>
            <View className="flex items-center justify-between mt-2">
              <Text className="block text-sm text-gray-500">成本合计</Text>
              <Text className="block text-sm text-gray-700">¥{money(calc.totalCost)}</Text>
            </View>
          </CardContent>
        </Card>
      </View>

      <View className="ylz-fixed-action bg-gray-50 px-4 pt-3 pb-8">
        <Button className="w-full h-13 rounded-xl ylz-green-btn" onClick={save} disabled={loading}>
          <Text className="block text-white text-base font-semibold">{loading ? '保存中...' : mode === 'income' ? '保存收入' : '保存支出'}</Text>
        </Button>
      </View>
    </View>
  );
};

export default AddRecordPage;
