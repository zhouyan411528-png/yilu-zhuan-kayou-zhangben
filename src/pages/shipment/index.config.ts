export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '运单记账' })
  : { navigationBarTitleText: '运单记账' }
