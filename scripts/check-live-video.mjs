// Optional external smoke check used only while temporary fixture data is installed.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
(async () => {
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next','start','--port','3112'], { stdio:'ignore' });
  let browser;
  const result = { loaded:false, playing:false, detail:'' };
  try {
    for (let i=0;i<80;i++) { try { if ((await fetch('http://localhost:3112')).ok) break; } catch {} await new Promise(resolve=>setTimeout(resolve,250)); }
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport:{width:390,height:844} });
    const failures=[];
    page.on('requestfailed',request=>{if(request.url().includes('youtube'))failures.push(request.failure()?.errorText);});
    await page.goto('http://localhost:3112/');
    await page.locator('#videos button').first().click();
    const iframe = page.locator('#videos iframe').first();
    await iframe.waitFor();
    result.loaded=true;
    try {
      const video=iframe.contentFrame().locator('video').first();
      await video.waitFor({state:'attached',timeout:20000});
      await video.evaluate(element=>{element.muted=true; return element.play().catch(()=>{});});
      for(let i=0;i<20;i++){
        if(await video.evaluate(element=>!element.paused&&element.currentTime>0)){result.playing=true;break;}
        await new Promise(resolve=>setTimeout(resolve,500));
      }
      result.detail=await video.evaluate(element=>JSON.stringify({currentTime:element.currentTime,paused:element.paused,readyState:element.readyState}));
    } catch {
      const frame=page.frames().find(frame=>frame.url().includes('youtube-nocookie.com'));
      result.detail=frame ? (await frame.locator('body').innerText().catch(()=> 'External frame unavailable')).slice(0,350) : 'External frame unavailable';
      if(failures.length)result.detail+=' '+failures.join(',');
    }
  } finally {
    if(browser)await browser.close();server.kill('SIGTERM');
    fs.writeFileSync('/tmp/geoart-live-video-result.json',JSON.stringify(result,null,2));
    console.log('Live YouTube embed:',JSON.stringify(result));
  }
})().catch(error=>{console.error(error.message);process.exit(1)});
