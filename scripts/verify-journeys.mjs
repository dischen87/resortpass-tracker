// Run with Bun from the repository. Only read operations. Never submits a form with user data.
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {mkdirSync} from 'node:fs'
import {localeCodes,getLocaleDefinition} from '../src/i18n/locales'
import {getRoutePath} from '../src/i18n/routes'
import {passRates,comparePasses} from '../src/data/pass-comparison'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright')
const artifacts=join(import.meta.dir,'../data/editorial')
mkdirSync(artifacts,{recursive:true,mode:0o700})
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
const base='https://www.resortpass-europapark.ch'
const langs=Object.fromEntries(localeCodes.map(lang=>[lang,{tag:getLocaleDefinition(lang).bcp47,hub:getRoutePath('parkGuide',lang)}]))
const year = new Date().getUTCFullYear()+1
const date = year+'-12-31'
const headers={'X-ResortPass-Test':'1'}
let seq=1
async function call(language,name,options){
 const req=await fetch(base+'/api/mcp',{method:'POST',headers:{...headers,Accept:'application/json, text/event-stream','Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:seq++,method:'tools/call',params:{name,arguments:{language,...options}}})})
 const body=await req.json()
 assert.ok(body.result?.structuredContent,JSON.stringify(body).slice(0,300))
 const data=body.result.structuredContent
 assert.equal(data.language,language)
 return name==='find_guide'?data.guides[0]:data
}
const browser=await chromium.launch({channel:'chrome',headless:true})
const cases=[],fails=[],posts=[]
const queue=Object.entries(langs).flatMap(([lang,v])=>[390,1360].map(width=>({lang,v,width})))
const tasks=['get_status','compare_passes','plan_visit','find_guide','search']
const options=[{pass:'gold'},{visits:5,adults:2,rulantica:0,scenario:'low',silverDays:'yes'},{date,days:1,group:'family',arrival:'late',crowd:'high',includesRulantica:true},{topic:'resortPassPrices'}]
async function run(){
 while(queue.length){
  const {lang,v,width}=queue.shift()
  const context=await browser.newContext({viewport:{width,height:842},extraHTTPHeaders:headers,reducedMotion:'reduce'})
  context.setDefaultTimeout(11000)
  await context.route('**/*',route=>{
   const r=route.request(), u=new URL(r.url())
   if(u.protocol==='https:'&& (u.origin!==base||u.pathname.startsWith('/a/')))return route.abort()
   if(r.method()==='POST'&&!u.pathname.endsWith('/search')){posts.push([lang,u.pathname]);return route.abort()}
   return route.continue()
  })
  for(const [i,task] of tasks.entries()){
   const page=await context.newPage()
   let url
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   try{
    const data=task==='search'?{action_url:base+v.hub}:await call(lang,task,options[i])
    url=task==='find_guide'?data.source_url:data.action_url
    assert.equal(new URL(url).origin,base)
    await page.evaluate(href=>{let a=document.createElement('a');a.href=href;a.textContent='Open';document.body.append(a)},url)
    await Promise.all([page.waitForURL(url,{waitUntil:'domcontentloaded'}),page.getByRole('link').click()])
    await page.waitForLoadState('domcontentloaded')
    assert.equal(await page.locator('html').getAttribute('lang'),v.tag)
    assert.equal(new URL(await page.locator('[rel=canonical]').getAttribute('href')).search,'')
    const name=k=>page.locator('[name="'+k+'"]').first()
    if(task==='get_status'){
     await page.waitForFunction(()=>!document.querySelector('[name=silver]').checked && document.querySelector('[name=gold]').checked)
     assert.ok(await name('gold').isChecked())
     assert.ok(data.officialShopUrl.endsWith('resortpass-gold'))
     assert.equal(await name('email').inputValue(),'')
     assert.ok(await page.locator('#benachrichtigung').isVisible())
     assert.ok(await page.locator('[data-language-equivalent=true]').evaluateAll(a=>a.length>=16&&a.every(n=>n.href.endsWith('?pass=gold#benachrichtigung'))))
    }else if(task==='compare_passes'){
     await page.waitForSelector('[data-rp-calculator]:visible')
     for(const [key,x] of Object.entries(options[i]))assert.equal(await name(key).inputValue(),String(x))
     assert.ok(passRates('low').park, 'Recheck expired price bands before running the comparison example')
     assert.deepEqual(data.pricing.totals,comparePasses(options[i]).totals)
     assert.equal(data.pricing.total,null)
     for(const [key,x] of Object.entries(data.pricing.totals))assert.equal(parseFloat((await page.locator('[data-result='+key+'] strong').innerText()).replace(/[^\d.,]/g,'')),x)
     if(['de','fr','he'].includes(lang))await page.screenshot({path:join(artifacts,'calc-'+lang+width+'.jpg')})
     await name('adults').fill('3')
     await page.waitForFunction(()=>location.search.includes('adults=3'))
     await page.locator('.planning-hero__title').locator('..').locator('a.btn-primary').click()
     assert.equal(new URL(page.url()).searchParams.get('adults'),'3')
     await page.reload({waitUntil:'domcontentloaded'})
     await page.waitForFunction(()=>document.querySelector('[name=adults]').value==='3')
    }else if(task==='plan_visit'){
     assert.equal(data.recommendedDays,3)
     for(const [key,x] of Object.entries({'visit-date':date,days:'1',group:'family',arrival:'late',crowd:'high'}))assert.equal(await name(key).inputValue(),x)
     assert.ok(await name('rulantica').isChecked())
     assert.equal(await page.locator('[data-result-days]').textContent(),'3')
     const [file]=await Promise.all([page.waitForEvent('download'),page.locator('[data-calendar-download]').click()])
     const ics=readFileSync(await file.path(),'utf8')
     assert.ok(ics.includes('DTSTART;VALUE=DATE:'+year+'1231'))
     assert.ok(ics.includes('DTEND;VALUE=DATE:'+(year+1)+'0103'))
     await file.delete()
    }else if(task==='find_guide'){
     await page.locator('a[href$="#mathias-graf"]').first().click()
     await page.waitForURL(data.author_profile_url,{waitUntil:'domcontentloaded'})
     await page.locator('#mathias-graf a').evaluateAll((links,href)=>links.find(e=>e.href===href).click(),url)
     await page.waitForURL(url,{waitUntil:'domcontentloaded'})
     assert.ok(await page.locator('h1').isVisible())
    }else{
     await page.locator('#guide-query').fill('ResortPass Gold')
     await page.locator('#search button').click()
     await page.waitForSelector('#search ol li a')
     assert.ok(await page.locator('#search ol li a').evaluateAll(a=>a.every(e=>e.origin===location.origin)))
    }
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert.ok(overflow<=1,'overflow '+overflow)
    assert.deepEqual(errors,[])
    cases.push({lang,width,task,url,ok:true})
   }catch(e){const failure={lang,width,task,url,error:e.message.slice(0,290),errors};fails.push(failure); console.log(JSON.stringify(failure))}
   finally{await page.close()}
  }
  await context.close()
  console.log(lang,width,cases.length,'OK',fails.length,'errors')
 }
}
try{await Promise.all([run(),run(),run()])}finally{
 await browser.close()
 writeFileSync(join(artifacts,'browser.json'),JSON.stringify({cases,fails,posts},null,2))
 console.log({passed:cases.length,failed:fails.length,unexpectedPOST:posts.length})
 if(posts.length||fails.length)process.exitCode=1
}
