import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./tests',testMatch:'routing.spec.ts',fullyParallel:true,
 use:{baseURL:'http://localhost:3101'},
 webServer:{command:'npm run dev -- --port 3101',url:'http://localhost:3101',reuseExistingServer:true},
 projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium'}}],
});
