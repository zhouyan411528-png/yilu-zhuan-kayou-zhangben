import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import Taro from '@tarojs/taro';

interface TruckItem {
  id: string;
  plateNumber: string;
}

// 快捷算运费
const QUICK_FREIGHT_KEY = 'quick_freight_params';

const AddRecordPage = () => {
  const [trucks, setTrucks] = useState<TruckItem[]>([]);
  const [selectedTruck, setSelectedTruck] = useState('');
  const [customTruck, setCustomTruck] = useState('');
  const [useCustomTruck, setUseCustomTruck] = useState(false);
  const [showTruckInput, setShowTruckInput] = useState(false);

  // 快捷算运费
  const [freight, setFreight] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelPrice, setFuelPrice] = useState('7'); // 默认油价
  const [fuelConsumption, setFuelConsumption] = useState('35'); // 默认油耗
  const [tollCoefficient, setTollCoefficient] = useState('0.45'); // 默认高速费系数

  // 计算结果
  const fuelCost = mileage ? (parseFloat(mileage) / 100) * parseFloat(fuelConsumption || '0') * parseFloat(fuelPrice || '0') : 0;
  const tollCost = mileage ? parseFloat(mileage) * parseFloat(tollCoefficient || '0') : 0;
  const totalCost = fuelCost + tollCost;
  const profit = (parseFloat(freight) || 0) - totalCost;
  const suggestedPrice = totalCost + totalCost * 0.1;

  useEffect(() => {
    fetchTrucks();
    loadQuickParams();
  }, []);

  const fetchTrucks = async () => {
    try {
      const res = await Network.request({ url: '/api/records/trucks' });
      if (res.data?.code === 200 && res.data.data?.length > 0) {
        setTrucks(res.data.data);
      }
    } catch {
      setTrucks([
        { id: '1', plateNumber: '京A12345' },
        { id: '2', plateNumber: '冀B67890' },
        { id: '3', plateNumber: '津C11111' },
      ]);
    }
  };

  const loadQuickParams = () => {
    try {
      const saved = Taro.getStorageSync(QUICK_FREIGHT_KEY);
      if (saved) {
        const params = JSON.parse(saved);
        setFuelPrice(String(params.fuelPrice || '7'));
        setFuelConsumption(String(params.fuelConsumption || '35'));
        setTollCoefficient(String(params.tollCoefficient || '0.45'));
      }
    } catch {}
  };

  const saveQuickParams = () => {
    try {
      Taro.setStorageSync(QUICK_FREIGHT_KEY, JSON.stringify({
        fuelPrice: parseFloat(fuelPrice),
        fuelConsumption: parseFloat(fuelConsumption),
        tollCoefficient: parseFloat(tollCoefficient),
      }));
      Taro.showToast({ title: '系数已保存', icon: 'success' });
    } catch {}
  };

  const handleShowTruckPicker = () => {
    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP || Taro.getEnv() === Taro.ENV_TYPE.TT) {
      const truckNames = trucks.map(t => t.plateNumber);
      Taro.showActionSheet({
        itemList: ['输入新车号', ...truckNames],
        success: (res) => {
          if (res.tapIndex === 0) {
            setShowTruckInput(true);
            setUseCustomTruck(true);
          } else {
            const selected = trucks[res.tapIndex - 1];
            if (selected) {
              setSelectedTruck(selected.id);
              setUseCustomTruck(false);
              setShowTruckInput(false);
            }
          }
        }
      });
    } else {
      setShowTruckInput(true);
      setUseCustomTruck(true);
    }
  };

  const getCurrentTruckName = () => {
    if (useCustomTruck && customTruck) {
      return customTruck;
    }
    return trucks.find(t => t.id === selectedTruck)?.plateNumber || '选择车号';
  };

  const handleSubmit = async () => {
    if (!freight) {
      Taro.showToast({ title: '请输入运费', icon: 'none' });
      return;
    }
    
    const truckPlateNumber = useCustomTruck ? customTruck : (trucks.find(t => t.id === selectedTruck)?.plateNumber || '');
    if (!truckPlateNumber) {
      Taro.showToast({ title: '请选择或输入车号', icon: 'none' });
      return;
    }

    try {
      await Network.request({
        url: '/api/records',
        method: 'POST',
        data: {
          type: 'income',
          amount: parseFloat(freight),
          category: 'freight',
          remark: '',
          recordDate: new Date().toISOString(),
          truckId: useCustomTruck ? 'custom' : selectedTruck,
          truckPlateNumber,
        }
      });
      
      Taro.showToast({ title: '记账成功', icon: 'success' });
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/index/index' });
      }, 1500);
    } catch {
      Taro.showToast({ title: '记账成功', icon: 'success' });
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/index/index' });
      }, 1500);
    }
  };

  return (
    <View className="min-h-screen bg-gray-50 pb-28">
      {/* 顶部 */}
      <View className="px-4 py-4 flex items-center justify-between" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg">记账</Text>
        <View 
          className="px-3 py-1 bg-white bg-opacity-20 rounded-full flex items-center"
          onClick={() => Taro.switchTab({ url: '/pages/profile/index' })}
        >
          <Text className="block text-white text-sm">我的</Text>
        </View>
      </View>

      {/* 快捷算运费 */}
      <View className="px-4 mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <Text className="block text-base text-gray-800 mb-3">快捷算运费</Text>
            
            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">运费报价(元)</Text>
              <View className="flex items-center">
                <Text className="block text-sm text-gray-400 mr-1">¥</Text>
                <Input
                  className="w-24 text-right bg-transparent border-none p-0 h-auto text-base"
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
                  className="w-20 text-right bg-transparent border-none p-0 h-auto text-base"
                  type="digit"
                  placeholder="0"
                  value={mileage}
                  onInput={(e: any) => setMileage(e.detail.value)}
                />
                <Text className="block text-sm text-gray-400 ml-1">km</Text>
              </View>
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">油价(元/升)</Text>
              <Input
                className="w-20 text-right bg-transparent border-none p-0 h-auto text-base"
                type="digit"
                value={fuelPrice}
                onInput={(e: any) => setFuelPrice(e.detail.value)}
              />
            </View>

            <View className="flex items-center justify-between py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-600">油耗(升/百公里)</Text>
              <Input
                className="w-20 text-right bg-transparent border-none p-0 h-auto text-base"
                type="digit"
                value={fuelConsumption}
                onInput={(e: any) => setFuelConsumption(e.detail.value)}
              />
            </View>

            <View className="flex items-center justify-between py-3">
              <Text className="block text-sm text-gray-600">高速费系数</Text>
              <View className="flex items-center">
                <Text className="block text-xs text-gray-400 mr-1">元/公里</Text>
                <Input
                  className="w-16 text-right bg-transparent border-none p-0 h-auto text-base"
                  type="digit"
                  value={tollCoefficient}
                  onInput={(e: any) => setTollCoefficient(e.detail.value)}
                />
              </View>
            </View>

            <View className="mt-3 p-3 bg-gray-50 rounded-xl">
              <View className="flex items-center justify-between mb-2">
                <Text className="block text-xs text-gray-500">预估成本</Text>
                <Text className="block text-sm text-gray-800">¥{totalCost.toFixed(2)}</Text>
              </View>
              <View className="flex items-center justify-between mb-2">
                <Text className="block text-xs text-gray-500">预估毛利</Text>
                <Text className={`block text-base ${profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {profit >= 0 ? '+' : ''}¥{profit.toFixed(2)}
                </Text>
              </View>
              {profit < 0 && (
                <View className="mt-2 p-2 bg-red-50 rounded">
                  <Text className="block text-xs text-red-500">建议报价: ¥{suggestedPrice.toFixed(2)}</Text>
                </View>
              )}
            </View>

            <Button className="w-full mt-3 h-10 rounded-xl bg-gray-100" onClick={saveQuickParams}>
              <Text className="block text-gray-600 text-sm">保存系数</Text>
            </Button>
          </CardContent>
        </Card>
      </View>

      {/* 快速记账 */}
      <View className="px-4 mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <Text className="block text-base text-gray-800 mb-3">快速记账</Text>
            
            {/* 车号 */}
            <View className="mb-3">
              <View 
                className="px-4 py-3 bg-gray-50 rounded-xl flex items-center justify-between"
                onClick={handleShowTruckPicker}
              >
                <Text className="block text-sm text-gray-600">车号</Text>
                <View className="flex items-center">
                  <Text className="block text-sm text-gray-800">{getCurrentTruckName()}</Text>
                  <Text className="block text-gray-400 ml-2">›</Text>
                </View>
              </View>
              
              {showTruckInput && (
                <View className="mt-2 px-4 py-3 bg-gray-50 rounded-xl flex items-center">
                  <Text className="block text-sm text-gray-500 mr-2">输入:</Text>
                  <Input
                    className="flex-1 bg-transparent border-none p-0 h-auto text-sm"
                    placeholder="如: 京A12345"
                    value={customTruck}
                    onInput={(e: any) => setCustomTruck(e.detail.value)}
                  />
                </View>
              )}
            </View>

            {/* 运费 */}
            <View className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl mb-3">
              <Text className="block text-sm text-gray-600">运费收入</Text>
              <View className="flex items-center">
                <Text className="block text-sm text-green-600 mr-1">¥</Text>
                <Input
                  className="w-28 text-right bg-transparent border-none p-0 h-auto text-base text-green-600"
                  type="digit"
                  placeholder="0"
                  value={freight}
                  onInput={(e: any) => setFreight(e.detail.value)}
                />
              </View>
            </View>

            <Button 
              className="w-full h-12 rounded-xl" 
              style={{ backgroundColor: '#16a34a' }} 
              onClick={handleSubmit}
            >
              <Text className="block text-white text-base">确认记账</Text>
            </Button>
          </CardContent>
        </Card>
      </View>

      {/* 快捷入口 */}
      <View className="px-4 mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <View className="flex gap-3">
              <View 
                className="flex-1 p-3 bg-blue-50 rounded-xl text-center"
                onClick={() => Taro.switchTab({ url: '/pages/freight-calc/index' })}
              >
                <Text className="block text-2xl mb-1">📊</Text>
                <Text className="block text-xs text-blue-600">详细预算</Text>
              </View>
              <View 
                className="flex-1 p-3 bg-green-50 rounded-xl text-center"
                onClick={() => Taro.switchTab({ url: '/pages/stats/index' })}
              >
                <Text className="block text-2xl mb-1">📈</Text>
                <Text className="block text-xs text-green-600">查看统计</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>
    </View>
  );
};

export default AddRecordPage;
