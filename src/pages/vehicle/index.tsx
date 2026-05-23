import { View, Text } from '@tarojs/components';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Network } from '@/network';
import Taro from '@tarojs/taro';
import { getStoredUser, getVehicle, hasVehicleInfo, saveStoredUser, saveVehicle, type VehicleInfo } from '@/lib/yiluzhuan';

const numberValue = (value?: number) => (value ? String(value) : '');

const VehiclePage = () => {
  const [form, setForm] = useState<Record<string, string>>({
    vehicleType: '',
    fuelConsumption: '',
    fuelPrice: '',
    monthlyFixedCost: '',
    loanOrRent: '',
    insurance: '',
    otherFixedCost: '',
  });

  useEffect(() => {
    const local = getVehicle();
    if (local) {
      setForm({
        vehicleType: local.vehicleType || '',
        fuelConsumption: numberValue(local.fuelConsumption),
        fuelPrice: numberValue(local.fuelPrice),
        monthlyFixedCost: numberValue(local.monthlyFixedCost),
        loanOrRent: numberValue(local.loanOrRent),
        insurance: numberValue(local.insurance),
        otherFixedCost: numberValue(local.otherFixedCost),
      });
    }
  }, []);

  const setField = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const submit = async () => {
    if (!form.vehicleType || !form.fuelConsumption || !form.fuelPrice) {
      Taro.showToast({ title: '请先填写车型、油耗和柴油价格', icon: 'none' });
      return;
    }
    const user = getStoredUser();
    const vehicle: VehicleInfo = {
      userId: user?.userId,
      vehicleType: form.vehicleType,
      fuelConsumption: Number(form.fuelConsumption) || 0,
      fuelPrice: Number(form.fuelPrice) || 0,
      monthlyFixedCost: Number(form.monthlyFixedCost) || 0,
      loanOrRent: Number(form.loanOrRent) || 0,
      insurance: Number(form.insurance) || 0,
      otherFixedCost: Number(form.otherFixedCost) || 0,
    };
    try {
      await Network.request({
        url: '/api/vehicle',
        method: 'PUT',
        header: user?.token ? { Authorization: `Bearer ${user.token}` } : undefined,
        data: vehicle,
      });
    } catch {}
    saveVehicle(vehicle);
    if (user) {
      saveStoredUser({ ...user, vehicleCompleted: hasVehicleInfo(vehicle) });
    }
    Taro.showToast({ title: '已保存', icon: 'success' });
    setTimeout(() => Taro.switchTab({ url: '/pages/index/index' }), 400);
  };

  const row = (label: string, key: string, placeholder: string, digit = true, optional = false) => (
    <View className="py-3 border-b border-gray-100">
      <Text className="block text-sm text-gray-600 mb-2">{label}{optional ? '（选填）' : ''}</Text>
      <Input
        className="h-11 bg-gray-50 rounded-lg px-3 text-base"
        type={digit ? 'digit' : 'text'}
        placeholder={placeholder}
        value={form[key]}
        onInput={(e: any) => setField(key, e.detail.value)}
      />
    </View>
  );

  return (
    <View className="min-h-screen bg-gray-50 pb-8">
      <View className="px-4 py-5 bg-green-600">
        <Text className="block text-white text-xl font-semibold">我的爱车</Text>
        <Text className="block text-green-50 text-sm mt-1">车辆参数越准，每趟真实利润越清楚。</Text>
      </View>
      <View className="px-4 mt-4">
        <View className="bg-white rounded-xl p-4">
          {row('车型/车长', 'vehicleType', '例如 6.8米高栏', false)}
          {row('百公里油耗', 'fuelConsumption', '例如 32')}
          {row('柴油价格', 'fuelPrice', '例如 7.2')}
          {row('月固定成本', 'monthlyFixedCost', '例如 5000', true, true)}
          {row('车贷/租金', 'loanOrRent', '例如 3500', true, true)}
          {row('保险', 'insurance', '例如 900', true, true)}
          {row('ETC/挂靠', 'otherFixedCost', '例如 600', true, true)}
        </View>
        <Button className="w-full h-12 rounded-xl bg-green-600 mt-5" onClick={submit}>
          <Text className="block text-white">保存车辆参数</Text>
        </Button>
      </View>
    </View>
  );
};

export default VehiclePage;
