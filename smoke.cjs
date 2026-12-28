// Optional browser test. Use a local Playwright installation.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,process.argv[2]||'index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1200,height:800}})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(6000)
 const snap=async n=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+n+'.png'})}
 await p.goto(url);await p.waitForFunction('poses.length===6');await snap('room')
 await p.click('#fish');await p.waitForTimeout(520);assert(await p.evaluate('toward'))
 await p.click('#speech');await p.click('#lamp');await p.click('#speech');await snap('talk')
 await p.click('#speech');await p.click('#speech');await snap('book')
 await p.click('#close');await p.click('#call')
 for(let i=0;i<3;i++)await p.click('#speech')
 assert.equal(await p.textContent('h1'),'纸船的船票')
 await p.setViewportSize({width:390,height:844});await snap('smallbook')
 await p.click('#create')
 const box=await p.locator('#pad').boundingBox()
 await p.mouse.move(box.x+50,box.y+60);await p.mouse.down()
 await p.mouse.move(box.x+150,box.y+100,{steps:12});await p.mouse.up()
 await p.click('#save');await p.reload();await p.waitForFunction('poses.length===6');await snap('phone')
 await p.click('#book');assert.equal(await p.textContent('h1'),'床头的画')
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
 assert(file.suggestedFilename().endsWith('.png'))
 await p.click('#close');await p.click('#sound');await p.waitForSelector('#sound[aria-pressed=true]')
 await p.click('#sound');await p.waitForSelector('#sound[aria-pressed=false]')
 assert.deepEqual(errors,[]);console.log('OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
