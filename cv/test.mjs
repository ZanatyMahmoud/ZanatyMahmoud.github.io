import chrome from '@sparticuz/chromium';
import p from 'puppeteer-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const b=await p.launch({args:chrome.args,executablePath:await chrome.executablePath()})
try{
const page=await b.newPage()
page.on('pageerror',e=>console.error(e))
for(const [width,height] of [[1280,850],[360,740],[320,550]]) for(const lang of ['ar','en']){
 await page.setViewport({width,height})
 await page.goto('file://'+process.cwd()+'/'+(lang==='ar'?'index':'en')+'.html')
 for(const theme of ['dark','light']){
 if(await page.evaluate(()=>document.documentElement.dataset.theme)!==theme) await page.click('.theme-toggle')
 const buttons=await page.$$("a.print-button"); assert.equal(buttons.length,2); for(const button of buttons){
 await button.evaluate(el=>{el.focus();el.click()})
 assert(await page.$('dialog[open]'))
 assert(await page.evaluate(()=>{const d=document.querySelector('dialog');return d.scrollWidth<=d.clientWidth+1&&getComputedStyle(d).backgroundColor===getComputedStyle(document.body).backgroundColor}))
 if((lang==='ar'&&width===360&&theme==='dark')||(lang==='en'&&width===1280&&theme==='light'))await page.screenshot({path:'/tmp/'+lang+'.png'})
 for(const l of ['AR','EN']) for(const v of ['ATS','Pro','Full','Brief']){
 const links=await page.evaluate((l,v)=>{
 for(const value of [l,v])document.querySelector('dialog input[value="'+value+'"]').click()
 return Array.from(document.querySelectorAll('dialog a'),e=>e.href)
 },l,v)
 assert(links.length===2&&links[0]===links[1]&&links[0].endsWith('-'+v+'-'+l+'.pdf')&&fs.existsSync(new URL(links[0])))
 }
 await page.keyboard.press('Escape')
 assert(!await page.$('dialog[open]'))
 }
 console.log(width,lang,theme)
 }
}
}finally{await b.close()}
