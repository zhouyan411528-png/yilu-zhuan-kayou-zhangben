export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/add-record/index',
    'pages/freight-calc/index',
    'pages/shipment/index',
    'pages/stats/index',
    'pages/profile/index'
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
        pagePath: 'pages/shipment/index',
        text: '运单',
        iconPath: './assets/tabbar/package.png',
        selectedIconPath: './assets/tabbar/package-active.png'
      },
      {
        pagePath: 'pages/stats/index',
        text: '统计',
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
