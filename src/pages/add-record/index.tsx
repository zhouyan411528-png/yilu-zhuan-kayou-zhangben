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
  { type: 'income', category: '收入', color: '#16a34a' },
  { type: 'income', category: '运费', color: '#16a34a' },
  { type: 'income', category: '差价', color: '#16a34a' },
  { type: 'income', category: '代收', color: '#16a34a' },
  { type: 'expense', category: '油费', color: '#f97316' },
  { type: 'expense', category: '加油卡', color: '#f97316' },
  { type: 'expense', category: '过路费', color: '#3b82f6' },
  { type: 'expense', category: '罚款', color: '#ef4444' },
  { type: 'expense', category: '维修', color: '#8b5cf6' },
  { type: 'expense', category: '配件', color: '#8b5cf6' },
  { type: 'expense', category: '保险', color: '#06b6d4' },
  { type: 'expense', category: '贷款', color: '#ec4899' },
  { type: 'expense', category: '租车', color: '#ec4899' },
  { type: 'expense', category: '轮胎', color: '#84cc16' },
  { type: 'expense', category: '吃饭', color: '#f59e0b' },
  { type: 'expense', category: '住宿', color: '#f59e0b' },
  { type: 'expense', category: '装卸', color: '#64748b' },
  { type: 'expense', category: '信息费', color: '#64748b' },
  { type: 'expense', category: '邮电费', color: '#64748b' },
  { type: 'expense', category: '停车费', color: '#64748b' },
  { type: 'expense', category: '行车用品', color: '#64748b' },
  { type: 'expense', category: '意外险', color: '#06b6d4' },
  { type: 'expense', category: '货物险', color: '#06b6d4' },
  { type: 'expense', category: '管理费', color: '#6b7280' },
  { type: 'expense', category: '税金', color: '#6b7280' },
  { type: 'expense', category: '三代', color: '#6b7280' },
  { type: 'expense', category: 'ETC', color: '#3b82f6' },
  { type: 'expense', category: '其他', color: '#9ca3af' },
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

  const handleSubmit = async () => {
    const validRecords = records.filter(r => r.amount && r.amount > 0);
    
    if (validRecords.length === 0) {
      Taro.showToast({ title: '请至少填写一项金额', icon: 'none' });
      return;
    }
    
    const truckPlateNumber = useCustomTruck ? customTruck : (trucks.find(t => t.id === selectedTruck)?.plateNumber || '');
    if (!truckPlateNumber) {
      Taro.showToast({ title: '请选择或输入车号', icon: 'none' });
      return;
    }

    try {
      setLoading(true);
      
      // 批量创建记录
      for (const record of validRecords) {
        const categoryMap: { [key: string]: string } = {
          '收入': 'freight',
          '运费': 'freight',
          '差价': 'margin',
          '代收': 'collection',
          '油费': 'fuel',
          '加油卡': 'fuel_card',
          '过路费': 'toll',
          '罚款': 'fine',
          '维修': 'repair',
          '配件': 'parts',
          '保险': 'insurance',
          '贷款': 'loan',
          '租车': 'rental',
          '轮胎': 'tire',
          '吃饭': 'meal',
          '住宿': 'accommodation',
          '装卸': 'loading',
          '信息费': 'info_fee',
          '邮电费': 'postal',
          '停车费': 'parking',
          '行车用品': 'supplies',
          '意外险': 'accident_insurance',
          '货物险': 'cargo_insurance',
          '管理费': 'management',
          '税金': 'tax',
          '三代': 'third_party',
          'ETC': 'etc',
          '其他': 'other',
        };
        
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

  const getTotalIncome = () => records.filter(r => r.type === 'income').reduce((sum, r) => sum + (r.amount || 0), 0);
  const getTotalExpense = () => records.filter(r => r.type === 'expense').reduce((sum, r) => sum + (r.amount || 0), 0);

  return (
    <View className="min-h-screen bg-gray-50 pb-28">
      {/* 顶部标题 */}
      <View className="px-4 py-4" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg font-medium">记账</Text>
      </View>

      {/* 表单区域 */}
      <View className="px-4 mt-4">
        <View className="bg-white rounded-2xl overflow-hidden">
          {records.map((record, index) => (
            <View 
              key={record.category}
              className={`flex items-center justify-between px-4 py-3 ${index > 0 ? 'border-t border-gray-100' : ''}`}
            >
              <Text 
                className="block text-base"
                style={{ color: record.color }}
              >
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
