import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const records = JSON.parse(fs.readFileSync('data/videos.json','utf8'));
const server = spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3112'],{stdio:'ignore'});
let browser;
const results=[];
try {
  for(let i=0;i<80;i++){try{if((await fetch('http://localhost:3112')).ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,250));}
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:390,height:844}});
  for(const [index,record] of records.entries()){
    const result={title:record.translations?.ka.title ?? record.title,url:record.youtubeUrl,cover:false,playing:false,detail:''};
    try{
      await page.goto('http://localhost:3112/');
      const card=page.locator('#videos .video-card').nth(index);
      await card.scrollIntoViewIfNeeded();
      if (record.isDemo) await expect(card.locator('.video-demo')).toHaveText('საილუსტრაციო ვიდეო');
      else await expect(card.locator('.video-demo')).toHaveCount(0);
      await expect.poll(()=>card.locator('img').evaluate(image=>image.naturalWidth),{timeout:20000}).toBeGreaterThan(0);
      result.cover=true;
      await expect(card.locator('iframe')).toHaveCount(0);
      await card.getByRole('button').click();
      const frame=card.locator('iframe').contentFrame();
      const video=frame.locator('video').first();
      await video.waitFor({state:'attached',timeout:20000});
      await video.evaluate(video=>{video.muted=true;return video.play().catch(()=>{});});
      await expect.poll(()=>video.evaluate(video=>!video.paused&&video.currentTime>1&&video.readyState>=2),{timeout:25000}).toBe(true);
      result.playing=true;
      result.detail=await video.evaluate(video=>JSON.stringify({currentTime:video.currentTime,paused:video.paused,readyState:video.readyState}));
      await page.screenshot({path:`/tmp/geoart-demo-video-${index+1}.png`});
    }catch(error){
      result.detail=error.message.slice(0,450);
      const frame=page.frames().find(frame=>frame.url().includes('youtube-nocookie.com'));
      if(frame)result.detail+=' '+(await frame.locator('body').innerText().catch(()=> '')).slice(0,400);
    }
    results.push(result);console.log(JSON.stringify(result));
  }
}finally{
  if(browser)await browser.close();server.kill('SIGTERM');
  fs.writeFileSync('/tmp/geoart-demo-video-results.json',JSON.stringify(results,null,2));
}
if(results.length!==records.length||results.some(result=>!result.cover||!result.playing))process.exitCode=1;
