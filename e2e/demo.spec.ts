import { expect,test } from '@playwright/test';
test('refund comparison, replay, verification, report and reset',async({page})=>{
  await page.goto('/demo/case/refund');
  await expect(page.getByText('₹1,000',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Compare',exact:true}).click();
  await expect(page.getByText('Flagged contradiction')).toBeVisible();
  await page.getByRole('button',{name:'Promise Replay',exact:true}).click();
  await page.getByRole('slider').focus();
  await page.keyboard.press('Home');
  await expect(page.getByText('Event 1 of 5')).toBeVisible();
  await page.getByRole('button',{name:'Add evidence'}).click();
  await page.getByLabel('Evidence title').fill('Final refund receipt');
  await page.getByLabel('Source text').fill('Transferred the remaining INR 1,000.');
  await page.getByLabel('Record as').selectOption('payment');
  await page.getByLabel('Transaction reference').fill('NL-FINAL');
  await page.getByLabel('Verified amount').fill('1000');
  await page.getByRole('button',{name:'Save evidence'}).click();
  await expect(page.getByText('Fulfilled',{exact:true})).toBeVisible();
  const download=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download report'}).click();
  expect((await download).suggestedFilename()).toBe('proofloop-case.pdf');
  await page.getByRole('button',{name:'Reset demo'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Reset demo'}).click();
  await page.getByRole('link',{name:/Headphone return refund/}).click();
  await expect(page.getByText('₹1,000',{exact:true})).toBeVisible();
});
for(const width of [360,390,768,1024,1440,1920]) test('fits at '+width,async({page})=>{
  await page.setViewportSize({width,height:820});
  for(const route of ['/','/demo/case/refund']){
    await page.goto(route);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  if(width===360){await page.getByRole('navigation',{name:'Mobile workspace'}).getByRole('link',{name:'Evidence'}).click();await expect(page.getByRole('heading',{name:'Evidence library'})).toBeVisible();}
});
test('captures a commitment from an uploaded text file',async({page})=>{
  await page.goto('/demo/new');
  await page.getByLabel(/Drop a sample text file/).setInputFiles({name:'promise.txt',mimeType:'text/plain',buffer:Buffer.from('INR 125 by 2027-05-15')});
  await expect(page.getByText('File read. Review the source text below.')).toBeVisible();
  await page.getByRole('button',{name:'Review source details'}).click();
  await page.getByLabel('Title',{exact:true}).fill('Library deposit');
  await page.getByLabel('Responsible party').fill('Library');
  await page.getByRole('button',{name:'Save commitment'}).click();
  await expect(page.getByRole('heading',{name:'Library deposit'})).toBeVisible();
  await expect(page.getByText('Due 2027-05-15',{exact:false})).toBeVisible();
});
if(process.env.PROOFLOOP_SCREENSHOTS) test('save product screenshots',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  await page.screenshot({path:'docs/screenshots/landing.png'});
  await page.goto('/demo/case/refund');
  await page.getByRole('button',{name:'Promise Replay',exact:true}).click();
  await expect(page.getByRole('slider')).toBeVisible();
  await page.screenshot({path:'docs/screenshots/promise-replay.png',fullPage:true,animations:'disabled'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/demo');
  await page.screenshot({path:'docs/screenshots/mobile-overview.png',fullPage:true});
});
