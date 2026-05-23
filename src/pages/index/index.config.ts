export default typeof definePageConfig === 'function'
  ? definePageConfig({
    navigationBarTitleText: '一路赚'
  })
  : { navigationBarTitleText: '一路赚' }
