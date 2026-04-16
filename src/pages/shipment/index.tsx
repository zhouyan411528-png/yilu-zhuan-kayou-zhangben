import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Taro from '@tarojs/taro';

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

interface TruckItem {
  id: string;
  plateNumber: string;
}

const truckTypes = ['重型货车', '中型货车', '轻型货车', '厢式货车', '冷藏车'];

const ShipmentPage = () => {
  const [records, setRecords] = useState<ShipmentRecord[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<Partial<ShipmentRecord>>({});
  const [viewType, setViewType] = useState<'day' | 'month'>('day');
  const [trucks, setTrucks] = useState<TruckItem[]>([]);

  useEffect(() => {
    loadRecords();
    loadTrucks();
  }, []);

  const loadRecords = () => {
    try {
      const saved = Taro.getStorageSync('shipment_records');
      if (saved) {
        setRecords(JSON.parse(saved));
      } else {
        // 模拟数据
        const mockData: ShipmentRecord[] = [
          { id: '1', date: '2025-01-15', freight: 3500, fuel: 800, toll: 600, rental: 0, repair: 0, fine: 0, other: 200, totalCost: 1600, profit: 1900, remark: '北京-天津专线', truckType: '重型货车', startPlace: '北京大兴', endPlace: '天津港', truckPlateNumber: '京A12345' },
          { id: '2', date: '2025-01-14', freight: 4200, fuel: 950, toll: 750, rental: 500, repair: 0, fine: 200, other: 150, totalCost: 2550, profit: 1650, remark: '石家庄货运', truckType: '重型货车', startPlace: '石家庄', endPlace: '雄安新区', truckPlateNumber: '冀B67890' },
          { id: '3', date: '2025-01-13', freight: 3800, fuel: 850, toll: 650, rental: 0, repair: 800, fine: 0, other: 100, totalCost: 2400, profit: 1400, remark: '日常运输', truckType: '中型货车', startPlace: '廊坊', endPlace: '北京顺义', truckPlateNumber: '津C11111' },
          { id: '4', date: '2025-01-12', freight: 3200, fuel: 700, toll: 550, rental: 400, repair: 0, fine: 0, other: 180, totalCost: 1830, profit: 1370, remark: '短途运输', truckType: '轻型货车', startPlace: '保定', endPlace: '沧州', truckPlateNumber: '京A12345' },
          { id: '5', date: '2025-01-11', freight: 5000, fuel: 1200, toll: 900, rental: 0, repair: 0, fine: 0, other: 300, totalCost: 2400, profit: 2600, remark: '长途货运', truckType: '重型货车', startPlace: '北京', endPlace: '上海', truckPlateNumber: '冀B67890' },
        ];
        setRecords(mockData);
        Taro.setStorageSync('shipment_records', JSON.stringify(mockData));
      }
    } catch {
      setRecords([]);
    }
  };

  const loadTrucks = () => {
    try {
      const saved = Taro.getStorageSync('truck_list');
      if (saved) {
        setTrucks(JSON.parse(saved));
      } else {
        setTrucks([
          { id: '1', plateNumber: '京A12345' },
          { id: '2', plateNumber: '冀B67890' },
          { id: '3', plateNumber: '津C11111' },
        ]);
      }
    } catch {
      setTrucks([]);
    }
  };

  const saveRecords = (newRecords: ShipmentRecord[]) => {
    setRecords(newRecords);
    try {
      Taro.setStorageSync('shipment_records', JSON.stringify(newRecords));
    } catch {}
  };

  const calculateTotals = (record: Partial<ShipmentRecord>) => {
    const totalCost = (record.fuel || 0) + (record.toll || 0) + (record.rental || 0) + (record.repair || 0) + (record.fine || 0) + (record.other || 0);
    const profit = (record.freight || 0) - totalCost;
    return { totalCost, profit };
  };

  const handleSave = () => {
    if (!currentRecord.truckPlateNumber) {
      Taro.showToast({ title: '请选择车号', icon: 'none' });
      return;
    }
    if (!currentRecord.freight) {
      Taro.showToast({ title: '请输入运费', icon: 'none' });
      return;
    }

    const { totalCost, profit } = calculateTotals(currentRecord);
    const now = new Date().toISOString().split('T')[0];

    if (isEdit && currentRecord.id) {
      const newRecords = records.map(r => 
        r.id === currentRecord.id 
          ? { ...r, ...currentRecord, totalCost, profit, date: now } as ShipmentRecord
          : r
      );
      saveRecords(newRecords);
      Taro.showToast({ title: '已更新', icon: 'success' });
    } else {
      const newRecord: ShipmentRecord = {
        id: Date.now().toString(),
        date: now,
        freight: currentRecord.freight || 0,
        fuel: currentRecord.fuel || 0,
        toll: currentRecord.toll || 0,
        rental: currentRecord.rental || 0,
        repair: currentRecord.repair || 0,
        fine: currentRecord.fine || 0,
        other: currentRecord.other || 0,
        totalCost,
        profit,
        remark: currentRecord.remark || '',
        truckType: currentRecord.truckType || '',
        startPlace: currentRecord.startPlace || '',
        endPlace: currentRecord.endPlace || '',
        truckPlateNumber: currentRecord.truckPlateNumber || '',
      };
      saveRecords([newRecord, ...records]);
      Taro.showToast({ title: '已保存', icon: 'success' });
    }
    setShowDialog(false);
  };

  const handleEdit = (record: ShipmentRecord) => {
    setCurrentRecord({ ...record });
    setIsEdit(true);
    setShowDialog(true);
  };

  const handleDelete = (id: string) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条运单记录吗？',
      success: (res) => {
        if (res.confirm) {
          saveRecords(records.filter(r => r.id !== id));
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  };

  const openAddDialog = () => {
    setCurrentRecord({
      truckPlateNumber: trucks[0]?.plateNumber || '',
      truckType: truckTypes[0],
    });
    setIsEdit(false);
    setShowDialog(true);
  };

  const getGroupedRecords = () => {
    if (viewType === 'day') {
      const groups: { [key: string]: ShipmentRecord[] } = {};
      records.forEach(r => {
        if (!groups[r.date]) groups[r.date] = [];
        groups[r.date].push(r);
      });
      return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
    } else {
      const groups: { [key: string]: ShipmentRecord[] } = {};
      records.forEach(r => {
        const month = r.date.substring(0, 7);
        if (!groups[month]) groups[month] = [];
        groups[month].push(r);
      });
      return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
    }
  };

  const getGroupSummary = (groupRecords: ShipmentRecord[]) => {
    const freight = groupRecords.reduce((sum, r) => sum + r.freight, 0);
    const totalCost = groupRecords.reduce((sum, r) => sum + r.totalCost, 0);
    const profit = groupRecords.reduce((sum, r) => sum + r.profit, 0);
    return { freight, totalCost, profit, count: groupRecords.length };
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
    <View className="min-h-screen bg-gray-50 pb-6">
      {/* 顶部 */}
      <View className="px-4 py-4" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-lg">运单记账</Text>
      </View>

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
                            onClick={() => handleEdit(record)}
                          >
                            <Text className="block text-xs text-blue-500">编辑</Text>
                          </View>
                          <View 
                            className="px-2 py-1"
                            onClick={() => handleDelete(record.id)}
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
          onClick={openAddDialog}
        >
          <Text className="block text-white">+ 添加运单</Text>
        </Button>
      </View>

      {/* 添加/编辑弹窗 */}
      {showDialog && (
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
              <Text className="block text-lg text-gray-800">{isEdit ? '编辑运单' : '新增运单'}</Text>
              <Text className="block text-gray-400 text-lg" onClick={() => setShowDialog(false)}>×</Text>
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
                        currentRecord.truckPlateNumber === t.plateNumber 
                          ? 'bg-green-600 text-white' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                      onClick={() => setCurrentRecord({ ...currentRecord, truckPlateNumber: t.plateNumber })}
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
                        currentRecord.truckType === type 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                      onClick={() => setCurrentRecord({ ...currentRecord, truckType: type })}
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
                      value={currentRecord.startPlace || ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, startPlace: e.detail.value })}
                    />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="block text-sm text-gray-600 mb-2">目的地</Text>
                  <View className="bg-gray-100 rounded-lg px-3 py-2">
                    <Input
                      className="text-sm border-none p-0 h-auto bg-transparent"
                      placeholder="如: 上海"
                      value={currentRecord.endPlace || ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, endPlace: e.detail.value })}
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
                    value={currentRecord.freight ? String(currentRecord.freight) : ''}
                    onInput={(e: any) => setCurrentRecord({ ...currentRecord, freight: parseFloat(e.detail.value) || 0 })}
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
                      value={currentRecord.fuel ? String(currentRecord.fuel) : ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, fuel: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-blue-600 w-14">过路费</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentRecord.toll ? String(currentRecord.toll) : ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, toll: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-pink-600 w-14">租车费</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentRecord.rental ? String(currentRecord.rental) : ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, rental: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-purple-600 w-14">修车费</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentRecord.repair ? String(currentRecord.repair) : ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, repair: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-red-500 w-14">罚款</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentRecord.fine ? String(currentRecord.fine) : ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, fine: parseFloat(e.detail.value) || 0 })}
                    />
                  </View>
                  <View className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Text className="block text-sm text-gray-600 w-14">其他</Text>
                    <Input
                      className="flex-1 text-sm border-none p-0 h-auto bg-transparent text-right"
                      type="digit"
                      placeholder="0"
                      value={currentRecord.other ? String(currentRecord.other) : ''}
                      onInput={(e: any) => setCurrentRecord({ ...currentRecord, other: parseFloat(e.detail.value) || 0 })}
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
                    value={currentRecord.remark || ''}
                    onInput={(e: any) => setCurrentRecord({ ...currentRecord, remark: e.detail.value })}
                  />
                </View>
              </View>

              {/* 计算结果 */}
              <View className="mb-4 p-4 bg-gray-50 rounded-xl">
                <View className="flex items-center justify-between mb-2">
                  <Text className="block text-sm text-gray-600">总成本</Text>
                  <Text className="block text-base text-gray-800">
                    ¥{calculateTotals(currentRecord).totalCost.toFixed(0)}
                  </Text>
                </View>
                <View className="flex items-center justify-between">
                  <Text className="block text-sm text-gray-600">净利润</Text>
                  <Text className={`block text-lg ${calculateTotals(currentRecord).profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {calculateTotals(currentRecord).profit >= 0 ? '+' : ''}{calculateTotals(currentRecord).profit.toFixed(0)}
                  </Text>
                </View>
              </View>

              {/* 保存按钮 */}
              <Button 
                className="w-full h-12 rounded-xl"
                style={{ backgroundColor: '#16a34a' }}
                onClick={handleSave}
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

export default ShipmentPage;
