import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PW_CORE||'playwright-core');
const root=process.env.TX_STAGE,ext=path.resolve(root,'extension');
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(f,'utf8');
const origin='https://10.0.0.252:8443';
const check=(ok,name)=>{ console.log(ok?'PASS':'FAIL',name); if(!ok)process.exitCode=1 };
for(const dir of ['extension','txtheme']){
 const files=fs.readdirSync(dir,{recursive:true}).filter(f=>fs.statSync(path.join(dir,f)).isFile());
 const packed=path.join(root,dir);
 assert.deepEqual(fs.readdirSync(packed,{recursive:true}).filter(f=>fs.statSync(path.join(packed,f)).isFile()).sort(),[...files].sort());
 for(const f of files){
   const buf=fs.readFileSync(path.join(packed,f));
   const local=fs.readFileSync(path.join(dir,f));
   assert.ok(buf.equals(local)||(!f.endsWith('.png')&&buf.toString().replaceAll('\r\n','\n')===local.toString().replaceAll('\r\n','\n')),f);
   if(f.endsWith('.sh'))check(!buf.includes(13),f+' LF');
 }
 console.log('PASS',dir,files.length,'sources (normalized EOL)');
}
async function launch(folder){
 const c=await chromium.launchPersistentContext('',{channel:'chromium',headless:true,args:['--disable-extensions-except='+folder,'--load-extension='+folder,'--host-resolver-rules=MAP * ~NOTFOUND']});
 c.setDefaultTimeout(4500);
 const sw=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');
 const opts=await c.newPage();
 await opts.goto(sw.url().replace('background.js','options.html'));
 await opts.waitForFunction(()=>!document.querySelector('#grant').disabled);
 return {c,opts,sw};
}
const raw=await launch(ext);
try {
 console.log('Chromium',raw.c.browser().version());
 check((await raw.opts.innerText('#status')).includes('尚未授权'),'ZIP default');
 await raw.opts.evaluate(()=>{chrome.permissions.request=async()=>false});
 await raw.opts.click('#grant');
 await raw.opts.waitForFunction(()=>!document.querySelector('#grant').disabled);
 check((await raw.opts.innerText('#status')).includes('未获得'),'mock denial');
 const p=await raw.c.newPage();
 await p.route('**/*',r=>r.abort());
 const asp=read(path.join(root,'txtheme/webs/Module_txtheme.asp'));
 await p.setContent(asp.replace(/<script[^>]+src=[^>]+><\/script>|<link[^>]+>| onload="init\(\);"/gi,''));
 const result=await p.evaluate(()=>{
   window.$={ajax:req=>req.success({result:'invalid_theme'})};
   setTheme('rog');
   return document.querySelector('#txtheme_status').textContent;
 });
 check(!result.includes('ROG-inspired'),'API rejection must not display success: '+result);
 const disabled=await p.evaluate(()=>{applyTheme('stock','0'); return document.querySelector('.active').id});
 check(disabled==='tx-theme-disable','disabled state selected: '+disabled);
 const choices=await p.evaluate(()=>{
   window.$={ajax:req=>{
     const {id,params}=JSON.parse(req.data);
     if(params.length!==1 || params[0]!==choice) throw Error('unexpected parameters');
     req.success({result:String(id)});
   }};
   let choice;
   return ['rog','disable','stock'].map(value=>{
     choice=value;
     setTheme(value);
     return [...document.querySelectorAll('.tx-theme-choice.active')].map(el=>el.id).join();
   });
 });
 check(choices.join()==='tx-theme-rog,tx-theme-disable,tx-theme-stock','API confirmation '+choices);
} finally {await raw.c.close()}
// Only in an isolated fixture, pregrant the same host instead of interacting with a native prompt.
const fixture=fs.mkdtempSync(path.join(root,'fixture-'));
fs.cpSync(ext,fixture,{recursive:true});
const mf=path.join(fixture,'manifest.json'),manifest=JSON.parse(read(mf));
manifest.host_permissions=manifest.optional_host_permissions;
fs.writeFileSync(mf,JSON.stringify(manifest));
const {c,opts,sw}=await launch(fixture);
try {
 await c.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<body class="bg"><div id="TopBanner"></div>'+(r.request().url().endsWith('index.asp')?'<iframe src="/panel.asp"></iframe>':'')}));
 const page=await c.newPage(),other=await c.newPage();
 await page.goto(origin+'/index.asp');
 await other.goto(origin.replace('8443','9443')+'/other.asp');
 const theme=()=>{const s=getComputedStyle(document.documentElement);return s.getPropertyValue('--gs7').trim()?'box':s.getPropertyValue('--tx-highlight').trim()?'rog':'stock'};
 const state=async()=>Promise.all([...page.frames(),other].map(f=>f.evaluate(theme)));
 async function verify(target,name){
   const expected=[target,target,'stock'].join();
   let actual;
   for(let n=0;n<30;n++){
     actual=(await state()).join();
     if(actual===expected)break;
     await new Promise(r=>setTimeout(r,80));
   }
   check(actual===expected,name+' '+actual);
 }
 for(const [id,target] of [['grant','rog'],['box','box'],['grant','rog'],['stock','stock']]){
   await opts.click('#'+id);
   await opts.waitForFunction(id=>!document.querySelector(id).disabled,id==='grant'?'#box':'#grant');
   console.log(await opts.innerText('#status'));
   await verify(target,'switch');
   await page.reload();
   await verify(target,'reload');
   if(target!=='stock'){
     await page.frames()[1].goto(origin+'/next.asp');
     await verify(target,'panel navigation');
   }
 }

 await sw.evaluate(()=>{
   const insert=chrome.scripting.insertCSS.bind(chrome.scripting);
   chrome.scripting.insertCSS=async()=>{
     chrome.scripting.insertCSS=insert;
     throw Error('simulated CSS failure');
   };
 });
 await opts.click('#grant');
 await opts.waitForFunction(()=>!document.querySelector('#box').disabled);
 const message=await opts.innerText('#status');
 check(message.includes('\u5931\u8d25'),'CSS failure feedback '+message+' '+(await state()));
 await opts.click('#grant');
 await verify('rog','retry');
} finally {await c.close()}


