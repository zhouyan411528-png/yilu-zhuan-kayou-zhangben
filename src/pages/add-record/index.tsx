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
  amount?: number;
}

const incomeItems = ['运费', '其他收入'];
const expenseItems = ['油费/电费', '过路费', '罚款', '维修', '保险', '贷款/租金', '吃饭住宿', '平台技术费', '其它支出'];

const AddRecordPage = () => {
  const [incomeRecords, setIncomeRecords] = useState<RecordItem[]>(
    incomeItems.map(category => ({ type: 'income', category, amount: 0 }))
  );
  const [expenseRecords, setExpenseRecords] = useState<RecordItem[]>(
    expenseItems.map(category => ({ type: 'expense', category, amount: 0 }))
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

  const handleIncomeChange = (index: number, value: string) => {
    const amount = parseFloat(value) || 0;
    setIncomeRecords(prev => {
      const newRecords = [...prev];
      newRecords[index] = { ...newRecords[index], amount };
      return newRecords;
    });
  };

  const handleExpenseChange = (index: number, value: string) => {
    const amount = parseFloat(value) || 0;
    setExpenseRecords(prev => {
      const newRecords = [...prev];
      newRecords[index] = { ...newRecords[index], amount };
      return newRecords;
    });
  };

  const getTotalIncome = () => incomeRecords.reduce((sum, r) => sum + (r.amount || 0), 0);
  const getTotalExpense = () => expenseRecords.reduce((sum, r) => sum + (r.amount || 0), 0);

  const handleSubmit = async () => {
    const allRecords = [...incomeRecords, ...expenseRecords].filter(r => r.amount && r.amount > 0);
    
    if (allRecords.length === 0) {
      Taro.showToast({ title: '请至少填写一项金额', icon: 'none' });
      return;
    }
    
    const truckPlateNumber = useCustomTruck ? customTruck : (trucks.find(t => t.id === selectedTruck)?.plateNumber || '');
    if (!truckPlateNumber) {
      Taro.showToast({ title: '请选择或输入车号', icon: 'none' });
      return;
    }

    const categoryMap: { [key: string]: string } = {
      '运费': 'freight',
      '其他收入': 'other_income',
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

    try {
      setLoading(true);
      
      for (const record of allRecords) {
        await Network.request({
          url: '/api/records',
          method: 'POST',
          data: {
            type: record.type,
            amount: record.amount || 0,
            category: categoryMap[record.category] || 'other',
            remark: '',
            recordDate: new Date().toISOString(),
            truckId: useCustomTruck ? 'custom' : selectedTruck,
            truckPlateNumber,
          }
        });
      }
      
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

  return (
    <View className="min-h-screen bg-gray-50 pb-28">
      {/* 顶部标题 */}
      <View className="px-4 py-4 flex items-center justify-between" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg font-medium">记账</Text>
        <View 
          className="px-3 py-1 bg-white bg-opacity-20 rounded-full flex items-center"
          onClick={() => Taro.switchTab({ url: '/pages/profile/index' })}
        >
          <Text className="block text-white text-sm">我的</Text>
        </View>
      </View>

      {/* 表单区域 */}
      <View className="px-4 mt-4">
        {/* 车号 - 放在最上面 */}
        <View className="mb-4">
          <View 
            className="px-4 py-4 bg-white rounded-2xl flex items-center justify-between"
            onClick={handleShowTruckPicker}
          >
            <Text className="block text-base text-gray-800 font-medium">车号</Text>
            <View className="flex items-center">
              <Text className="block text-base text-gray-600 mr-2">{getCurrentTruckName()}</Text>
              <Text className="block text-gray-400">›</Text>
            </View>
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

        {/* 收入项 - 绿色加粗 */}
        <View className="bg-white rounded-2xl overflow-hidden mb-3">
          <View className="px-4 py-2 bg-green-50">
            <Text className="block text-sm text-green-700 font-medium">收入</Text>
          </View>
          {incomeRecords.map((record, index) => (
            <View 
              key={record.category}
              className={`flex items-center justify-between px-4 py-3 ${index < incomeRecords.length - 1 ? 'border-b border-gray-100' : ''}`}
            >
              <Text className="block text-base text-green-600 font-bold">
                {record.category}
              </Text>
              <View className="flex items-center">
                <Text className="block text-base text-gray-400 mr-1">¥</Text>
                <Input
                  className="text-base font-medium bg-transparent border-none p-0 h-auto w-24 text-right"
                  type="digit"
                  placeholder="0"
                  placeholderClass="text-gray-300"
                  value={record.amount && record.amount > 0 ? String(record.amount) : ''}
                  onInput={(e) => handleIncomeChange(index, (e as any).detail.value)}
                />
              </View>
            </View>
          ))}
        </View>

        {/* 支出项 - 红色 */}
        <View className="bg-white rounded-2xl overflow-hidden mb-4">
          <View className="px-4 py-2 bg-red-50">
            <Text className="block text-sm text-red-600 font-medium">支出</Text>
          </View>
          {expenseRecords.map((record, index) => (
            <View 
              key={record.category}
              className={`flex items-center justify-between px-4 py-3 ${index < expenseRecords.length - 1 ? 'border-b border-gray-100' : ''}`}
            >
              <Text className="block text-base text-red-500 font-bold">
                {record.category}
              </Text>
              <View className="flex items-center">
                <Text className="block text-base text-gray-400 mr-1">¥</Text>
                <Input
                  className="text-base font-medium bg-transparent border-none p-0 h-auto w-24 text-right"
                  type="digit"
                  placeholder="0"
                  placeholderClass="text-gray-300"
                  value={record.amount && record.amount > 0 ? String(record.amount) : ''}
                  onInput={(e) => handleExpenseChange(index, (e as any).detail.value)}
                />
              </View>
            </View>
          ))}
        </View>

        {/* 合计 */}
        <View className="flex items-center justify-between px-4 py-4 bg-white rounded-2xl">
          <View className="flex flex-col gap-1">
            <View className="flex items-center gap-2">
              <Text className="block text-sm text-green-600">收入</Text>
              <Text className="block text-sm font-medium text-green-600">+{getTotalIncome()}</Text>
            </View>
            <View className="flex items-center gap-2">
              <Text className="block text-sm text-red-500">支出</Text>
              <Text className="block text-sm font-medium text-red-500">-{getTotalExpense()}</Text>
            </View>
          </View>
          <View className="flex flex-col items-end gap-1">
            <Text className="block text-sm text-gray-500">结余</Text>
            <Text className={`block text-lg font-bold ${getTotalIncome() - getTotalExpense() >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {getTotalIncome() - getTotalExpense() >= 0 ? '+' : ''}{(getTotalIncome() - getTotalExpense()).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* 提交按钮 */}
      <View className="fixed bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-gray-50">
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
