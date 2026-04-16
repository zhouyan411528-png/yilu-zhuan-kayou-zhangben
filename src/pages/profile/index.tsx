import { View, Text } from '@tarojs/components';
import { Avatar } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import Taro from '@tarojs/taro';

const menuItems = [
  { id: 'profile', title: '个人资料', icon: '👤' },
  { id: 'vip', title: '开通VIP', icon: '👑' },
  { id: 'code', title: '输入授权码', icon: '🔑' },
  { id: 'share', title: '分享给好友', icon: '📤' },
  { id: 'points', title: '积分兑换', icon: '🎁' },
  { id: 'service', title: '在线客服', icon: '💬' },
];

const menuIcons = ['👤', '👑', '🔑', '📤', '🎁', '💬'];

const ProfilePage = () => {
  const handleMenuClick = (id: string) => {
    switch (id) {
      case 'profile':
        Taro.showToast({ title: '功能开发中', icon: 'none' });
        break;
      case 'vip':
        Taro.showModal({
          title: '开通VIP',
          content: 'VIP功能正在开发中，敬请期待！',
          showCancel: false
        });
        break;
      case 'code':
        Taro.showModal({
          title: '输入授权码',
          content: '请联系客服获取授权码',
          showCancel: true,
          confirmText: '联系客服'
        });
        break;
      case 'share':
        Taro.showShareMenu({
          withShareTicket: true
        });
        Taro.showToast({ title: '点击右上角分享', icon: 'none' });
        break;
      case 'points':
        Taro.showModal({
          title: '积分兑换',
          content: '积分商城正在开发中，敬请期待！',
          showCancel: false
        });
        break;
      case 'service':
        Taro.showModal({
          title: '在线客服',
          content: '客服电话：400-888-8888\n工作时间：9:00-18:00',
          showCancel: false
        });
        break;
    }
  };

  return (
    <View className="min-h-screen bg-gray-50 pb-6">
      {/* 顶部 */}
      <View className="px-4 py-6" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-xl font-medium">我的</Text>
      </View>

      {/* 用户信息卡片 */}
      <View className="px-4 -mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <View className="flex items-center gap-4">
              <Avatar className="w-16 h-16 bg-green-100 text-green-600">
                <Text className="block text-2xl font-bold">司</Text>
              </Avatar>
              <View className="flex-1">
                <Text className="block text-lg font-medium text-gray-800">货车司机</Text>
                <Text className="block text-sm text-gray-500 mt-1">普通用户</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 功能菜单 */}
      <View className="px-4 mt-6">
        <View className="grid grid-cols-3 gap-3">
          {menuItems.map((item, index) => (
            <View 
              key={item.id}
              className="bg-white rounded-xl p-4 flex flex-col items-center"
              onClick={() => handleMenuClick(item.id)}
            >
              <Text className="block text-2xl mb-2">{menuIcons[index]}</Text>
              <Text className="block text-sm text-gray-700">{item.title}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 其他功能 */}
      <View className="px-4 mt-6">
        <Card className="rounded-2xl">
          <CardContent className="p-0">
            <View 
              className="flex items-center justify-between px-4 py-4 border-b border-gray-100"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <View className="flex items-center gap-3">
                <Text className="block text-lg">🚗</Text>
                <Text className="block text-base text-gray-800">车辆管理</Text>
              </View>
              <Text className="block text-gray-400">›</Text>
            </View>
            <View 
              className="flex items-center justify-between px-4 py-4 border-b border-gray-100"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <View className="flex items-center gap-3">
                <Text className="block text-lg">📱</Text>
                <Text className="block text-base text-gray-800">意见反馈</Text>
              </View>
              <Text className="block text-gray-400">›</Text>
            </View>
            <View 
              className="flex items-center justify-between px-4 py-4 border-b border-gray-100"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <View className="flex items-center gap-3">
                <Text className="block text-lg">⭐</Text>
                <Text className="block text-base text-gray-800">给我们好评</Text>
              </View>
              <Text className="block text-gray-400">›</Text>
            </View>
            <View 
              className="flex items-center justify-between px-4 py-4"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <View className="flex items-center gap-3">
                <Text className="block text-lg">ℹ️</Text>
                <Text className="block text-base text-gray-800">关于我们</Text>
              </View>
              <Text className="block text-gray-400">›</Text>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 版本信息 */}
      <View className="px-4 mt-6 text-center">
        <Text className="block text-xs text-gray-400">版本 1.0.0</Text>
      </View>
    </View>
  );
};

export default ProfilePage;
