import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import { 
  Search, TrendingUp, Fuel, Route, Wrench, 
  Utensils, Package, CircleDollarSign, Calendar, Truck
} from 'lucide-react-taro';
import Taro from '@tarojs/taro';

interface RecordItem {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  categoryName: string;
  remark: string;
  recordDate: string;
  truckId?: string;
  truckPlateNumber?: string;
}

interface TruckItem {
  id: string;
  plateNumber: string;
}

interface CategoryMap {
  [key: string]: { name: string; icon: React.ReactNode };
}

const categoryMap: CategoryMap = {
  freight: { name: '运费', icon: <Package size={16} color="#16a34a" /> },
  bonus: { name: '额外收入', icon: <TrendingUp size={16} color="#16a34a" /> },
  fuel: { name: '油费', icon: <Fuel size={16} color="#f97316" /> },
  toll: { name: '过路费', icon: <Route size={16} color="#8b5cf6" /> },
  repair: { name: '维修', icon: <Wrench size={16} color="#ec4899" /> },
  food: { name: '餐饮', icon: <Utensils size={16} color="#06b6d4" /> },
  other: { name: '其他', icon: <CircleDollarSign size={16} color="#64748b" /> },
};

const RecordsPage = () => {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [trucks, setTrucks] = useState<TruckItem[]>([
    { id: 'all', plateNumber: '全部' },
    { id: '1', plateNumber: '京A12345' },
    { id: '2', plateNumber: '冀B67890' },
    { id: '3', plateNumber: '津C11111' },
  ]);
  const [selectedTruck, setSelectedTruck] = useState<string>('all');
  const [showTruckPicker, setShowTruckPicker] = useState(false);

  useEffect(() => {
    fetchTrucks();
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [filterType, selectedTruck]);

  const fetchTrucks = async () => {
    try {
      const res = await Network.request({ url: '/api/records/trucks' });
      if (res.data?.code === 200 && res.data.data?.length > 0) {
        setTrucks([{ id: 'all', plateNumber: '全部' }, ...res.data.data]);
      }
    } catch {
      // 使用默认数据
    }
  };

  const fetchRecords = async (pageNum = 1, append = false) => {
    try {
      setLoading(true);
      const params: Record<string, unknown> = {
        page: pageNum,
        pageSize: 10,
      };
      if (filterType !== 'all') {
        params.type = filterType;
      }
      if (keyword) {
        params.keyword = keyword;
      }
      if (selectedTruck !== 'all') {
        params.truckId = selectedTruck;
      }

      const res = await Network.request({
        url: '/api/records',
        method: 'GET',
        data: params,
      });

      if (res.data?.code === 200) {
        const newRecords = res.data.data.records || [];
        if (append) {
          setRecords(prev => [...prev, ...newRecords]);
        } else {
          setRecords(newRecords);
        }
        setHasMore(newRecords.length === 10);
        setPage(pageNum);
      } else {
        const mockData = generateMockData(pageNum);
        if (append) {
          setRecords(prev => [...prev, ...mockData]);
        } else {
          setRecords(mockData);
        }
        setHasMore(pageNum < 3);
        setPage(pageNum);
      }
    } catch {
      const mockData = generateMockData(pageNum);
      if (append) {
        setRecords(prev => [...prev, ...mockData]);
      } else {
        setRecords(mockData);
      }
      setHasMore(pageNum < 3);
      setPage(pageNum);
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = (pageNum: number): RecordItem[] => {
    const baseDate = new Date();
    const baseRecords: RecordItem[] = [];
    const categories = ['fuel', 'toll', 'repair', 'food', 'other'];
    const types = ['income', 'expense'] as const;
    const truckPlates = ['京A12345', '冀B67890', '津C11111'];

    for (let i = 0; i < 10; i++) {
      const type = types[Math.floor(Math.random() * 2)];
      const cat = type === 'income' 
        ? (Math.random() > 0.3 ? 'freight' : 'bonus')
        : categories[Math.floor(Math.random() * categories.length)];
      
      const date = new Date(baseDate);
      date.setDate(date.getDate() - (pageNum - 1) * 10 - i);
      const truckIndex = Math.floor(Math.random() * 3);

      baseRecords.push({
        id: (pageNum - 1) * 10 + i + 1,
        type,
        amount: type === 'income' 
          ? Math.floor(Math.random() * 3000) + 500 
          : Math.floor(Math.random() * 500) + 50,
        category: cat,
        categoryName: categoryMap[cat]?.name || '其他',
        remark: type === 'income' 
          ? `订单${date.getMonth() + 1}月${date.getDate()}日-${Math.floor(Math.random() * 100)}`
          : '',
        recordDate: date.toISOString(),
        truckId: String(truckIndex + 1),
        truckPlateNumber: truckPlates[truckIndex],
      });
    }
    return baseRecords;
  };

  const handleSearch = () => {
    setPage(1);
    fetchRecords(1, false);
  };

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      fetchRecords(page + 1, true);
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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return '今天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }) + 
      ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const groupByDate = (items: RecordItem[]) => {
    const groups: { [key: string]: RecordItem[] } = {};
    items.forEach(item => {
      const date = new Date(item.recordDate);
      const key = date.toDateString();
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(item);
    });
    return Object.entries(groups);
  };

  const getCurrentTruckName = () => {
    const truck = trucks.find(t => t.id === selectedTruck);
    return truck?.plateNumber || '全部';
  };

  return (
    <View className="min-h-screen bg-gray-100">
      {/* 顶部标题栏 */}
      <View style={{ backgroundColor: '#16a34a' }} className="px-4 pt-3 pb-4">
        <Text className="block text-white text-lg font-semibold">账单列表</Text>
      </View>

      {/* 搜索和筛选区域 */}
      <View className="px-3 -mt-3">
        <Card className="rounded-xl shadow-md mb-3">
          <CardContent className="p-4">
            {/* 搜索框 */}
            <View className="flex gap-2 mb-3">
              <View className="flex-1 bg-gray-100 rounded-xl px-3 py-2 flex items-center gap-2">
                <Search size={18} color="#64748b" />
                <Input
                  className="flex-1 bg-transparent text-sm border-none p-0 h-auto"
                  placeholder="搜索账单"
                  value={keyword}
                  onInput={(e) => setKeyword((e as any).detail.value)}
                  onConfirm={handleSearch}
                />
              </View>
              <Button size="sm" onClick={handleSearch} className="bg-green-500">
                <Text className="block text-white text-sm">搜索</Text>
              </Button>
            </View>

            {/* 车号筛选 */}
            <View 
              className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2 mb-3"
              onClick={handleShowTruckPicker}
            >
              <View className="flex items-center gap-2">
                <Truck size={16} color="#16a34a" />
                <Text className="block text-sm text-gray-600">车辆筛选</Text>
              </View>
              <View className="flex items-center gap-1">
                <Text className="block text-sm text-gray-800 font-medium">{getCurrentTruckName()}</Text>
                <Text className="block text-gray-400">›</Text>
              </View>
            </View>

            {/* 类型筛选 */}
            <View className="flex gap-2">
              <View
                className={`flex-1 py-2 rounded-xl text-center ${
                  filterType === 'all' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}
                onClick={() => setFilterType('all')}
              >
                <Text className={`block text-sm ${filterType === 'all' ? 'text-white' : 'text-gray-600'}`}>
                  全部
                </Text>
              </View>
              <View
                className={`flex-1 py-2 rounded-xl text-center ${
                  filterType === 'income' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}
                onClick={() => setFilterType('income')}
              >
                <Text className={`block text-sm ${filterType === 'income' ? 'text-white' : 'text-gray-600'}`}>
                  收入
                </Text>
              </View>
              <View
                className={`flex-1 py-2 rounded-xl text-center ${
                  filterType === 'expense' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}
                onClick={() => setFilterType('expense')}
              >
                <Text className={`block text-sm ${filterType === 'expense' ? 'text-white' : 'text-gray-600'}`}>
                  支出
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 账单列表 */}
      <View className="px-3 pb-4">
        {loading && records.length === 0 ? (
          <View className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="rounded-xl">
                <CardContent className="p-4">
                  <View className="flex justify-between items-start">
                    <View className="flex-1">
                      <Skeleton className="h-4 w-20 mb-2" />
                      <Skeleton className="h-3 w-32" />
                    </View>
                    <Skeleton className="h-5 w-16" />
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        ) : records.length === 0 ? (
          <View className="flex flex-col items-center justify-center py-16">
            <Text className="block text-gray-500 text-base mb-2">暂无账单记录</Text>
            <Text className="block text-sm text-gray-400">点击底部&quot;记一单&quot;添加第一趟</Text>
          </View>
        ) : (
          <View className="flex flex-col gap-3">
            {groupByDate(records).map(([dateKey, dayRecords]) => (
              <View key={dateKey}>
                <View className="flex items-center gap-2 mb-2">
                  <Calendar size={14} color="#64748b" />
                  <Text className="block text-sm text-gray-500 font-medium">
                    {formatDate(dayRecords[0].recordDate).split(' ')[0]}
                  </Text>
                </View>

                <Card className="rounded-xl shadow-sm">
                  <CardContent className="p-0 divide-y divide-gray-100">
                    {dayRecords.map((item) => (
                      <View
                        key={item.id}
                        className="flex items-center justify-between p-4"
                      >
                        <View className="flex items-center gap-3 flex-1">
                          <View className={`p-2 rounded-xl ${
                            item.type === 'income' ? 'bg-green-50' : 'bg-red-50'
                          }`}
                          >
                            <View>
                              {categoryMap[item.category]?.icon || <CircleDollarSign size={16} color="#64748b" />}
                            </View>
                          </View>
                          <View className="flex-1">
                            <View className="flex items-center gap-2">
                              <Text className="block text-sm font-medium text-gray-800">
                                {categoryMap[item.category]?.name || item.category}
                              </Text>
                              {item.truckPlateNumber && (
                                <Text className="block text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                                  {item.truckPlateNumber}
                                </Text>
                              )}
                            </View>
                            {item.remark && (
                              <Text className="block text-xs text-gray-400 mt-1 truncate">
                                {item.remark}
                              </Text>
                            )}
                            <Text className="block text-xs text-gray-400 mt-1">
                              {formatDate(item.recordDate).split(' ')[1]}
                            </Text>
                          </View>
                        </View>
                        <Text className={`block text-base font-semibold ${
                          item.type === 'income' ? 'text-green-600' : 'text-red-500'
                        }`}
                        >
                          {item.type === 'income' ? '+' : '-'}¥{formatAmount(item.amount)}
                        </Text>
                      </View>
                    ))}
                  </CardContent>
                </Card>
              </View>
            ))}

            {/* 加载更多 */}
            {hasMore && (
              <View className="flex justify-center py-4">
                <Button
                  className="bg-gray-100 text-gray-600 border-none"
                  onClick={handleLoadMore}
                  disabled={loading}
                >
                  <Text className={`block text-sm ${loading ? 'text-gray-400' : 'text-gray-600'}`}>
                    {loading ? '加载中...' : '加载更多'}
                  </Text>
                </Button>
              </View>
            )}
          </View>
        )}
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

export default RecordsPage;
