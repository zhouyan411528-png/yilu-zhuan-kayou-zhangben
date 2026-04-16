import { View, Text, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Network } from '@/network';
import { 
  TrendingUp, TrendingDown, Wallet, Fuel, Route, 
  CircleDollarSign, Truck, User
} from 'lucide-react-taro';
import Taro from '@tarojs/taro';

interface TodayStats {
  income: number;
  expense: number;
  balance: number;
  recordCount: number;
}

interface MonthStats {
  income: number;
  expense: number;
}

interface TruckItem {
  id: string;
  plateNumber: string;
}

interface UserInfo {
  avatarUrl: string;
  nickName: string;
}

const IndexPage = () => {
  const [todayStats, setTodayStats] = useState<TodayStats>({
    income: 0,
    expense: 0,
    balance: 0,
    recordCount: 0
  });
  const [monthStats, setMonthStats] = useState<MonthStats>({
    income: 0,
    expense: 0
  });
  const [trucks, setTrucks] = useState<TruckItem[]>([
    { id: 'all', plateNumber: '全部车辆' }
  ]);
  const [selectedTruck, setSelectedTruck] = useState<string>('all');
  const [showTruckPicker, setShowTruckPicker] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLogin, setIsLogin] = useState(false);

  useEffect(() => {
    // 检查本地存储的登录状态
    const storedUser = Taro.getStorageSync('userInfo');
    if (storedUser) {
      setUserInfo(storedUser);
      setIsLogin(true);
    }
    fetchData();
  }, [selectedTruck]);

  const fetchData = async () => {
    try {
      // 获取车辆列表
      const truckRes = await Network.request({ url: '/api/records/trucks' });
      if (truckRes.data?.code === 200 && truckRes.data.data?.length > 0) {
        setTrucks([{ id: 'all', plateNumber: '全部车辆' }, ...truckRes.data.data]);
      }

      // 构建查询参数
      const params: Record<string, string> = {};
      if (selectedTruck !== 'all') {
        params.truckId = selectedTruck;
      }

      // 获取今日统计
      const todayRes = await Network.request({ 
        url: '/api/records/stats/today',
        data: params
      });
      if (todayRes.data?.code === 200) {
        setTodayStats(todayRes.data.data);
      }

      // 获取本月统计
      const monthRes = await Network.request({ 
        url: '/api/records/stats/month',
        data: params
      });
      if (monthRes.data?.code === 200) {
        setMonthStats(monthRes.data.data);
      }
    } catch {
      // 使用模拟数据展示
      setTrucks([
        { id: 'all', plateNumber: '全部车辆' },
        { id: '1', plateNumber: '京A12345' },
        { id: '2', plateNumber: '冀B67890' }
      ]);
      setTodayStats({
        income: 3500,
        expense: 1200,
        balance: 2300,
        recordCount: 5
      });
      setMonthStats({
        income: 45000,
        expense: 18000
      });
    }
  };

  const formatMoney = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const goToAddRecord = (_type: 'income' | 'expense', _category?: string) => {
    Taro.switchTab({ url: '/pages/add-record/index' });
  };

  const handleTruckSelect = (truckId: string) => {
    setSelectedTruck(truckId);
    setShowTruckPicker(false);
  };

  const getCurrentTruckName = () => {
    const truck = trucks.find(t => t.id === selectedTruck);
    return truck?.plateNumber || '全部车辆';
  };

  const handleShowPicker = () => {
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

  // 微信登录
  const handleWxLogin = () => {
    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
      // 微信小程序登录
      Taro.getUserProfile({
        desc: '用于完善会员资料',
        success: (res) => {
          const user = {
            avatarUrl: res.userInfo.avatarUrl,
            nickName: res.userInfo.nickName
          };
          setUserInfo(user);
          setIsLogin(true);
          Taro.setStorageSync('userInfo', user);
          Taro.showToast({ title: '登录成功', icon: 'success' });
        },
        fail: () => {
          Taro.showToast({ title: '登录失败', icon: 'none' });
        }
      });
    } else if (Taro.getEnv() === Taro.ENV_TYPE.TT) {
      // 抖音小程序登录
      Taro.getUserInfo({
        success: (res) => {
          const user = {
            avatarUrl: res.userInfo.avatarUrl,
            nickName: res.userInfo.nickName
          };
          setUserInfo(user);
          setIsLogin(true);
          Taro.setStorageSync('userInfo', user);
          Taro.showToast({ title: '登录成功', icon: 'success' });
        },
        fail: () => {
          Taro.showToast({ title: '登录失败', icon: 'none' });
        }
      });
    } else {
      // H5端模拟登录
      const mockUser = {
        avatarUrl: 'https://picsum.photos/100/100?random=1',
        nickName: '货车司机'
      };
      setUserInfo(mockUser);
      setIsLogin(true);
      Taro.setStorageSync('userInfo', mockUser);
      Taro.showToast({ title: '登录成功', icon: 'success' });
    }
  };

  // 退出登录
  const handleLogout = () => {
    Taro.removeStorageSync('userInfo');
    setUserInfo(null);
    setIsLogin(false);
    Taro.showToast({ title: '已退出登录', icon: 'success' });
  };

  return (
    <View className="min-h-screen bg-gray-100 pb-safe">
      {/* 顶部标题栏 */}
      <View style={{ backgroundColor: '#16a34a' }} className="px-4 pt-3 pb-4">
        <View className="flex items-center justify-between">
          <Text className="block text-white text-lg font-semibold">货车记账</Text>
          
          {/* 用户信息/登录按钮 */}
          {isLogin && userInfo ? (
            <View className="flex items-center gap-2" onClick={handleLogout}>
              <Image 
                src={userInfo.avatarUrl} 
                className="w-8 h-8 rounded-full bg-white"
                mode="aspectFill"
              />
              <Text className="block text-white text-sm">{userInfo.nickName}</Text>
            </View>
          ) : (
            <View 
              className="flex items-center gap-1 bg-white rounded-full px-3 py-1"
              onClick={handleWxLogin}
            >
              <User size={16} color="#16a34a" />
              <Text className="block text-sm text-primary">登录</Text>
            </View>
          )}
        </View>
        
        {/* 车辆选择 */}
        <View className="mt-3">
          <View 
            className="inline-flex items-center gap-1 bg-white rounded-full px-3 py-1"
            onClick={handleShowPicker}
          >
            <Truck size={16} color="#16a34a" />
            <Text className="block text-sm text-primary">{getCurrentTruckName()}</Text>
            <Text className="block text-gray-400 text-xs">▼</Text>
          </View>
        </View>
      </View>

      {/* 卡片区域 */}
      <View className="px-3 -mt-3 pb-20">
        {/* 今日概览卡片 */}
        <Card className="mb-3 rounded-xl shadow-md">
          <CardContent className="p-4">
            <View className="flex items-center justify-between mb-3">
              <Text className="block text-base font-semibold text-gray-700">今日收支</Text>
              <Text className="block text-xs text-gray-400">
                {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
              </Text>
            </View>

            <View className="flex gap-3">
              <View className="flex-1 bg-green-50 rounded-xl p-3">
                <View className="flex items-center gap-1 mb-1">
                  <TrendingUp size={14} color="#16a34a" />
                  <Text className="block text-xs text-gray-500">收入</Text>
                </View>
                <Text className="block text-xl font-bold text-green-600">
                  {formatMoney(todayStats.income)}
                </Text>
              </View>

              <View className="flex-1 bg-red-50 rounded-xl p-3">
                <View className="flex items-center gap-1 mb-1">
                  <TrendingDown size={14} color="#dc2626" />
                  <Text className="block text-xs text-gray-500">支出</Text>
                </View>
                <Text className="block text-xl font-bold text-red-500">
                  {formatMoney(todayStats.expense)}
                </Text>
              </View>
            </View>

            <View className="flex justify-between items-center mt-3 pt-3" style={{ borderTop: '1px solid #f3f4f6' }}>
              <View className="flex items-center gap-1">
                <Wallet size={14} color="#2563eb" />
                <Text className="block text-xs text-gray-500">今日结余</Text>
              </View>
              <Text className="block text-base font-bold text-blue-600">
                {formatMoney(todayStats.balance)}
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* 本月累计卡片 */}
        <Card className="mb-3 rounded-xl shadow-md">
          <CardContent className="p-4">
            <View className="flex items-center justify-between mb-3">
              <Text className="block text-base font-semibold text-gray-700">本月累计</Text>
              <Text className="block text-xs text-gray-400">
                共 {todayStats.recordCount} 笔账单
              </Text>
            </View>

            <View className="flex gap-3">
              <View className="flex-1">
                <View className="flex items-center gap-1 mb-1">
                  <View className="w-2 h-2 rounded-full bg-green-500" />
                  <Text className="block text-xs text-gray-500">累计收入</Text>
                </View>
                <Text className="block text-lg font-bold text-green-600">
                  ¥{formatMoney(monthStats.income)}
                </Text>
              </View>

              <View className="flex-1">
                <View className="flex items-center gap-1 mb-1">
                  <View className="w-2 h-2 rounded-full bg-red-500" />
                  <Text className="block text-xs text-gray-500">累计支出</Text>
                </View>
                <Text className="block text-lg font-bold text-red-500">
                  ¥{formatMoney(monthStats.expense)}
                </Text>
              </View>
            </View>

            <View className="flex justify-between items-center mt-3 pt-3" style={{ borderTop: '1px solid #f3f4f6' }}>
              <Text className="block text-sm text-gray-500">本月净赚</Text>
              <Text className="block text-lg font-bold text-gray-800">
                ¥{formatMoney(monthStats.income - monthStats.expense)}
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* 快捷预算 */}
        <Card className="mb-3 rounded-xl shadow-md">
          <CardContent className="p-4">
            <Text className="block text-base text-gray-700 mb-3">快捷预算</Text>
            
            <View className="flex gap-3">
              <View 
                className="flex-1 bg-green-50 rounded-xl py-4 flex flex-col items-center"
                onClick={() => Taro.switchTab({ url: '/pages/freight-calc/index' })}
              >
                <Text className="block text-3xl mb-1">📊</Text>
                <Text className="block text-sm text-gray-700">运费预算</Text>
                <Text className="block text-xs text-gray-400 mt-1">预估一趟利润</Text>
              </View>

              <View 
                className="flex-1 bg-blue-50 rounded-xl py-4 flex flex-col items-center"
                onClick={() => Taro.switchTab({ url: '/pages/add-record/index' })}
              >
                <Text className="block text-3xl mb-1">✏️</Text>
                <Text className="block text-sm text-gray-700">快速记账</Text>
                <Text className="block text-xs text-gray-400 mt-1">记录收支</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 常用支出分类 */}
        <Card className="mb-3 rounded-xl shadow-md">
          <CardContent className="p-4">
            <Text className="block text-base font-semibold text-gray-700 mb-3">常用支出</Text>
            
            <View className="flex gap-3">
              <View 
                className="flex-1 bg-orange-50 rounded-xl py-3 flex flex-col items-center"
                onClick={() => goToAddRecord('expense')}
              >
                <Fuel size={28} color="#f97316" />
                <Text className="block text-xs text-gray-600 mt-1">油费</Text>
              </View>

              <View 
                className="flex-1 bg-purple-50 rounded-xl py-3 flex flex-col items-center"
                onClick={() => goToAddRecord('expense')}
              >
                <Route size={28} color="#8b5cf6" />
                <Text className="block text-xs text-gray-600 mt-1">过路费</Text>
              </View>

              <View 
                className="flex-1 bg-pink-50 rounded-xl py-3 flex flex-col items-center"
                onClick={() => goToAddRecord('expense')}
              >
                <CircleDollarSign size={28} color="#ec4899" />
                <Text className="block text-xs text-gray-600 mt-1">维修</Text>
              </View>
            </View>
          </CardContent>
        </Card>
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
                  onClick={() => handleTruckSelect(truck.id)}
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

export default IndexPage;
