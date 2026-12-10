import { defineConfig } from '@playwright/test';
const port=Number(process.env.PROOFLOOP_TEST_PORT??3150);
const url='http://localhost:'+port;
export default defineConfig({testDir:'./e2e',use:{baseURL:url,channel:process.env.PROOFLOOP_BROWSER_CHANNEL},webServer:{command:'npm run start -- --port '+port,url,reuseExistingServer:!process.env.CI}});
