import { View, Text } from '@tarojs/components';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import Taro from '@tarojs/taro';
import { getStoredUser, roleLabels, saveStoredUser, type DriverRole } from '@/lib/yiluzhuan';

const roles: { key: DriverRole; desc: string }[] = [
  { key: 'car_owner', desc: '自己养车，更关注真实成本和车贷压力' },
  { key: 'hired_driver', desc: '给别人开车，更关注每趟提成和到手钱' },
  { key: 'external_driver', desc: '外调跑活，更关注路线利润和回程风险' },
  { key: 'fleet_owner', desc: '管多台车，更关注单车利润和成本结构' },
];

const RoleSelectPage = () => {
  const saveRole = async (role?: DriverRole) => {
    const user = getStoredUser();
    if (!user) {
      Taro.redirectTo({ url: '/pages/login/index' });
      return;
    }
    const nextUser = { ...user, role, roleSkipped: !role };
    try {
      if (role) {
        await Network.request({
          url: '/api/users/me/role',
          method: 'PATCH',
          header: { Authorization: `Bearer ${user.token}` },
          data: { role },
        });
      }
    } catch {}
    saveStoredUser(nextUser);
    Taro.switchTab({ url: '/pages/index/index' });
  };

  return (
    <View className="min-h-screen bg-gray-50 px-4 pb-8">
      <View className="pt-8 pb-4">
        <Text className="block text-2xl font-bold text-gray-900">你是哪种卡友？</Text>
        <Text className="block text-sm text-gray-500 mt-2">选一个身份，后面的一路赚建议会更贴近你的跑车方式。</Text>
      </View>
      <View className="flex flex-col gap-3">
        {roles.map(item => (
          <View
            key={item.key}
            className="bg-white rounded-xl p-4 border border-gray-100"
            onClick={() => saveRole(item.key)}
          >
            <Text className="block text-lg font-semibold text-gray-900">{roleLabels[item.key]}</Text>
            <Text className="block text-sm text-gray-500 mt-2">{item.desc}</Text>
          </View>
        ))}
      </View>
      <Button className="w-full h-12 rounded-xl bg-gray-100 mt-6" onClick={() => saveRole(undefined)}>
        <Text className="block text-gray-600">跳过，稍后完善</Text>
      </Button>
    </View>
  );
};

export default RoleSelectPage;
