export default typeof definePageConfig === 'function'
  ? definePageConfig({
    navigationBarTitleText: '赚钱分析'
  })
  : { navigationBarTitleText: '赚钱分析' }
