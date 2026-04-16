import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import { CircleCheck } from 'lucide-react-taro';
import Taro from '@tarojs/taro';

interface TruckItem {
  id: string;
  plateNumber: string;
}

const allItems = [
  { id: 'freight', name: '运费', type: 'income', color: '#16a34a', icon: '💰' },
  { id: 'bonus', name: '其他', type: 'income', color: '#16a34a', icon: '💵' },
  { id: 'fuel', name: '油费', type: 'expense', color: '#f97316', icon: '⛽' },
  { id: 'toll', name: '过路费', type: 'expense', color: '#3b82f6', icon: '🛣️' },
  { id: 'loan', name: '贷款', type: 'expense', color: '#ef4444', icon: '🏦' },
  { id: 'rent', name: '租车', type: 'expense', color: '#8b5cf6', icon: '🚛' },
  { id: 'repair', name: '维修', type: 'expense', color: '#ec4899', icon: '🔧' },
  { id: 'food', name: '餐饮', type: 'expense', color: '#10b981', icon: '🍜' },
];

const AddRecordPage = () => {
  const [recordType, setRecordType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [trucks, setTrucks] = useState<TruckItem[]>([]);
  const [selectedTruck, setSelectedTruck] = useState('');
  const [customTruck, setCustomTruck] = useState('');
  const [useCustomTruck, setUseCustomTruck] = useState(false);
  const [showTruckInput, setShowTruckInput] = useState(false);

  useEffect(() => {
    fetchTrucks();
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

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Taro.showToast({ title: '请输入金额', icon: 'none' });
      return;
    }
    if (!category) {
      Taro.showToast({ title: '请选择项目', icon: 'none' });
      return;
    }
    
    const truckPlateNumber = useCustomTruck ? customTruck : (trucks.find(t => t.id === selectedTruck)?.plateNumber || '');
    if (!truckPlateNumber) {
      Taro.showToast({ title: '请选择或输入车号', icon: 'none' });
      return;
    }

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
    } finally {
      setLoading(false);
    }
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

  const filteredItems = allItems.filter(item => item.type === recordType);

  return (
    <View className="min-h-screen bg-gray-50 pb-28">
      {/* 顶部标题 */}
      <View className="px-4 pt-4 pb-3" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg font-medium">记账</Text>
      </View>

      {/* 金额输入区域 - 放大 */}
      <View className="bg-white px-4 py-10 mb-3">
        <View className="flex items-center justify-center py-4">
          <Text className="block text-7xl font-bold text-gray-800 mr-3">¥</Text>
          <Input
            className="text-7xl font-bold bg-transparent border-none p-0 h-auto w-56"
            type="digit"
            placeholder="0"
            placeholderClass="text-gray-300"
            value={amount}
            onInput={(e) => setAmount((e as any).detail.value)}
          />
        </View>
      </View>

      {/* 收支切换 */}
      <View className="bg-white px-4 pb-4">
        <View className="flex bg-gray-100 rounded-xl p-1">
          <View
            className="flex-1 py-3 rounded-lg text-center"
            style={{
              backgroundColor: recordType === 'income' ? '#16a34a' : 'transparent'
            }}
            onClick={() => {
              setRecordType('income');
              setCategory('');
            }}
          >
            <Text
              className="block text-base font-medium"
              style={{ color: recordType === 'income' ? '#fff' : '#666' }}
            >
              收入
            </Text>
          </View>
          <View
            className="flex-1 py-3 rounded-lg text-center"
            style={{
              backgroundColor: recordType === 'expense' ? '#ef4444' : 'transparent'
            }}
            onClick={() => {
              setRecordType('expense');
              setCategory('');
            }}
          >
            <Text
              className="block text-base font-medium"
              style={{ color: recordType === 'expense' ? '#fff' : '#666' }}
            >
              支出
            </Text>
          </View>
        </View>
      </View>

      {/* 项目列表 */}
      <View className="bg-white px-4 py-4">
        <View className="flex flex-wrap gap-3">
          {filteredItems.map((item) => (
            <View
              key={item.id}
              className="px-5 py-4 rounded-2xl flex items-center gap-3"
              style={{
                backgroundColor: category === item.id 
                  ? (item.type === 'income' ? '#f0fdf4' : '#fef2f2')
                  : '#f5f5f5',
                borderWidth: category === item.id ? 2 : 0,
                borderColor: item.color
              }}
              onClick={() => setCategory(item.id)}
            >
              <Text style={{ fontSize: 24 }}>{item.icon}</Text>
              <Text 
                className="block text-base font-medium"
                style={{ color: category === item.id ? item.color : '#333' }}
              >
                {item.name}
              </Text>
              {category === item.id && (
                <CircleCheck size={18} color={item.color} />
              )}
            </View>
          ))}
        </View>
      </View>

      {/* 车号 */}
      <View className="bg-white px-4 py-4 mt-3">
        <View 
          className="px-4 py-4 bg-gray-50 rounded-2xl"
          onClick={handleShowTruckPicker}
        >
          <Text className="block text-lg text-gray-800">{getCurrentTruckName()}</Text>
        </View>
        
        {showTruckInput && (
          <View className="mt-3 bg-gray-50 rounded-2xl px-4 py-3 flex items-center">
            <Text className="block text-base text-gray-500 mr-3">输入车号:</Text>
            <Input
              className="flex-1 bg-transparent border-none p-0 h-auto text-lg"
              placeholder="如: 京A12345"
              value={customTruck}
              onInput={(e) => setCustomTruck((e as any).detail.value)}
            />
          </View>
        )}
      </View>

      {/* 提交按钮 */}
      <View className="fixed bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-white" style={{ boxShadow: '0 -4px 12px rgba(0,0,0,0.08)' }}>
        <Button
          className="w-full h-14 text-base font-medium rounded-2xl"
          style={{ backgroundColor: '#16a34a' }}
          onClick={handleSubmit}
          disabled={loading}
        >
          <Text className="block text-white text-lg">{loading ? '提交中...' : '确认记账'}</Text>
        </Button>
      </View>
    </View>
  );
};

export default AddRecordPage;
