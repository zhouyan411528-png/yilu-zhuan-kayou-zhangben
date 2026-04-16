export default typeof definePageConfig === 'function'
  ? definePageConfig({
    navigationBarTitleText: '记账'
  })
  : { navigationBarTitleText: '记账' }
