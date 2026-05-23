import { View, Text } from '@tarojs/components';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Network } from '@/network';
import Taro from '@tarojs/taro';
import { calculateOrder, getStoredUser, loadOrders, money, requireLogin, saveOrders, type ProfitOrder } from '@/lib/yiluzhuan';
import { Fuel, Hammer, ReceiptText, Route, ShieldAlert, WalletCards } from 'lucide-react-taro';

const categories = [
  { key: 'fuelCost', label: '油费', icon: Fuel, color: '#f97316', bg: '#fff7ed' },
  { key: 'tollCost', label: '过路费', icon: Route, color: '#2563eb', bg: '#eff6ff' },
  { key: 'repairCost', label: '维修保养', icon: Hammer, color: '#7c3aed', bg: '#f5f3ff' },
  { key: 'fineCost', label: '罚款', icon: ShieldAlert, color: '#ef233c', bg: '#fff1f2' },
  { key: 'otherCost', label: '停车费', icon: ReceiptText, color: '#08a64b', bg: '#effdf5' },
  { key: 'otherCost', label: '其他支出', icon: ReceiptText, color: '#64748b', bg: '#f8fafc' },
];

const AddRecordPage = () => {
  const [mode, setMode] = useState<'expense' | 'income'>('expense');
  const [activeCost, setActiveCost] = useState('fuelCost');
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
  const [showRoute, setShowRoute] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    requireLogin();
  }, []);

  const setField = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  const number = (key: string) => Number(form[key]) || 0;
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
    if (!form.income && mode === 'income') {
      Taro.showToast({ title: '先填运费金额', icon: 'none' });
      return;
    }
    if (mode === 'expense' && !number(activeCost)) {
      Taro.showToast({ title: '先填写支出金额', icon: 'none' });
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
      startCity: form.startCity || '未填起点',
      endCity: form.endCity || '未填终点',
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
    Taro.showToast({ title: '记录已保存', icon: 'success' });
    setTimeout(() => Taro.switchTab({ url: '/pages/index/index' }), 500);
    setLoading(false);
  };

  const formLine = (label: string, key: string, placeholder: string, digit = true) => (
    <View className="py-4 border-b border-gray-100">
      <View className="flex items-center justify-between">
        <Text className="block text-base font-semibold text-gray-800">{label}</Text>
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

  return (
    <View className="ylz-page pb-28">
      <View className="px-4 pt-4 pb-6 ylz-hero">
        <Text className="block text-center text-white text-lg font-semibold">记一单</Text>
      </View>

      <View className="px-4 mt-4">
        <View className="flex items-center justify-center gap-12 mb-4">
          <View className={`px-4 py-1 rounded-full ${mode === 'expense' ? 'bg-green-600' : 'bg-gray-100'}`} onClick={() => setMode('expense')}>
            <Text className={`block text-sm ${mode === 'expense' ? 'text-white' : 'text-gray-500'}`}>支出</Text>
          </View>
          <View className={`px-4 py-1 rounded-full ${mode === 'income' ? 'bg-green-600' : 'bg-gray-100'}`} onClick={() => setMode('income')}>
            <Text className={`block text-sm ${mode === 'income' ? 'text-white' : 'text-gray-500'}`}>收入</Text>
          </View>
        </View>

        {mode === 'expense' ? (
          <View>
            <Text className="block text-base font-semibold text-gray-900 mb-3">支出分类</Text>
            <View className="grid grid-cols-3 gap-3">
              {categories.map(item => {
                const Icon = item.icon;
                const active = activeCost === item.key;
                return (
                  <View
                    key={`${item.key}-${item.label}`}
                    className={`rounded-xl p-4 items-center border ${active ? 'border-green-500' : 'border-gray-100'}`}
                    style={{ backgroundColor: active ? item.bg : '#fff' }}
                    onClick={() => setActiveCost(item.key)}
                  >
                    <Icon size={28} color={item.color} />
                    <Text className="block text-sm font-semibold text-gray-800 mt-2">{item.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View className="ylz-card p-4 flex items-center gap-3">
            <View className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
              <WalletCards size={26} color="#08a64b" />
            </View>
            <View>
              <Text className="block text-base font-semibold text-gray-900">记运费收入</Text>
              <Text className="block text-sm text-gray-500 mt-1">填完路线后自动算净赚</Text>
            </View>
          </View>
        )}

        <Card className="ylz-card mt-4">
          <CardContent className="p-4">
            {mode === 'income' ? formLine('金额', 'income', '请输入金额') : formLine('金额', activeCost, '请输入金额')}
            {formLine('备注（选填）', 'remark', '请输入备注信息', false)}
            <View className="py-4" onClick={() => setShowRoute(!showRoute)}>
              <Text className="block text-green-700 text-sm">{showRoute ? '收起运单信息' : '补充路线和运费，计算整趟利润'}</Text>
            </View>
            {showRoute && (
              <>
                {formLine('运费', 'income', '这趟收多少钱')}
                {formLine('起点', 'startCity', '例如 北京', false)}
                {formLine('终点', 'endCity', '例如 天津', false)}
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

      <View className="fixed bottom-0 left-0 right-0 bg-gray-50 px-4 pt-3 pb-8">
        <Button className="w-full h-13 rounded-xl ylz-green-btn" onClick={save} disabled={loading}>
          <Text className="block text-white text-base">{loading ? '保存中...' : '保存记录'}</Text>
        </Button>
      </View>
    </View>
  );
};

export default AddRecordPage;
