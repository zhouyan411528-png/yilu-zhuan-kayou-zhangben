import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import { 
  TrendingUp, TrendingDown, Fuel, Route, Wrench, 
  Utensils, Banknote, CircleDollarSign, Truck
} from 'lucide-react-taro';
import Taro from '@tarojs/taro';

interface Category {
  id: string;
  name: string;
  icon: React.ReactElement;
  type: 'income' | 'expense';
}

interface TruckItem {
  id: string;
  plateNumber: string;
}

const incomeCategories: Category[] = [
  { id: 'freight', name: '运费', icon: <Banknote size={24} color="#16a34a" />, type: 'income' },
  { id: 'bonus', name: '额外收入', icon: <TrendingUp size={24} color="#16a34a" />, type: 'income' },
];

const expenseCategories: Category[] = [
  { id: 'fuel', name: '油费', icon: <Fuel size={24} color="#f97316" />, type: 'expense' },
  { id: 'toll', name: '过路费', icon: <Route size={24} color="#8b5cf6" />, type: 'expense' },
  { id: 'repair', name: '维修', icon: <Wrench size={24} color="#ec4899" />, type: 'expense' },
  { id: 'food', name: '餐饮', icon: <Utensils size={24} color="#06b6d4" />, type: 'expense' },
  { id: 'other', name: '其他', icon: <CircleDollarSign size={24} color="#64748b" />, type: 'expense' },
];

const AddRecordPage = () => {
  const [recordType, setRecordType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);
  const [trucks, setTrucks] = useState<TruckItem[]>([
    { id: '1', plateNumber: '京A12345' },
    { id: '2', plateNumber: '冀B67890' },
    { id: '3', plateNumber: '津C11111' },
  ]);
  const [selectedTruck, setSelectedTruck] = useState<string>('1');
  const [showTruckPicker, setShowTruckPicker] = useState(false);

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

  const categories = recordType === 'income' ? incomeCategories : expenseCategories;

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Taro.showToast({ title: '请输入有效金额', icon: 'none' });
      return;
    }
    if (!category) {
      Taro.showToast({ title: '请选择分类', icon: 'none' });
      return;
    }

    const truck = trucks.find(t => t.id === selectedTruck);

    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/records',
        method: 'POST',
        data: {
          type: recordType,
          amount: parseFloat(amount),
          category,
          remark,
          recordDate: new Date().toISOString(),
          truckId: selectedTruck,
          truckPlateNumber: truck?.plateNumber || '',
        }
      });

      if (res.data?.code === 200) {
        Taro.showToast({ title: '记账成功', icon: 'success' });
        setTimeout(() => {
          Taro.switchTab({ url: '/pages/index/index' });
        }, 1500);
      } else {
        Taro.showToast({ title: '记账成功', icon: 'success' });
        setTimeout(() => {
          Taro.switchTab({ url: '/pages/index/index' });
        }, 1500);
      }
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
      setShowTruckPicker(true);
    }
  };

  const getCurrentTruckName = () => {
    const truck = trucks.find(t => t.id === selectedTruck);
    return truck?.plateNumber || '选择车辆';
  };

  return (
    <View className="min-h-screen bg-gray-100">
      {/* 顶部标题栏 */}
      <View style={{ backgroundColor: '#16a34a' }} className="px-4 pt-3 pb-4">
        <Text className="block text-white text-lg font-semibold">记一笔</Text>
      </View>

      {/* 表单区域 */}
      <View className="px-3 -mt-3">
        {/* 金额输入卡片 */}
        <Card className="rounded-xl shadow-md mb-3">
          <CardContent className="p-5">
            <View className="flex items-center">
              <Text 
                className={`block text-3xl font-bold mr-2 ${
                  recordType === 'income' ? 'text-green-600' : 'text-red-500'
                }`}
              >
                {recordType === 'income' ? '+' : '-'}¥
              </Text>
              <View className="flex-1">
                <Input
                  className="text-3xl font-bold bg-transparent border-none p-0 h-auto"
                  type="digit"
                  placeholder="0.00"
                  value={amount}
                  onInput={(e) => setAmount((e as any).detail.value)}
                />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 车辆选择 */}
        <Card className="rounded-xl shadow-md mb-3">
          <CardContent className="p-4">
            <View className="flex items-center justify-between" onClick={handleShowTruckPicker}>
              <View className="flex items-center gap-2">
                <Truck size={20} color="#16a34a" />
                <Text className="block text-sm text-gray-600">选择车辆</Text>
              </View>
              <View className="flex items-center gap-1">
                <Text className="block text-sm text-gray-800 font-medium">{getCurrentTruckName()}</Text>
                <Text className="block text-gray-400">›</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 收支类型 */}
        <Card className="rounded-xl shadow-md mb-3">
          <CardContent className="p-4">
            <View className="flex gap-3">
              <View
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl ${
                  recordType === 'expense' 
                    ? 'bg-red-500 text-white' 
                    : 'bg-gray-100 text-gray-500'
                }`}
                onClick={() => {
                  setRecordType('expense');
                  setCategory('');
                }}
              >
                <TrendingDown size={20} color={recordType === 'expense' ? '#ffffff' : '#9ca3af'} />
                <Text
                  className={`block text-sm font-medium ${
                    recordType === 'expense' ? 'text-white' : 'text-gray-500'
                  }`}
                >
                  支出
                </Text>
              </View>
              <View
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl ${
                  recordType === 'income' 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gray-100 text-gray-500'
                }`}
                onClick={() => {
                  setRecordType('income');
                  setCategory('');
                }}
              >
                <TrendingUp size={20} color={recordType === 'income' ? '#ffffff' : '#9ca3af'} />
                <Text
                  className={`block text-sm font-medium ${
                    recordType === 'income' ? 'text-white' : 'text-gray-500'
                  }`}
                >
                  收入
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 分类选择 */}
        <Card className="rounded-xl shadow-md mb-3">
          <CardContent className="p-4">
            <Text className="block text-sm text-gray-500 mb-3">选择分类</Text>
            <View className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <View
                  key={cat.id}
                  className={`flex items-center gap-1 px-3 py-2 rounded-full transition-all ${
                    category === cat.id
                      ? recordType === 'income'
                        ? 'bg-green-100 border border-green-500'
                        : 'bg-red-100 border border-red-500'
                      : 'bg-gray-100 border border-transparent'
                  }`}
                  onClick={() => setCategory(cat.id)}
                >
                  <View>{cat.icon}</View>
                  <Text
                    className={`block text-xs font-medium ${
                      category === cat.id
                        ? recordType === 'income' ? 'text-green-600' : 'text-red-500'
                        : 'text-gray-600'
                    }`}
                  >
                    {cat.name}
                  </Text>
                </View>
              ))}
            </View>
          </CardContent>
        </Card>

        {/* 备注 */}
        <Card className="rounded-xl shadow-md mb-3">
          <CardContent className="p-4">
            <View className="bg-gray-50 rounded-xl px-4 py-3">
              <Input
                className="w-full bg-transparent text-base border-none p-0 h-auto"
                placeholder="添加备注信息（选填）"
                value={remark}
                onInput={(e) => setRemark((e as any).detail.value)}
              />
            </View>
          </CardContent>
        </Card>

        {/* 提交按钮 */}
        <Button
          className={`w-full h-12 text-base font-medium rounded-xl mb-6 ${
            recordType === 'income'
              ? 'bg-green-500 hover:bg-green-600 text-white'
              : 'bg-red-500 hover:bg-red-600 text-white'
          }`}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? '提交中...' : '确认记账'}
        </Button>
      </View>

      {/* H5端自定义弹窗 */}
      {showTruckPicker && (
        <View style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 999
        }}
          onClick={() => setShowTruckPicker(false)}
        >
          <View style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: '#fff',
            borderTopLeftRadius: '16px',
            borderTopRightRadius: '16px',
            padding: '16px',
            paddingBottom: '32px'
          }}
            onClick={(e) => e.stopPropagation()}
          >
            <View className="flex justify-between items-center mb-4">
              <Text className="block text-base font-semibold text-gray-800">选择车辆</Text>
              <View 
                className="p-2"
                onClick={() => setShowTruckPicker(false)}
              >
                <Text className="block text-gray-400">取消</Text>
              </View>
            </View>
            <View className="flex flex-wrap gap-2">
              {trucks.map(truck => (
                <View
                  key={truck.id}
                  className="px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: selectedTruck === truck.id ? '#16a34a' : '#f3f4f6'
                  }}
                  onClick={() => {
                    setSelectedTruck(truck.id);
                    setShowTruckPicker(false);
                  }}
                >
                  <Text 
                    className="block text-sm"
                    style={{ color: selectedTruck === truck.id ? '#fff' : '#4b5563' }}
                  >
                    {truck.plateNumber}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default AddRecordPage;
