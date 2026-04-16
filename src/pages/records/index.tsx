import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import { 
  Search, TrendingUp, Fuel, Route, Wrench, 
  Utensils, Package, CircleDollarSign, Calendar 
} from 'lucide-react-taro';

interface RecordItem {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  categoryName: string;
  remark: string;
  recordDate: string;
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

  useEffect(() => {
    fetchRecords();
  }, [filterType]);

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
        // 使用模拟数据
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
      // 使用模拟数据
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

    for (let i = 0; i < 10; i++) {
      const type = types[Math.floor(Math.random() * 2)];
      const cat = type === 'income' 
        ? (Math.random() > 0.3 ? 'freight' : 'bonus')
        : categories[Math.floor(Math.random() * categories.length)];
      
      const date = new Date(baseDate);
      date.setDate(date.getDate() - (pageNum - 1) * 10 - i);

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

  return (
    <View className="min-h-screen bg-background">
      {/* 搜索栏 */}
      <View className="sticky top-0 z-10 bg-background p-4 border-b border-border">
        <View className="flex gap-2">
          <View className="flex-1 bg-muted rounded-xl px-3 py-2 flex items-center gap-2">
            <Search size={18} color="#64748b" />
            <Input
              className="flex-1 bg-transparent text-sm border-none"
              placeholder="搜索账单"
              value={keyword}
              onInput={(e) => setKeyword((e as any).detail.value)}
              onConfirm={handleSearch}
            />
          </View>
        </View>

        {/* 筛选标签 */}
        <View className="flex gap-2 mt-3 overflow-x-auto">
          <Badge
            variant={filterType === 'all' ? 'default' : 'outline'}
            className={`px-3 py-1 cursor-pointer ${
              filterType === 'all' ? 'bg-primary text-primary-foreground' : ''
            }`}
            onClick={() => setFilterType('all')}
          >
            全部
          </Badge>
          <Badge
            variant={filterType === 'income' ? 'default' : 'outline'}
            className={`px-3 py-1 cursor-pointer ${
              filterType === 'income' ? 'bg-green-500 text-white' : ''
            }`}
            onClick={() => setFilterType('income')}
          >
            收入
          </Badge>
          <Badge
            variant={filterType === 'expense' ? 'default' : 'outline'}
            className={`px-3 py-1 cursor-pointer ${
              filterType === 'expense' ? 'bg-red-500 text-white' : ''
            }`}
            onClick={() => setFilterType('expense')}
          >
            支出
          </Badge>
        </View>
      </View>

      {/* 账单列表 */}
      <View className="p-4">
        {loading && records.length === 0 ? (
          // 骨架屏
          <View className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="shadow-sm">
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
          // 空状态
          <View className="flex flex-col items-center justify-center py-16">
            <Text className="block text-muted-foreground text-base mb-2">暂无账单记录</Text>
            <Text className="block text-sm text-muted-foreground">点击底部&quot;记账&quot;添加第一笔</Text>
          </View>
        ) : (
          // 账单列表
          <View className="flex flex-col gap-4">
            {groupByDate(records).map(([dateKey, dayRecords]) => (
              <View key={dateKey}>
                <View className="flex items-center gap-2 mb-2">
                  <Calendar size={14} color="#64748b" />
                  <Text className="block text-sm text-muted-foreground font-medium">
                    {formatDate(dayRecords[0].recordDate).split(' ')[0]}
                  </Text>
                </View>

                <Card className="shadow-sm">
                  <CardContent className="p-0 divide-y divide-border">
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
                            <View className={
                              item.type === 'income' ? 'text-primary' : 'text-destructive'
                            }
                            >
                              {categoryMap[item.category]?.icon || <CircleDollarSign size={16} color="#64748b" />}
                            </View>
                          </View>
                          <View className="flex-1">
                            <Text className="block text-sm font-medium text-foreground">
                              {categoryMap[item.category]?.name || item.category}
                            </Text>
                            {item.remark && (
                            <Text className="block text-xs text-muted-foreground mt-1 truncate">
                                {item.remark}
                              </Text>
                            )}
                            <Text className="block text-xs text-muted-foreground mt-1">
                              {formatDate(item.recordDate).split(' ')[1]}
                            </Text>
                          </View>
                        </View>
                        <Text className={`block text-base font-semibold ${
                          item.type === 'income' ? 'text-primary' : 'text-destructive'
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
                  variant="outline"
                  size="sm"
                  onClick={handleLoadMore}
                  disabled={loading}
                >
                  {loading ? '加载中...' : '加载更多'}
                </Button>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default RecordsPage;
