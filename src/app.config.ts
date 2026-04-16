export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/add-record/index',
    'pages/records/index',
    'pages/stats/index',
    'pages/freight-calc/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#16a34a',
    navigationBarTitleText: '货车记账',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#64748b',
    selectedColor: '#16a34a',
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
        text: '记账',
        iconPath: './assets/tabbar/circle-plus.png',
        selectedIconPath: './assets/tabbar/circle-plus-active.png'
      },
      {
        pagePath: 'pages/records/index',
        text: '账单',
        iconPath: './assets/tabbar/list-checks.png',
        selectedIconPath: './assets/tabbar/list-checks-active.png'
      },
      {
        pagePath: 'pages/stats/index',
        text: '统计',
        iconPath: './assets/tabbar/chart-bar.png',
        selectedIconPath: './assets/tabbar/chart-bar-active.png'
      },
      {
        pagePath: 'pages/freight-calc/index',
        text: '计算',
        iconPath: './assets/tabbar/calculator.png',
        selectedIconPath: './assets/tabbar/calculator-active.png'
      }
    ]
  }
})
