import { View, Text } from '@tarojs/components';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import Taro from '@tarojs/taro';
import { getStoredUser, getVehicle, hasVehicleInfo, requireLogin, roleLabels, TOKEN_KEY, USER_KEY } from '@/lib/yiluzhuan';

const ProfilePage = () => {
  const [vehicleReady, setVehicleReady] = useState(false);
  const user = getStoredUser();

  useEffect(() => {
    requireLogin();
    setVehicleReady(hasVehicleInfo(getVehicle()));
  }, []);

  const completed = (user?.role ? 40 : 0) + (vehicleReady ? 40 : 0) + (user?.nickName ? 20 : 0);
  const items = [
    { title: '我的身份', value: user?.role ? roleLabels[user.role] : '未选择', action: () => Taro.navigateTo({ url: '/pages/role-select/index' }) },
    { title: '我的爱车', value: vehicleReady ? '已完善' : '去完善', action: () => Taro.navigateTo({ url: '/pages/vehicle/index' }) },
    { title: '资料完善度', value: `${completed}%`, action: () => Taro.navigateTo({ url: '/pages/vehicle/index' }) },
    { title: '导出账单', value: '按月导出', action: () => Taro.showToast({ title: '导出功能开发中', icon: 'none' }) },
    { title: '意见反馈', value: '说说哪里不好用', action: () => Taro.showModal({ title: '意见反馈', content: '感谢反馈，第一版会优先打磨记一单和算利润。', showCancel: false }) },
    { title: '关于一路赚', value: '一路跑，一路赚', action: () => Taro.showModal({ title: '关于一路赚', content: '一路赚｜卡友账本，帮卡友算清每一趟，赚明白每一天。', showCancel: false }) },
  ];

  const logout = () => {
    Taro.removeStorageSync(TOKEN_KEY);
    Taro.removeStorageSync(USER_KEY);
    Taro.redirectTo({ url: '/pages/login/index' });
  };

  return (
    <View className="min-h-screen bg-gray-50 pb-8">
      <View className="px-4 py-6 bg-green-600">
        <Text className="block text-white text-xl font-semibold">我的</Text>
        <Text className="block text-green-50 text-sm mt-1">卡友账本，专注每趟值不值。</Text>
      </View>

      <View className="px-4 -mt-4">
        <Card className="rounded-xl">
          <CardContent className="p-4">
            <View className="flex items-center gap-4">
              <Avatar className="w-16 h-16 bg-green-100 text-green-700">
                <Text className="block text-2xl font-bold">赚</Text>
              </Avatar>
              <View className="flex-1">
                <Text className="block text-lg font-semibold text-gray-900">{user?.nickName || '未完善昵称'}</Text>
                <Text className="block text-sm text-gray-500 mt-1">{user?.role ? roleLabels[user.role] : '身份稍后完善'}</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      <View className="px-4 mt-5">
        <Card className="rounded-xl">
          <CardContent className="p-0">
            {items.map((item, index) => (
              <View
                key={item.title}
                className={`px-4 py-4 flex items-center justify-between ${index < items.length - 1 ? 'border-b border-gray-100' : ''}`}
                onClick={item.action}
              >
                <Text className="block text-base text-gray-900">{item.title}</Text>
                <View className="flex items-center gap-2">
                  <Text className="block text-sm text-gray-500">{item.value}</Text>
                  <Text className="block text-gray-300">›</Text>
                </View>
              </View>
            ))}
          </CardContent>
        </Card>
      </View>

      <View className="px-4 mt-5">
        <View className="bg-white rounded-xl p-4" onClick={logout}>
          <Text className="block text-center text-red-600">退出登录</Text>
        </View>
      </View>
      <Text className="block text-center text-xs text-gray-400 mt-6">一路赚 1.0.0</Text>
    </View>
  );
};

export default ProfilePage;
