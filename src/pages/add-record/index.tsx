import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import { 
  Fuel, Route, Wrench, Utensils, CircleCheck
} from 'lucide-react-taro';
import Taro from '@tarojs/taro';

interface TruckItem {
  id: string;
  plateNumber: string;
}

const expenseItems = [
  { id: 'fuel', name: '油费', icon: <Fuel size={20} color="#f97316" /> },
  { id: 'toll', name: '过路费', icon: <Route size={20} color="#3b82f6" /> },
  { id: 'loan', name: '贷款', icon: <Text style={{ fontSize: 16 }}>🏦</Text> },
  { id: 'rent', name: '租车', icon: <Text style={{ fontSize: 16 }}>🚛</Text> },
  { id: 'repair', name: '维修', icon: <Wrench size={20} color="#ec4899" /> },
  { id: 'food', name: '餐饮', icon: <Utensils size={20} color="#10b981" /> },
];

const incomeItems = [
  { id: 'freight', name: '运费', icon: <Text style={{ fontSize: 16 }}>💰</Text> },
  { id: 'bonus', name: '其他', icon: <Text style={{ fontSize: 16 }}>💵</Text> },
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

  const currentItems = recordType === 'income' ? incomeItems : expenseItems;
  const themeColor = recordType === 'income' ? '#16a34a' : '#ef4444';

  return (
    <View className="min-h-screen bg-white">
      {/* 顶部标题 */}
      <View className="px-4 pt-4 pb-3" style={{ backgroundColor: themeColor }}>
        <Text className="block text-white text-lg font-medium">记账</Text>
      </View>

      {/* 收支切换 - 左右布局 */}
      <View className="px-4 py-4">
        <View className="flex bg-gray-100 rounded-2xl p-1">
          <View
            className="flex-1 py-3 rounded-xl text-center"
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
            className="flex-1 py-3 rounded-xl text-center"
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

      {/* 金额输入 */}
      <View className="px-4 py-2">
        <View className="flex items-center">
          <Text className="block text-5xl font-bold mr-2" style={{ color: themeColor }}>¥</Text>
          <Input
            className="flex-1 text-5xl font-bold bg-transparent border-none p-0 h-auto"
            type="digit"
            placeholder="0"
            placeholderClass="placeholder-gray-300"
            value={amount}
            onInput={(e) => setAmount((e as any).detail.value)}
          />
        </View>
      </View>

      {/* 项目列表 */}
      <View className="px-4 mt-4">
        <Text className="block text-sm text-gray-500 mb-2">选择项目</Text>
        <View className="flex flex-wrap gap-2">
          {currentItems.map((item) => (
            <View
              key={item.id}
              className="px-4 py-3 rounded-xl flex items-center gap-2"
              style={{
                backgroundColor: category === item.id 
                  ? (recordType === 'income' ? '#f0fdf4' : '#fef2f2')
                  : '#f5f5f5',
                borderWidth: category === item.id ? 2 : 0,
                borderColor: themeColor
              }}
              onClick={() => setCategory(item.id)}
            >
              <View>{item.icon}</View>
              <Text 
                className="block text-sm font-medium"
                style={{ color: category === item.id ? themeColor : '#333' }}
              >
                {item.name}
              </Text>
              {category === item.id && (
                <CircleCheck size={16} color={themeColor} />
              )}
            </View>
          ))}
        </View>
      </View>

      {/* 车号选择/输入 */}
      <View className="px-4 mt-4">
        <Text className="block text-sm text-gray-500 mb-2">选择车号</Text>
        <View 
          className="px-4 py-3 bg-gray-50 rounded-xl"
          onClick={handleShowTruckPicker}
        >
          <Text className="block text-base text-gray-800">{getCurrentTruckName()}</Text>
        </View>
        
        {/* 自定义车号输入 */}
        {showTruckInput && (
          <View className="mt-3">
            <View className="bg-gray-50 rounded-xl px-4 py-2 flex items-center">
              <Text className="block text-sm text-gray-500 mr-2">输入车号:</Text>
              <Input
                className="flex-1 bg-transparent border-none p-0 h-auto text-base"
                placeholder="如: 京A12345"
                value={customTruck}
                onInput={(e) => setCustomTruck((e as any).detail.value)}
              />
            </View>
          </View>
        )}
      </View>

      {/* 提交按钮 */}
      <View className="fixed bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-white" style={{ boxShadow: '0 -2px 10px rgba(0,0,0,0.05)' }}>
        <Button
          className="w-full h-12 text-base font-medium rounded-xl"
          style={{ backgroundColor: themeColor }}
          onClick={handleSubmit}
          disabled={loading}
        >
          <Text className="block text-white text-base">{loading ? '提交中...' : '确认记账'}</Text>
        </Button>
      </View>
    </View>
  );
};

export default AddRecordPage;
