export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '算利润' })
  : { navigationBarTitleText: '算利润' }
