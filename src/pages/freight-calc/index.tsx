import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Taro from '@tarojs/taro';

interface CalculationRecord {
  id: string;
  freight: number;
  mileage: number;
  fuelConsumption: number;
  fuelPrice: number;
  tollCoefficient: number;
  misc: number;
  totalCost: number;
  profit: number;
  profitPerKm: number;
  createdAt: string;
}

const FREIGHT_FORMULA_KEY = 'freight_formula_params';

const defaultParams = {
  fuelConsumption: 35, // 升/百公里
  fuelPrice: 7, // 油价
  tollCoefficient: 0.45, // 高速费系数
};

export default function FreightCalculator() {
  const [freight, setFreight] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelConsumption, setFuelConsumption] = useState(String(defaultParams.fuelConsumption));
  const [fuelPrice, setFuelPrice] = useState(String(defaultParams.fuelPrice));
  const [tollCoefficient, setTollCoefficient] = useState(String(defaultParams.tollCoefficient));
  const [misc, setMisc] = useState('');
  const [records, setRecords] = useState<CalculationRecord[]>([]);

  // 计算结果
  const fuelCost = mileage ? (parseFloat(mileage) / 100) * parseFloat(fuelConsumption || '0') * parseFloat(fuelPrice || '0') : 0;
  const tollCost = mileage ? parseFloat(mileage) * parseFloat(tollCoefficient || '0') : 0;
  const totalCost = fuelCost + tollCost + (parseFloat(misc) || 0);
  const profit = (parseFloat(freight) || 0) - totalCost;
  const profitPerKm = mileage ? profit / parseFloat(mileage) : 0;
  const suggestedPrice = totalCost + totalCost * 0.1; // 建议10%利润

  useEffect(() => {
    loadSavedParams();
    loadRecords();
  }, []);

  const loadSavedParams = () => {
    try {
      const saved = Taro.getStorageSync(FREIGHT_FORMULA_KEY);
      if (saved) {
        const params = JSON.parse(saved);
        setFuelConsumption(String(params.fuelConsumption || defaultParams.fuelConsumption));
        setFuelPrice(String(params.fuelPrice || defaultParams.fuelPrice));
        setTollCoefficient(String(params.tollCoefficient || defaultParams.tollCoefficient));
      }
    } catch {}
  };

  const saveParams = () => {
    try {
      Taro.setStorageSync(FREIGHT_FORMULA_KEY, JSON.stringify({
        fuelConsumption: parseFloat(fuelConsumption),
        fuelPrice: parseFloat(fuelPrice),
        tollCoefficient: parseFloat(tollCoefficient),
      }));
      Taro.showToast({ title: '系数已保存', icon: 'success' });
    } catch {}
  };

  const loadRecords = () => {
    try {
      const saved = Taro.getStorageSync('freight_records');
      if (saved) {
        setRecords(JSON.parse(saved));
      }
    } catch {}
  };

  const saveRecord = () => {
    if (!freight || !mileage) {
      Taro.showToast({ title: '请输入运费和里程', icon: 'none' });
      return;
    }
    const record: CalculationRecord = {
      id: Date.now().toString(),
      freight: parseFloat(freight),
      mileage: parseFloat(mileage),
      fuelConsumption: parseFloat(fuelConsumption),
      fuelPrice: parseFloat(fuelPrice),
      tollCoefficient: parseFloat(tollCoefficient),
      misc: parseFloat(misc) || 0,
      totalCost,
      profit,
      profitPerKm,
      createdAt: new Date().toLocaleDateString(),
    };
    const newRecords = [record, ...records].slice(0, 10);
    setRecords(newRecords);
    try {
      Taro.setStorageSync('freight_records', JSON.stringify(newRecords));
    } catch {}
    Taro.showToast({ title: '已保存记录', icon: 'success' });
  };

  const loadRecord = (record: CalculationRecord) => {
    setFreight(String(record.freight));
    setMileage(String(record.mileage));
    setFuelConsumption(String(record.fuelConsumption));
    setFuelPrice(String(record.fuelPrice));
    setTollCoefficient(String(record.tollCoefficient));
    setMisc(String(record.misc));
  };

  const deleteRecord = (id: string) => {
    const newRecords = records.filter(r => r.id !== id);
    setRecords(newRecords);
    try {
      Taro.setStorageSync('freight_records', JSON.stringify(newRecords));
    } catch {}
  };

  return (
    <View className="min-h-screen bg-gray-50 pb-6">
      {/* 顶部 */}
      <View className="px-4 py-4" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg font-medium">运费粗计算</Text>
      </View>

      {/* 输入区域 */}
      <View className="px-4 mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <Text className="block text-base font-medium text-gray-800 mb-3">基本输入</Text>
            
            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">运费报价(元)</Text>
              <View className="flex items-center">
                <Text className="block text-sm text-gray-400 mr-1">¥</Text>
                <Input
                  className="w-28 text-right bg-transparent border-none p-0 h-auto text-base font-medium"
                  type="digit"
                  placeholder="0"
                  value={freight}
                  onInput={(e: any) => setFreight(e.detail.value)}
                />
              </View>
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">里程(公里)</Text>
              <View className="flex items-center">
                <Input
                  className="w-28 text-right bg-transparent border-none p-0 h-auto text-base font-medium"
                  type="digit"
                  placeholder="0"
                  value={mileage}
                  onInput={(e: any) => setMileage(e.detail.value)}
                />
                <Text className="block text-sm text-gray-400 ml-1">km</Text>
              </View>
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">杂费(元)</Text>
              <View className="flex items-center">
                <Text className="block text-sm text-gray-400 mr-1">¥</Text>
                <Input
                  className="w-28 text-right bg-transparent border-none p-0 h-auto text-base font-medium"
                  type="digit"
                  placeholder="0"
                  value={misc}
                  onInput={(e: any) => setMisc(e.detail.value)}
                />
              </View>
            </View>

            <Text className="block text-base font-medium text-gray-800 mt-4 mb-3">成本系数</Text>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">油耗(升/百公里)</Text>
              <View className="flex items-center">
                <Input
                  className="w-20 text-right bg-transparent border-none p-0 h-auto text-base font-medium"
                  type="digit"
                  value={fuelConsumption}
                  onInput={(e: any) => setFuelConsumption(e.detail.value)}
                />
              </View>
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">油价(元/升)</Text>
              <View className="flex items-center">
                <Input
                  className="w-20 text-right bg-transparent border-none p-0 h-auto text-base font-medium"
                  type="digit"
                  value={fuelPrice}
                  onInput={(e: any) => setFuelPrice(e.detail.value)}
                />
              </View>
            </View>

            <View className="flex items-center justify-between py-3">
              <Text className="block text-sm text-gray-600">高速费系数</Text>
              <View className="flex items-center">
                <Text className="block text-sm text-gray-400 mr-1">元/公里</Text>
                <Input
                  className="w-20 text-right bg-transparent border-none p-0 h-auto text-base font-medium"
                  type="digit"
                  value={tollCoefficient}
                  onInput={(e: any) => setTollCoefficient(e.detail.value)}
                />
              </View>
            </View>

            <Button className="w-full mt-3 h-10 rounded-xl bg-gray-100" onClick={saveParams}>
              <Text className="block text-gray-600 text-sm">保存为常用系数</Text>
            </Button>
          </CardContent>
        </Card>
      </View>

      {/* 计算结果 */}
      <View className="px-4 mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <Text className="block text-base font-medium text-gray-800 mb-3">预估结果</Text>
            
            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">油费成本</Text>
              <Text className="block text-sm font-medium text-gray-800">¥{fuelCost.toFixed(2)}</Text>
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">高速费</Text>
              <Text className="block text-sm font-medium text-gray-800">¥{tollCost.toFixed(2)}</Text>
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">杂费</Text>
              <Text className="block text-sm font-medium text-gray-800">¥{parseFloat(misc || '0').toFixed(2)}</Text>
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100 bg-gray-50 -mx-4 px-4">
              <Text className="block text-sm font-medium text-gray-700">预估总成本</Text>
              <Text className="block text-sm font-medium text-gray-800">¥{totalCost.toFixed(2)}</Text>
            </View>

            <View className="flex items-center justify-between py-3 mt-2 bg-gray-50 -mx-4 px-4">
              <Text className="block text-sm text-gray-600">运费报价</Text>
              <Text className="block text-sm font-medium text-gray-800">¥{parseFloat(freight || '0').toFixed(2)}</Text>
            </View>

            {/* 毛利 */}
            <View className={`mt-4 p-4 rounded-xl ${profit >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
              <View className="flex items-center justify-between">
                <Text className="block text-base font-medium text-gray-800">预估毛利</Text>
                <Text className={`block text-xl font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  ¥{profit.toFixed(2)}
                </Text>
              </View>
              <View className="flex items-center justify-between mt-2">
                <Text className="block text-sm text-gray-600">每公里利润</Text>
                <Text className={`block text-base font-medium ${profitPerKm >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {profitPerKm >= 0 ? '+' : ''}{profitPerKm.toFixed(2)}元/km
                </Text>
              </View>
            </View>

            {/* 亏损警告 */}
            {profit < 0 && (
              <View className="mt-3 p-3 bg-red-100 rounded-xl">
                <Text className="block text-sm text-red-600 font-medium">⚠️ 当前报价亏损</Text>
                <Text className="block text-sm text-red-500 mt-1">建议报价: ¥{suggestedPrice.toFixed(2)} (含10%利润)</Text>
              </View>
            )}

            <Button className="w-full mt-4 h-12 rounded-xl" style={{ backgroundColor: '#16a34a' }} onClick={saveRecord}>
              <Text className="block text-white font-medium">保存此估算</Text>
            </Button>
          </CardContent>
        </Card>
      </View>

      {/* 历史记录 */}
      {records.length > 0 && (
        <View className="px-4 mt-4">
          <Text className="block text-base font-medium text-gray-800 mb-3">历史记录</Text>
          {records.map((record) => (
            <Card key={record.id} className="rounded-xl mb-2">
              <CardContent className="p-3">
                <View className="flex items-center justify-between">
                  <View 
                    className="flex-1"
                    onClick={() => loadRecord(record)}
                  >
                    <View className="flex items-center gap-2">
                      <Text className="block text-sm font-medium text-gray-800">¥{record.freight}</Text>
                      <Text className="block text-xs text-gray-400">|</Text>
                      <Text className="block text-sm text-gray-600">{record.mileage}km</Text>
                      <Text className={`block text-sm font-medium ${record.profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {record.profit >= 0 ? '+' : ''}{record.profit.toFixed(0)}
                      </Text>
                    </View>
                    <Text className="block text-xs text-gray-400 mt-1">{record.createdAt}</Text>
                  </View>
                  <Text 
                    className="block text-sm text-red-500 px-2 py-1"
                    onClick={() => deleteRecord(record.id)}
                  >删除</Text>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}
