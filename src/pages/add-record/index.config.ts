export default typeof definePageConfig === 'function'
  ? definePageConfig({
    navigationBarTitleText: '记一单'
  })
  : { navigationBarTitleText: '记一单' }
