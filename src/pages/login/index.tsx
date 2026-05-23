import { Image, View, Text } from '@tarojs/components';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import Taro from '@tarojs/taro';
import { getStoredUser, saveStoredUser, TOKEN_KEY, USER_KEY, type YlzUser } from '@/lib/yiluzhuan';
import loginHero from '@/assets/login-hero.png';
import { ShieldCheck, TrendingUp, WalletCards } from 'lucide-react-taro';

const LoginPage = () => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = Taro.getStorageSync(TOKEN_KEY);
    const user = getStoredUser();
    if (token && user?.userId) {
      if (user.role || user.roleSkipped) {
        Taro.switchTab({ url: '/pages/index/index' });
      } else {
        Taro.redirectTo({ url: '/pages/role-select/index' });
      }
    }
  }, []);

  const requestLogin = async (code: string) => {
    const res = await Network.request({
      url: '/api/login',
      method: 'POST',
      data: { code },
    });
    const data = res.data?.data || res.data;
    const user: YlzUser = {
      token: data.token,
      userId: data.userId,
      openid: data.openid,
      nickName: data.nickName || '',
      avatarUrl: data.avatarUrl || '',
      role: data.role,
      roleSkipped: Boolean(data.roleSkipped),
      profileCompleted: Boolean(data.profileCompleted),
      vehicleCompleted: Boolean(data.vehicleCompleted),
    };
    saveStoredUser(user);
    Taro.showToast({ title: '登录成功', icon: 'success' });
    setTimeout(() => {
      if (user.role || user.roleSkipped) {
        Taro.switchTab({ url: '/pages/index/index' });
      } else {
        Taro.redirectTo({ url: '/pages/role-select/index' });
      }
    }, 300);
  };

  const handleLogin = async () => {
    try {
      setLoading(true);
      if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
        const loginRes = await Taro.login();
        if (!loginRes.code) {
          Taro.showToast({ title: '微信登录失败，请重试', icon: 'none' });
          return;
        }
        await requestLogin(loginRes.code);
        return;
      }
      await requestLogin(`h5-${Date.now()}`);
    } catch {
      const mockUser: YlzUser = {
        token: `mock-token-${Date.now()}`,
        userId: `user-${Date.now()}`,
        openid: `openid-${Date.now()}`,
        nickName: '',
        avatarUrl: '',
        profileCompleted: false,
        vehicleCompleted: false,
      };
      Taro.setStorageSync(USER_KEY, mockUser);
      Taro.setStorageSync(TOKEN_KEY, mockUser.token);
      Taro.redirectTo({ url: '/pages/role-select/index' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="ylz-page flex flex-col justify-between overflow-hidden">
      <View className="relative">
        <Image src={loginHero} mode="aspectFill" className="w-full h-[500px]" />
        <View className="absolute left-0 right-0 bottom-0 h-40" style={{ background: 'linear-gradient(180deg, rgba(245,247,251,0) 0%, #f5f7fb 86%)' }} />
      </View>

      <View className="px-6 -mt-20 relative z-10">
        <View className="ylz-card p-5 flex items-center justify-between">
          <View className="items-center flex-1">
            <View className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto">
              <WalletCards size={30} color="#079647" />
            </View>
            <Text className="block text-center text-base font-semibold text-gray-900 mt-3">算清每一趟</Text>
            <Text className="block text-center text-xs text-gray-500 mt-1">算出真实利润</Text>
          </View>
          <View className="w-px h-20 bg-gray-200" />
          <View className="items-center flex-1">
            <View className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto">
              <TrendingUp size={30} color="#079647" />
            </View>
            <Text className="block text-center text-base font-semibold text-gray-900 mt-3">赚钱更明白</Text>
            <Text className="block text-center text-xs text-gray-500 mt-1">发现赚钱机会</Text>
          </View>
          <View className="w-px h-20 bg-gray-200" />
          <View className="items-center flex-1">
            <View className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto">
              <ShieldCheck size={30} color="#079647" />
            </View>
            <Text className="block text-center text-base font-semibold text-gray-900 mt-3">数据更安全</Text>
            <Text className="block text-center text-xs text-gray-500 mt-1">本地自动保存</Text>
          </View>
        </View>
      </View>

      <View className="px-6 pb-10 pt-8">
        <Button className="w-full h-14 rounded-full ylz-green-btn" onClick={handleLogin} disabled={loading}>
          <Text className="block text-white text-lg font-semibold">微信快捷登录</Text>
        </Button>
        <Text className="block text-center text-sm text-gray-500 mt-5">
          ○ 我已阅读并同意《用户协议》和《隐私政策》
        </Text>
        <Text className="block text-center text-xs text-gray-400 mt-8">专为卡友打造的赚钱助手</Text>
      </View>
    </View>
  );
};

export default LoginPage;
