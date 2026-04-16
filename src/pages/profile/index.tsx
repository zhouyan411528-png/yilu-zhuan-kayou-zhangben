import { View, Text } from '@tarojs/components';
import { Avatar } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Taro from '@tarojs/taro';

const ProfilePage = () => {
  const handleLogout = () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.removeStorage({ key: 'userInfo' });
          Taro.showToast({ title: '已退出', icon: 'success' });
        }
      }
    });
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部 */}
      <View className="px-4 py-6" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-xl font-medium">我的</Text>
      </View>

      {/* 用户信息卡片 */}
      <View className="px-4 -mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <View className="flex items-center gap-4">
              <Avatar className="w-14 h-14 bg-green-100 text-green-600">
                <Text className="block text-xl font-bold">司</Text>
              </Avatar>
              <View className="flex-1">
                <Text className="block text-lg font-medium text-gray-800">货车司机</Text>
                <Text className="block text-sm text-gray-500 mt-1">版本 1.0.0</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 功能列表 */}
      <View className="px-4 mt-4">
        <Card className="rounded-2xl">
          <CardContent className="p-0">
            <View 
              className="flex items-center justify-between px-4 py-4 border-b border-gray-100"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <Text className="block text-base text-gray-800">车辆管理</Text>
              <Text className="block text-gray-400">›</Text>
            </View>
            <View 
              className="flex items-center justify-between px-4 py-4 border-b border-gray-100"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <Text className="block text-base text-gray-800">数据备份</Text>
              <Text className="block text-gray-400">›</Text>
            </View>
            <View 
              className="flex items-center justify-between px-4 py-4"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <Text className="block text-base text-gray-800">关于我们</Text>
              <Text className="block text-gray-400">›</Text>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 退出登录 */}
      <View className="px-4 mt-6">
        <Button 
          className="w-full h-12 rounded-xl border border-gray-200 bg-white"
          onClick={handleLogout}
        >
          <Text className="block text-gray-600">退出登录</Text>
        </Button>
      </View>
    </View>
  );
};

export default ProfilePage;
