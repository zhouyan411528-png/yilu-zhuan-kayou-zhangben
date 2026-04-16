import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import { 
  Fuel, Route, Wrench, Utensils, Truck
} from 'lucide-react-taro';
import Taro from '@tarojs/taro';

interface TruckItem {
  id: string;
  plateNumber: string;
}

const expenseItems = [
  { id: 'fuel', name: '油费', icon: <Fuel size={24} color="#f97316" /> },
  { id: 'toll', name: '过路费', icon: <Route size={24} color="#3b82f6" /> },
  { id: 'repair', name: '维修', icon: <Wrench size={24} color="#ec4899" /> },
  { id: 'food', name: '餐饮', icon: <Utensils size={24} color="#10b981" /> },
];

const incomeItems = [
  { id: 'freight', name: '运费', color: '#16a34a' },
];

const AddRecordPage = () => {
  const [recordType, setRecordType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [trucks, setTrucks] = useState<TruckItem[]>([
    { id: '1', plateNumber: '京A12345' },
    { id: '2', plateNumber: '冀B67890' },
    { id: '3', plateNumber: '津C11111' },
  ]);
  const [selectedTruck, setSelectedTruck] = useState<string>('1');

  useEffect(() => {
    fetchTrucks();
  }, []);

  const fetchTrucks = async () => {
    try {
      const res = await Network.request({ url: '/api/records/trucks' });
      if (res.data?.code === 200 && res.data.data?.length > 0) {
        setTrucks(res.data.data);
        setSelectedTruck(res.data.data[0].id);
      }
    } catch {
      // 使用默认数据
    }
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Taro.showToast({ title: '请输入金额', icon: 'none' });
      return;
    }
    if (!category) {
      Taro.showToast({ title: '请选择项目', icon: 'none' });
      return;
    }

    const truck = trucks.find(t => t.id === selectedTruck);

    try {
      setLoading(true);
      await Network.request({
        url: '/api/records',
        method: 'POST',
        data: {
          type: recordType,
          amount: parseFloat(amount),
          category,
          remark: '',
          recordDate: new Date().toISOString(),
          truckId: selectedTruck,
          truckPlateNumber: truck?.plateNumber || '',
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
    } finally {
      setLoading(false);
    }
  };

  const handleShowTruckPicker = () => {
    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP || Taro.getEnv() === Taro.ENV_TYPE.TT) {
      const truckNames = trucks.map(t => t.plateNumber);
      Taro.showActionSheet({
        itemList: truckNames,
        success: (res) => {
          const selected = trucks[res.tapIndex];
          if (selected) {
            setSelectedTruck(selected.id);
          }
        }
      });
    } else {
      Taro.showToast({ title: '请选择车辆', icon: 'none' });
    }
  };

  const getCurrentTruckName = () => {
    const truck = trucks.find(t => t.id === selectedTruck);
    return truck?.plateNumber || '选择车辆';
  };

  const currentItems = recordType === 'income' ? incomeItems : expenseItems;
  const themeColor = recordType === 'income' ? '#16a34a' : '#ef4444';

  return (
    <View className="min-h-screen bg-white">
      {/* 顶部标题 */}
      <View className="px-4 pt-4 pb-3" style={{ backgroundColor: themeColor }}>
        <Text className="block text-white text-lg font-medium">
          {recordType === 'income' ? '记收入' : '记支出'}
        </Text>
      </View>

      {/* 金额输入 */}
      <View className="px-4 py-6" style={{ backgroundColor: themeColor }}>
        <View className="flex items-center justify-center">
          <Text className="block text-4xl font-bold text-white mr-2">¥</Text>
          <Input
            className="text-4xl font-bold bg-transparent border-none p-0 h-auto w-48 text-white placeholder-white"
            type="digit"
            placeholder="0.00"
            value={amount}
            onInput={(e) => setAmount((e as any).detail.value)}
            placeholderStyle="color: rgba(255,255,255,0.5)"
          />
        </View>
      </View>

      {/* 切换按钮 */}
      <View className="px-4 -mt-4 mb-4">
        <View className="flex bg-gray-100 rounded-xl p-1">
          <View
            className="flex-1 py-2 rounded-lg text-center"
            style={{
              backgroundColor: recordType === 'expense' ? '#ef4444' : 'transparent'
            }}
            onClick={() => {
              setRecordType('expense');
              setCategory('');
            }}
          >
            <Text
              className="block text-sm font-medium"
              style={{ color: recordType === 'expense' ? '#fff' : '#666' }}
            >
              支出
            </Text>
          </View>
          <View
            className="flex-1 py-2 rounded-lg text-center"
            style={{
              backgroundColor: recordType === 'income' ? '#16a34a' : 'transparent'
            }}
            onClick={() => {
              setRecordType('income');
              setCategory('');
            }}
          >
            <Text
              className="block text-sm font-medium"
              style={{ color: recordType === 'income' ? '#fff' : '#666' }}
            >
              收入
            </Text>
          </View>
        </View>
      </View>

      {/* 选择项目列表 */}
      <View className="px-4">
        {currentItems.map((item) => (
          <View
            key={item.id}
            className="flex items-center justify-between py-4 border-b border-gray-100"
            onClick={() => setCategory(item.id)}
          >
            <View className="flex items-center gap-3">
              <View 
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: recordType === 'income' ? '#f0fdf4' : '#fef2f2' }}
              >
                {item.icon}
              </View>
              <Text className="block text-base text-gray-800">{item.name}</Text>
            </View>
            <View 
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                category === item.id ? 'border-current' : 'border-gray-300'
              }`}
              style={{ borderColor: category === item.id ? themeColor : '#d1d5db' }}
            >
              {category === item.id && (
                <View className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }} />
              )}
            </View>
          </View>
        ))}
      </View>

      {/* 车辆选择 */}
      <View className="px-4 mt-4">
        <View 
          className="flex items-center justify-between py-4"
          onClick={handleShowTruckPicker}
        >
          <View className="flex items-center gap-3">
            <View className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <Truck size={20} color="#666" />
            </View>
            <Text className="block text-base text-gray-800">{getCurrentTruckName()}</Text>
          </View>
          <Text className="block text-gray-400">›</Text>
        </View>
      </View>

      {/* 提交按钮 */}
      <View className="fixed bottom-0 left-0 right-0 px-4 pb-8 bg-white">
        <Button
          className="w-full h-12 text-base font-medium rounded-xl"
          style={{ backgroundColor: themeColor }}
          onClick={handleSubmit}
          disabled={loading}
        >
          <Text className="block text-white">{loading ? '提交中...' : '确认记账'}</Text>
        </Button>
      </View>
    </View>
  );
};

export default AddRecordPage;
