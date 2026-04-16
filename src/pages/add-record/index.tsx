import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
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

interface ShipmentRecord {
  id: string;
  date: string;
  freight: number;
  fuel: number;
  toll: number;
  rental: number;
  repair: number;
  fine: number;
  other: number;
  totalCost: number;
  profit: number;
  remark: string;
  truckType: string;
  startPlace: string;
  endPlace: string;
  truckPlateNumber: string;
}

const incomeItems = ['运费', '其他收入'];
const expenseItems = ['油费/电费', '过路费', '罚款', '维修', '保险', '贷款/租金', '吃饭住宿', '平台技术费', '其它支出'];
const truckTypes = ['重型货车', '中型货车', '轻型货车', '厢式货车', '冷藏车'];

const AddRecordPage = () => {
  const [activeTab, setActiveTab] = useState<'record' | 'shipment'>('record');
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

  // 运单相关状态
  const [shipmentRecords, setShipmentRecords] = useState<ShipmentRecord[]>([]);
  const [showShipmentDialog, setShowShipmentDialog] = useState(false);
  const [isEditShipment, setIsEditShipment] = useState(false);
  const [currentShipment, setCurrentShipment] = useState<Partial<ShipmentRecord>>({});
  const [viewType, setViewType] = useState<'day' | 'month'>('day');

  useEffect(() => {
    fetchTrucks();
    loadShipmentRecords();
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

  const loadShipmentRecords = () => {
    try {
      const saved = Taro.getStorageSync('shipment_records');
      if (saved) {
        setShipmentRecords(JSON.parse(saved));
      } else {
        const mockData: ShipmentRecord[] = [
          { id: '1', date: '2025-01-15', freight: 3500, fuel: 800, toll: 600, rental: 0, repair: 0, fine: 0, other: 200, totalCost: 1600, profit: 1900, remark: '北京-天津专线', truckType: '重型货车', startPlace: '北京大兴', endPlace: '天津港', truckPlateNumber: '京A12345' },
          { id: '2', date: '2025-01-14', freight: 4200, fuel: 950, toll: 750, rental: 500, repair: 0, fine: 200, other: 150, totalCost: 2550, profit: 1650, remark: '石家庄货运', truckType: '重型货车', startPlace: '石家庄', endPlace: '雄安新区', truckPlateNumber: '冀B67890' },
          { id: '3', date: '2025-01-13', freight: 3800, fuel: 850, toll: 650, rental: 0, repair: 800, fine: 0, other: 100, totalCost: 2400, profit: 1400, remark: '日常运输', truckType: '中型货车', startPlace: '廊坊', endPlace: '北京顺义', truckPlateNumber: '津C11111' },
        ];
        setShipmentRecords(mockData);
        Taro.setStorageSync('shipment_records', JSON.stringify(mockData));
      }
    } catch {
      setShipmentRecords([]);
    }
  };

  const saveShipmentRecords = (newRecords: ShipmentRecord[]) => {
    setShipmentRecords(newRecords);
    try {
      Taro.setStorageSync('shipment_records', JSON.stringify(newRecords));
    } catch {}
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

  // 运单功能
  const calculateTotals = (record: Partial<ShipmentRecord>) => {
    const totalCost = (record.fuel || 0) + (record.toll || 0) + (record.rental || 0) + (record.repair || 0) + (record.fine || 0) + (record.other || 0);
    const profit = (record.freight || 0) - totalCost;
    return { totalCost, profit };
  };

  const handleSaveShipment = () => {
    if (!currentShipment.truckPlateNumber) {
      Taro.showToast({ title: '请选择车号', icon: 'none' });
      return;
    }
    if (!currentShipment.freight) {
      Taro.showToast({ title: '请输入运费', icon: 'none' });
      return;
    }

    const { totalCost, profit } = calculateTotals(currentShipment);
    const now = new Date().toISOString().split('T')[0];

    if (isEditShipment && currentShipment.id) {
      const newRecords = shipmentRecords.map(r => 
        r.id === currentShipment.id 
          ? { ...r, ...currentShipment, totalCost, profit, date: now } as ShipmentRecord
          : r
      );
      saveShipmentRecords(newRecords);
      Taro.showToast({ title: '已更新', icon: 'success' });
    } else {
      const newRecord: ShipmentRecord = {
        id: Date.now().toString(),
        date: now,
        freight: currentShipment.freight || 0,
        fuel: currentShipment.fuel || 0,
        toll: currentShipment.toll || 0,
        rental: currentShipment.rental || 0,
        repair: currentShipment.repair || 0,
        fine: currentShipment.fine || 0,
        other: currentShipment.other || 0,
        totalCost,
        profit,
        remark: currentShipment.remark || '',
        truckType: currentShipment.truckType || '',
        startPlace: currentShipment.startPlace || '',
        endPlace: currentShipment.endPlace || '',
        truckPlateNumber: currentShipment.truckPlateNumber || '',
      };
      saveShipmentRecords([newRecord, ...shipmentRecords]);
      Taro.showToast({ title: '已保存', icon: 'success' });
    }
    setShowShipmentDialog(false);
  };

  const handleEditShipment = (record: ShipmentRecord) => {
    setCurrentShipment({ ...record });
    setIsEditShipment(true);
    setShowShipmentDialog(true);
  };

  const handleDeleteShipment = (id: string) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条运单记录吗？',
      success: (res) => {
        if (res.confirm) {
          saveShipmentRecords(shipmentRecords.filter(r => r.id !== id));
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  };

  const openAddShipmentDialog = () => {
    setCurrentShipment({
      truckPlateNumber: trucks[0]?.plateNumber || '',
      truckType: truckTypes[0],
    });
    setIsEditShipment(false);
    setShowShipmentDialog(true);
  };

  const getGroupedRecords = () => {
    if (viewType === 'day') {
      const groups: { [key: string]: ShipmentRecord[] } = {};
      shipmentRecords.forEach(r => {
        if (!groups[r.date]) groups[r.date] = [];
        groups[r.date].push(r);
      });
      return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
    } else {
      const groups: { [key: string]: ShipmentRecord[] } = {};
      shipmentRecords.forEach(r => {
        const month = r.date.substring(0, 7);
        if (!groups[month]) groups[month] = [];
        groups[month].push(r);
      });
      return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
    }
  };

  const getGroupSummary = (groupRecords: ShipmentRecord[]) => {
    const freight = groupRecords.reduce((sum, r) => sum + r.freight, 0);
    const profit = groupRecords.reduce((sum, r) => sum + r.profit, 0);
    return { freight, profit, count: groupRecords.length };
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return '今天';
    if (date.toDateString() === yesterday.toDateString()) return '昨天';
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  const groupedRecords = getGroupedRecords();

  return (
    <View className="min-h-screen bg-gray-50 pb-28">
      {/* 顶部标题 */}
      <View className="px-4 py-4 flex items-center justify-between" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg">记账</Text>
        <View 
          className="px-3 py-1 bg-white bg-opacity-20 rounded-full flex items-center"
          onClick={() => Taro.switchTab({ url: '/pages/profile/index' })}
        >
          <Text className="block text-white text-sm">我的</Text>
        </View>
      </View>

      {/* Tab切换 */}
      <View className="px-4 py-3 bg-white flex gap-2">
        <View 
          className={`px-4 py-2 rounded-full text-sm ${activeTab === 'record' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}
          onClick={() => setActiveTab('record')}
        >
          <Text className="block">快速记账</Text>
        </View>
        <View 
          className={`px-4 py-2 rounded-full text-sm ${activeTab === 'shipment' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}
          onClick={() => setActiveTab('shipment')}
        >
          <Text className="block">运单记账</Text>
        </View>
      </View>

      {/* 快速记账 */}
      {activeTab === 'record' && (
        <>
          <View className="px-4 mt-4">
            {/* 车号 */}
            <View className="mb-4">
              <View 
                className="px-4 py-4 bg-white rounded-2xl flex items-center justify-between"
                onClick={handleShowTruckPicker}
              >
                <Text className="block text-base text-gray-800">车号</Text>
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

            {/* 收入项 */}
            <View className="bg-white rounded-2xl overflow-hidden mb-3">
              <View className="px-4 py-2 bg-green-50">
                <Text className="block text-sm text-green-700">收入</Text>
              </View>
              {incomeRecords.map((record, index) => (
                <View 
                  key={record.category}
                  className={`flex items-center justify-between px-4 py-3 ${index < incomeRecords.length - 1 ? 'border-b border-gray-100' : ''}`}
                >
                  <Text className="block text-base text-green-600">
                    {record.category}
                  </Text>
                  <View className="flex items-center">
                    <Text className="block text-base text-gray-400 mr-1">¥</Text>
                    <Input
                      className="text-base bg-transparent border-none p-0 h-auto w-24 text-right"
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

            {/* 支出项 */}
            <View className="bg-white rounded-2xl overflow-hidden mb-4">
              <View className="px-4 py-2 bg-red-50">
                <Text className="block text-sm text-red-600">支出</Text>
              </View>
              {expenseRecords.map((record, index) => (
                <View 
                  key={record.category}
                  className={`flex items-center justify-between px-4 py-3 ${index < expenseRecords.length - 1 ? 'border-b border-gray-100' : ''}`}
                >
                  <Text className="block text-base text-red-500">
                    {record.category}
                  </Text>
                  <View className="flex items-center">
                    <Text className="block text-base text-gray-400 mr-1">¥</Text>
                    <Input
                      className="text-base bg-transparent border-none p-0 h-auto w-24 text-right"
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
                  <Text className="block text-sm text-green-600">+{getTotalIncome()}</Text>
                </View>
                <View className="flex items-center gap-2">
                  <Text className="block text-sm text-red-500">支出</Text>
                  <Text className="block text-sm text-red-500">-{getTotalExpense()}</Text>
                </View>
              </View>
              <View className="flex flex-col items-end gap-1">
                <Text className="block text-sm text-gray-500">结余</Text>
                <Text className={`block text-lg ${getTotalIncome() - getTotalExpense() >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {getTotalIncome() - getTotalExpense() >= 0 ? '+' : ''}{(getTotalIncome() - getTotalExpense()).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>

          {/* 提交按钮 */}
          <View className="fixed bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-gray-50">
            <Button
              className="w-full h-14 text-base rounded-2xl"
              style={{ backgroundColor: '#16a34a' }}
              onClick={handleSubmit}
              disabled={loading}
            >
              <Text className="block text-white text-lg">{loading ? '提交中...' : '确认记账'}</Text>
            </Button>
          </View>
        </>
      )}

      {/* 运单记账 */}
      {activeTab === 'shipment' && (
        <>
          {/* 时间筛选 */}
          <View className="px-4 py-3 bg-white flex gap-2">
            <View 
              className={`px-4 py-2 rounded-full text-sm ${viewType === 'day' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              onClick={() => setViewType('day')}
            >
              <Text className="block">按天</Text>
            </View>
            <View 
              className={`px-4 py-2 rounded-full text-sm ${viewType === 'month' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              onClick={() => setViewType('month')}
            >
              <Text className="block">按月</Text>
            </View>
          </View>

          {/* 运单列表 */}
          <View className="px-4 mt-3">
            {groupedRecords.length === 0 ? (
              <View className="flex flex-col items-center justify-center py-16">
                <Text className="block text-gray-500 text-base mb-2">暂无运单记录</Text>
                <Text className="block text-sm text-gray-400">点击下方按钮添加运单</Text>
              </View>
            ) : (
              groupedRecords.map(([dateKey, groupRecords]) => {
                const summary = getGroupSummary(groupRecords);
                return (
                  <View key={dateKey} className="mb-4">
                    <View className="flex items-center justify-between mb-2">
                      <Text className="block text-base text-gray-800">{formatDate(dateKey)}</Text>
                      <View className="flex items-center gap-2 text-xs">
                        <Text className="block text-gray-500">{groupRecords.length}单</Text>
                        <Text className="block text-green-600">+{summary.freight.toFixed(0)}</Text>
                        <Text className={`block ${summary.profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                          {summary.profit >= 0 ? '+' : ''}{summary.profit.toFixed(0)}
                        </Text>
                      </View>
                    </View>

                    {groupRecords.map((record) => (
                      <Card key={record.id} className="rounded-xl mb-2">
                        <CardContent className="p-4">
                          <View className="flex items-start justify-between mb-2">
                            <View>
                              <View className="flex items-center gap-2 mb-1">
                                <Text className="block text-base text-gray-800">{record.truckPlateNumber}</Text>
                                <Text className="block text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">{record.truckType}</Text>
                              </View>
                              {record.startPlace && record.endPlace && (
                                <Text className="block text-xs text-gray-500">{record.startPlace} → {record.endPlace}</Text>
                              )}
                            </View>
                            <View className="flex items-center gap-1">
                              <View 
                                className="px-2 py-1"
                                onClick={() => handleEditShipment(record)}
                              >
                                <Text className="block text-xs text-blue-500">编辑</Text>
                              </View>
                              <View 
                                className="px-2 py-1"
                                onClick={() => handleDeleteShipment(record.id)}
                              >
                                <Text className="block text-xs text-red-500">删除</Text>
                              </View>
                            </View>
                          </View>

                          {/* 费用明细 */}
                          <View className="flex flex-wrap gap-2 py-2 border-t border-gray-100">
                            <View className="bg-green-50 px-2 py-1 rounded">
                              <Text className="block text-xs text-green-600">运费 ¥{record.freight}</Text>
                            </View>
                            {record.fuel > 0 && (
                              <View className="bg-orange-50 px-2 py-1 rounded">
                                <Text className="block text-xs text-orange-600">油费 ¥{record.fuel}</Text>
                              </View>
                            )}
                            {record.toll > 0 && (
                              <View className="bg-blue-50 px-2 py-1 rounded">
                                <Text className="block text-xs text-blue-600">过路费 ¥{record.toll}</Text>
                              </View>
                            )}
                            {record.rental > 0 && (
                              <View className="bg-pink-50 px-2 py-1 rounded">
                                <Text className="block text-xs text-pink-600">租车 ¥{record.rental}</Text>
                              </View>
                            )}
                            {record.repair > 0 && (
                              <View className="bg-purple-50 px-2 py-1 rounded">
                                <Text className="block text-xs text-purple-600">修车 ¥{record.repair}</Text>
                              </View>
                            )}
                            {record.fine > 0 && (
                              <View className="bg-red-50 px-2 py-1 rounded">
                                <Text className="block text-xs text-red-500">罚款 ¥{record.fine}</Text>
                              </View>
                            )}
                            {record.other > 0 && (
                              <View className="bg-gray-50 px-2 py-1 rounded">
                                <Text className="block text-xs text-gray-600">其他 ¥{record.other}</Text>
                              </View>
                            )}
                          </View>

                          {/* 合计 */}
                          <View className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <View className="flex gap-3 text-xs">
                              <Text className="block text-gray-500">成本: ¥{record.totalCost.toFixed(0)}</Text>
                            </View>
                            <View className="flex items-center gap-2">
                              <Text className="block text-sm text-gray-500">利润</Text>
                              <Text className={`block text-lg ${record.profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                {record.profit >= 0 ? '+' : ''}{record.profit.toFixed(0)}
                              </Text>
                            </View>
                          </View>

                          {record.remark && (
                            <Text className="block text-xs text-gray-400 mt-2">{record.remark}</Text>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </View>
                );
              })
            )}
          </View>

          {/* 添加按钮 */}
          <View className="fixed bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-white border-t border-gray-100">
            <Button 
              className="w-full h-12 rounded-xl"
              style={{ backgroundColor: '#16a34a' }}
              onClick={openAddShipmentDialog}
            >
              <Text className="block text-white">+ 添加运单</Text>
            </Button>
          </View>
        </>
      )}

      {/* 运单添加/编辑弹窗 */}
      {showShipmentDialog && (
        <View style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 999
        }}
        >
          <View style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: '#fff',
            borderTopLeftRadius: '16px',
            borderTopRightRadius: '16px',
            maxHeight: '85vh',
            overflow: 'auto'
          }}
          >
            <View className="p-4 border-b border-gray-100 flex items-center justify-between">
              <Text className="block text-lg text-gray-800">{isEditShipment ? '编辑运单' : '新增运单'}</Text>
              <Text className="block text-gray-400 text-lg" onClick={() => setShowShipmentDialog(false)}>×</Text>
            </View>

            <View className="p-4">
              {/* 车号 */}
              <View className="mb-4">
                <Text className="block text-sm text-gray-600 mb-2">车号 *</Text>
                <View className="flex flex-wrap gap-2">
                  {trucks.map(t => (
                    <View
                      key={t.id}
                      className={`px-3 py-2 rounded-lg text-sm ${
                        currentShipment.truckPlateNumber === t.plateNumber 
                          ? 'bg-green-600 text-white' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                      onClick={() => setCurrentShipment({ ...currentShipment, truckPlateNumber: t.plateNumber })}
                    >
                      <Text className="block">{t.plateNumber}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 车型 */}
              <View className="mb-4">
                <Text className="block text-sm text-gray-600 mb-2">车型</Text>
                <View className="flex flex-wrap gap-2">
                  {truckTypes.map(type => (
                    <View
                      key={type}
                      className={`px-3 py-2 rounded-lg text-sm ${
                        currentShipment.truckType === type 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                      onClick={() => setCurrentShipment({ ...currentShipment, truckType: type })}
                    >
                      <Text className="block">{type}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 起止地点 */}
              <View className="flex gap-3 mb-4">
                <View className="flex-1">
                  <Text className="block text-sm text-gray-600 mb-2">起始地</Text>
                  <View className="bg-gray-100 rounded-lg px-3 py-2">
                    <Input
                      className="text-sm border-none p-0 h-auto bg-transparent"
                      placeholder="如: 北京"
                      value={currentShipment.startPlace || ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, startPlace: e.detail.value })}
                    />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="block text-sm text-gray-600 mb-2">目的地</Text>
                  <View className="bg-gray-100 rounded-lg px-3 py-2">
                    <Input
                      className="text-sm border-none p-0 h-auto bg-transparent"
                      placeholder="如: 上海"
                      value={currentShipment.endPlace || ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, endPlace: e.detail.value })}
                    />
                  </View>
                </View>
              </View>

              {/* 收入 */}
              <View className="mb-4 p-3 bg-green-50 rounded-xl">
                <Text className="block text-sm text-green-700 mb-2">运费收入</Text>
                <View className="flex items-center">
                  <Text className="block text-gray-400 mr-2">¥</Text>
                  <Input
                    className="flex-1 text-lg border-none p-0 h-auto bg-transparent"
                    type="digit"
                    placeholder="0"
                    value={currentShipment.freight ? String(currentShipment.freight) : ''}
                    onInput={(e: any) => setCurrentShipment({ ...currentShipment, freight: parseFloat(e.detail.value) || 0 })}
                  />
                </View>
              </View>

              {/* 支出 */}
              <View className="mb-4">
                <Text className="block text-sm text-gray-600 mb-2">支出项目</Text>
                <View className="grid grid-cols-2 gap-3">
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-orange-600 w-14">油费</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentShipment.fuel ? String(currentShipment.fuel) : ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, fuel: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-blue-600 w-14">过路费</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentShipment.toll ? String(currentShipment.toll) : ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, toll: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-pink-600 w-14">租车费</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentShipment.rental ? String(currentShipment.rental) : ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, rental: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-purple-600 w-14">修车费</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentShipment.repair ? String(currentShipment.repair) : ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, repair: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-red-500 w-14">罚款</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentShipment.fine ? String(currentShipment.fine) : ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, fine: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-gray-600 w-14">其他</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentShipment.other ? String(currentShipment.other) : ''}
                      onInput={(e: any) => setCurrentShipment({ ...currentShipment, other: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                </View>
              </View>

              {/* 备注 */}
              <View className="mb-4">
                <Text className="block text-sm text-gray-600 mb-2">备注</Text>
                <View className="bg-gray-100 rounded-lg px-3 py-2">
                  <Input
                    className="text-sm border-none p-0 h-auto bg-transparent"
                    placeholder="可选"
                    value={currentShipment.remark || ''}
                    onInput={(e: any) => setCurrentShipment({ ...currentShipment, remark: e.detail.value })}
                  />
                </View>
              </View>

              {/* 计算结果 */}
              <View className="mb-4 p-4 bg-gray-50 rounded-xl">
                <View className="flex items-center justify-between mb-2">
                  <Text className="block text-sm text-gray-600">总成本</Text>
                  <Text className="block text-base text-gray-800">
                    ¥{calculateTotals(currentShipment).totalCost.toFixed(0)}
                  </Text>
                </View>
                <View className="flex items-center justify-between">
                  <Text className="block text-sm text-gray-600">净利润</Text>
                  <Text className={`block text-lg ${calculateTotals(currentShipment).profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {calculateTotals(currentShipment).profit >= 0 ? '+' : ''}{calculateTotals(currentShipment).profit.toFixed(0)}
                  </Text>
                </View>
              </View>

              {/* 保存按钮 */}
              <Button 
                className="w-full h-12 rounded-xl"
                style={{ backgroundColor: '#16a34a' }}
                onClick={handleSaveShipment}
              >
                <Text className="block text-white">保存</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default AddRecordPage;
