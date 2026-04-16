export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '预算' })
  : { navigationBarTitleText: '预算' }
