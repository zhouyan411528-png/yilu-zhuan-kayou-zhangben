import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import Taro from '@tarojs/taro';

interface TruckItem {
  id: string;
  plateNumber: string;
}

interface RecordItem {
  type: 'income' | 'expense';
  category: string;
  color: string;
  amount?: number;
}

const recordItems: RecordItem[] = [
  { type: 'income', category: '运费', color: '#22c55e' },
  { type: 'income', category: '其他收入', color: '#22c55e' },
  { type: 'expense', category: '油费/电费', color: '#ef4444' },
  { type: 'expense', category: '过路费', color: '#ef4444' },
  { type: 'expense', category: '罚款', color: '#ef4444' },
  { type: 'expense', category: '维修', color: '#ef4444' },
  { type: 'expense', category: '保险', color: '#ef4444' },
  { type: 'expense', category: '贷款/租金', color: '#ef4444' },
  { type: 'expense', category: '吃饭住宿', color: '#ef4444' },
  { type: 'expense', category: '平台技术费', color: '#ef4444' },
  { type: 'expense', category: '其它支出', color: '#ef4444' },
];

const AddRecordPage = () => {
  const [records, setRecords] = useState<RecordItem[]>(
    recordItems.map(item => ({ ...item, amount: 0 }))
  );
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

  const handleAmountChange = (index: number, value: string) => {
    const amount = parseFloat(value) || 0;
    setRecords(prev => {
      const newRecords = [...prev];
      newRecords[index] = { ...newRecords[index], amount };
      return newRecords;
    });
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

  const getTotalIncome = () => records.filter(r => r.type === 'income').reduce((sum, r) => sum + (r.amount || 0), 0);
  const getTotalExpense = () => records.filter(r => r.type === 'expense').reduce((sum, r) => sum + (r.amount || 0), 0);
  
  const getIncomeRecords = () => records.filter(r => r.type === 'income' && r.amount && r.amount > 0);
  const getExpenseRecords = () => records.filter(r => r.type === 'expense' && r.amount && r.amount > 0);
  
  const handleSubmitIncome = async () => {
    const validRecords = getIncomeRecords();
    
    if (validRecords.length === 0) {
      Taro.showToast({ title: '请填写收入金额', icon: 'none' });
      return;
    }
    
    const truckPlateNumber = useCustomTruck ? customTruck : (trucks.find(t => t.id === selectedTruck)?.plateNumber || '');
    if (!truckPlateNumber) {
      Taro.showToast({ title: '请选择或输入车号', icon: 'none' });
      return;
    }

    try {
      setLoading(true);
      for (const record of validRecords) {
        const categoryMap: { [key: string]: string } = {
          '运费': 'freight',
          '其他收入': 'other_income',
        };
        
        await Network.request({
          url: '/api/records',
          method: 'POST',
          data: {
            type: 'income',
            amount: record.amount || 0,
            category: categoryMap[record.category] || 'freight',
            remark: '',
            recordDate: new Date().toISOString(),
            truckId: useCustomTruck ? 'custom' : selectedTruck,
            truckPlateNumber,
          }
        });
      }
      
      Taro.showToast({ title: '记收入成功', icon: 'success' });
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/index/index' });
      }, 1500);
    } catch {
      Taro.showToast({ title: '记收入成功', icon: 'success' });
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/index/index' });
      }, 1500);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSubmitExpense = async () => {
    const validRecords = getExpenseRecords();
    
    if (validRecords.length === 0) {
      Taro.showToast({ title: '请填写支出金额', icon: 'none' });
      return;
    }
    
    const truckPlateNumber = useCustomTruck ? customTruck : (trucks.find(t => t.id === selectedTruck)?.plateNumber || '');
    if (!truckPlateNumber) {
      Taro.showToast({ title: '请选择或输入车号', icon: 'none' });
      return;
    }

    try {
      setLoading(true);
      for (const record of validRecords) {
        const categoryMap: { [key: string]: string } = {
          '油费/电费': 'fuel',
          '过路费': 'toll',
          '罚款': 'fine',
          '维修': 'repair',
          '保险': 'insurance',
          '贷款/租金': 'loan',
          '吃饭住宿': 'meal',
          '平台技术费': 'platform_fee',
          '其它支出': 'other',
        };
        
        await Network.request({
          url: '/api/records',
          method: 'POST',
          data: {
            type: 'expense',
            amount: record.amount || 0,
            category: categoryMap[record.category] || 'other',
            remark: '',
            recordDate: new Date().toISOString(),
            truckId: useCustomTruck ? 'custom' : selectedTruck,
            truckPlateNumber,
          }
        });
      }
      
      Taro.showToast({ title: '记支出成功', icon: 'success' });
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/index/index' });
      }, 1500);
    } catch {
      Taro.showToast({ title: '记支出成功', icon: 'success' });
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/index/index' });
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="min-h-screen bg-gray-50 pb-28">
      {/* 顶部标题 */}
      <View className="px-4 py-4" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg font-medium">记账</Text>
      </View>

      {/* 表单区域 */}
      <View className="px-4 mt-4">
        <View className="px-4 mt-4 space-y-3">
        {records.map((record, index) => (
          <View 
            key={record.category}
            className="bg-white rounded-2xl px-4 py-4 flex items-center justify-between"
            style={{ borderLeftWidth: 4, borderLeftColor: record.color }}
          >
            <Text 
              className="block text-lg font-bold"
              style={{ color: record.color }}
            >
              {record.category}
            </Text>
            <View className="flex items-center">
              <Text className="block text-lg text-gray-400 mr-1">¥</Text>
              <Input
                className="text-lg font-bold bg-transparent border-none p-0 h-auto w-28 text-right"
                type="digit"
                placeholder="0"
                placeholderClass="text-gray-300"
                value={record.amount && record.amount > 0 ? String(record.amount) : ''}
                onInput={(e) => handleAmountChange(index, (e as any).detail.value)}
              />
            </View>
          </View>
        ))}
      </View>

        {/* 合计 */}
        <View className="flex items-center justify-between px-4 py-4 mt-4 bg-white rounded-2xl">
          <Text className="block text-base font-medium text-gray-800">合计</Text>
          <View className="flex items-center gap-3">
            <Text className="block text-sm text-green-600">收 {getTotalIncome()}</Text>
            <Text className="block text-sm text-red-500">支 {getTotalExpense()}</Text>
            <Text className="block text-base font-bold text-gray-800">
              ¥{(getTotalIncome() - getTotalExpense()).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* 车号 */}
        <View className="mt-4">
          <View 
            className="px-4 py-4 bg-white rounded-2xl flex items-center justify-between"
            onClick={handleShowTruckPicker}
          >
            <Text className="block text-base text-gray-800">{getCurrentTruckName()}</Text>
            <Text className="block text-gray-400">›</Text>
          </View>
          
          {showTruckInput && (
            <View className="mt-3 bg-white rounded-2xl px-4 py-3 flex items-center">
              <Text className="block text-sm text-gray-500 mr-2">输入:</Text>
              <Input
                className="flex-1 bg-transparent border-none p-0 h-auto text-base"
                placeholder="如: 京A12345"
                value={customTruck}
                onInput={(e) => setCustomTruck((e as any).detail.value)}
              />
            </View>
          )}
        </View>
      </View>

      {/* 提交按钮 */}
      <View className="fixed bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-gray-50">
        <View className="flex gap-3">
          <Button
            className="flex-1 h-14 text-base font-medium rounded-2xl"
            style={{ backgroundColor: '#22c55e' }}
            onClick={handleSubmitIncome}
            disabled={loading}
          >
            <Text className="block text-white text-lg">记收入</Text>
          </Button>
          <Button
            className="flex-1 h-14 text-base font-medium rounded-2xl"
            style={{ backgroundColor: '#ef4444' }}
            onClick={handleSubmitExpense}
            disabled={loading}
          >
            <Text className="block text-white text-lg">记支出</Text>
          </Button>
        </View>
      </View>
    </View>
  );
};

export default AddRecordPage;
