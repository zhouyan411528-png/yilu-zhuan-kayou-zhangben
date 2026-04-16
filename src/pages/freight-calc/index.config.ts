export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '运费计算' })
  : { navigationBarTitleText: '运费计算' }
