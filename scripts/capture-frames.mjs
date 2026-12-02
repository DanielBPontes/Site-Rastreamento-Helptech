import {chromium} from '@playwright/test';
import sharp from 'sharp';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || undefined});
try{for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
  const page=await browser.newPage({viewport:{width,height}});await page.goto('http://127.0.0.1:4321/?test');await page.waitForFunction(()=>window.__experience);
  // A locator screenshot is a crop of the composed page. Hide HTML overlays so
  // the generated LCP/fallback contains only the WebGL frame and studio backdrop.
  await page.addStyleTag({content:'.site-header,[data-stage] > :not([data-canvas]),[data-stage] > :not([data-canvas]) *{visibility:hidden!important}canvas[data-canvas]{transition:none!important}'});
  for(const [index,p] of [0,.22,.38,.64,.76,.94].entries()){
    await page.evaluate(async progress=>{window.__experience.setProgress(progress);await window.__experience.waitForIdle();},p);
    if(await page.evaluate(()=>window.__experience.getTier())===0)throw new Error('WebGL indisponível; não sobrescrever pôsteres com fallback.');
    const canvas=page.locator('canvas[data-canvas]');const buffer=await canvas.screenshot({omitBackground:false});
    const suffix=name==='mobile'?'-mobile':'';
    await sharp(buffer).webp({quality:82}).toFile(`public/assets/provisional/scene-${index+1}${suffix}.webp`);
    await sharp(buffer).avif({quality:52}).toFile(`public/assets/provisional/scene-${index+1}${suffix}.avif`);
  }await page.close();
}await sharp('public/assets/provisional/scene-1.webp').resize(1200,630,{fit:'cover'}).webp({quality:85}).toFile('public/assets/provisional/og.webp');}finally{await browser.close();}
console.log('Quadros WebGL desktop/mobile capturados.');
