import { View, Text } from '@tarojs/components';
import { Avatar } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Taro from '@tarojs/taro';

const ProfilePage = () => {
  const isVip = false; // 当前是否为VIP会员
  const vipExpireDate = '2025-12-31';

  const handleUpgrade = () => {
    Taro.showModal({
      title: '开通会员',
      content: '会员功能正在开发中，敬请期待！',
      showCancel: false
    });
  };

  const features = [
    { icon: '👥', title: '多人协同', desc: '团队成员共享数据', vipOnly: true },
    { icon: '☁️', title: '云端同步', desc: '数据自动备份云端', vipOnly: true },
    { icon: '📊', title: '高级统计', desc: '更多维度的数据分析', vipOnly: true },
    { icon: '📱', title: '去除广告', desc: '享受无广告体验', vipOnly: true },
    { icon: '🚗', title: '多车辆管理', desc: '支持添加更多车辆', vipOnly: false },
    { icon: '📤', title: '数据导出', desc: '导出Excel/PDF报表', vipOnly: true },
    { icon: '🔔', title: '智能提醒', desc: '账单到期提醒', vipOnly: true },
    { icon: '🎯', title: '自定义分类', desc: '自定义收支分类', vipOnly: true },
  ];

  return (
    <View className="min-h-screen bg-gray-50 pb-6">
      {/* 顶部 */}
      <View className="px-4 py-6" style={{ backgroundColor: '#16a34a' }}>
        <Text className="block text-white text-xl font-medium">我的</Text>
      </View>

      {/* 会员卡片 */}
      <View className="px-4 -mt-4">
        <Card className="rounded-2xl overflow-hidden">
          <CardContent className="p-0">
            <View 
              className="p-4"
              style={{ background: isVip ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)' }}
            >
              <View className="flex items-center justify-between">
                <View className="flex items-center gap-3">
                  <Avatar className="w-14 h-14 bg-white bg-opacity-20 text-white">
                    <Text className="block text-xl font-bold">司</Text>
                  </Avatar>
                  <View>
                    <View className="flex items-center gap-2">
                      <Text className="block text-white text-lg font-medium">货车司机</Text>
                      {isVip ? (
                        <Badge className="bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full">VIP</Badge>
                      ) : (
                        <Badge className="bg-white bg-opacity-20 text-white text-xs px-2 py-1 rounded-full">普通用户</Badge>
                      )}
                    </View>
                    {isVip ? (
                      <Text className="block text-white text-opacity-80 text-sm mt-1">有效期至: {vipExpireDate}</Text>
                    ) : (
                      <Text className="block text-white text-opacity-80 text-sm mt-1">开通VIP解锁全部功能</Text>
                    )}
                  </View>
                </View>
                {!isVip && (
                  <Button 
                    className="h-9 px-4 rounded-full bg-yellow-400"
                    onClick={handleUpgrade}
                  >
                    <Text className="block text-yellow-900 text-sm font-medium">开通会员</Text>
                  </Button>
                )}
              </View>
            </View>
            {isVip && (
              <View className="px-4 py-3 bg-yellow-50 flex items-center justify-between">
                <View className="flex items-center gap-2">
                  <Text className="block text-yellow-700 text-sm">VIP剩余</Text>
                  <Text className="block text-yellow-700 font-bold">365</Text>
                  <Text className="block text-yellow-700 text-sm">天</Text>
                </View>
                <Text className="block text-yellow-600 text-sm">到期自动续费</Text>
              </View>
            )}
          </CardContent>
        </Card>
      </View>

      {/* 会员权益 */}
      <View className="px-4 mt-6">
        <View className="flex items-center justify-between mb-3">
          <Text className="block text-lg font-medium text-gray-800">会员权益</Text>
          <Text className="block text-sm text-gray-500">开通会员享更多功能</Text>
        </View>
        <View className="grid grid-cols-2 gap-3">
          {features.map((item, index) => (
            <Card key={index} className={`rounded-xl ${item.vipOnly ? '' : 'border-green-500'}`}>
              <CardContent className="p-3">
                <View className="flex items-start gap-2">
                  <Text className="block text-xl">{item.icon}</Text>
                  <View className="flex-1">
                    <View className="flex items-center gap-1">
                      <Text className="block text-sm font-medium text-gray-800">{item.title}</Text>
                      {item.vipOnly && (
                        <Badge className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded">VIP</Badge>
                      )}
                    </View>
                    <Text className="block text-xs text-gray-500 mt-1">{item.desc}</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      </View>

      {/* 功能列表 */}
      <View className="px-4 mt-6">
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
              className="flex items-center justify-between px-4 py-4 border-b border-gray-100"
              onClick={() => Taro.showToast({ title: '功能开发中', icon: 'none' })}
            >
              <Text className="block text-base text-gray-800">数据导出</Text>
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

      {/* 版本信息 */}
      <View className="px-4 mt-6 text-center">
        <Text className="block text-xs text-gray-400">版本 1.0.0</Text>
        <Text className="block text-xs text-gray-400 mt-1">货车记账小程序</Text>
      </View>
    </View>
  );
};

export default ProfilePage;
