export default defineAppConfig({
  pages: [
    'pages/login/index',
    'pages/role-select/index',
    'pages/vehicle/index',
    'pages/index/index',
    'pages/add-record/index',
    'pages/freight-calc/index',
    'pages/stats/index',
    'pages/profile/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#0f9f6e',
    navigationBarTitleText: '一路赚',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#64748b',
    selectedColor: '#0f9f6e',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页',
        iconPath: './assets/tabbar/home.png',
        selectedIconPath: './assets/tabbar/home-active.png'
      },
      {
        pagePath: 'pages/add-record/index',
        text: '记一单',
        iconPath: './assets/tabbar/circle-plus.png',
        selectedIconPath: './assets/tabbar/circle-plus-active.png'
      },
      {
        pagePath: 'pages/freight-calc/index',
        text: '算利润',
        iconPath: './assets/tabbar/calculator.png',
        selectedIconPath: './assets/tabbar/calculator-active.png'
      },
      {
        pagePath: 'pages/stats/index',
        text: '赚钱分析',
        iconPath: './assets/tabbar/chart-bar.png',
        selectedIconPath: './assets/tabbar/chart-bar-active.png'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: './assets/tabbar/user.png',
        selectedIconPath: './assets/tabbar/user-active.png'
      }
    ]
  }
})
