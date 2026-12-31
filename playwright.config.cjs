module.exports={
 testDir:'./tests',testMatch:'browser.spec.js',timeout:30000,
 use:{baseURL:'http://127.0.0.1:4175',browserName:'chromium',
  launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage']}},
 webServer:{command:'npm start',url:'http://127.0.0.1:4175',reuseExistingServer:!process.env.CI},
 reporter:[['list'],['html',{open:'never',outputFolder:'browser-report'}]]
};
