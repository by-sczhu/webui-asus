import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PW_CORE || 'playwright-core');
const root=path.dirname(process.env.TX_WWW);
const read=f=>fs.readFileSync(f,'utf8');
const files=fs.readdirSync(root,{recursive:true}).map(f=>f.replaceAll('\\','/')).sort();
const css=new Map(files.filter(f=>f.endsWith('.css')).map(f=>[f.toLowerCase(),read(path.join(root,f))]));
const browser=await chromium.launch();
const results=[], missing=new Set(), counts={};
try {
 const page=await browser.newPage({viewport:{width:1366,height:900}});
 await page.route('**/*',route=>route.abort());
 await page.evaluate(styles=>{
   window.themes=styles.map(text=>{const s=new CSSStyleSheet();s.replaceSync(text);return s});
 },['rog-theme','box'].map(f=>read('extension/'+f+'.css')));
 for(const file of files.filter(f=>/\.(asp|html?)$/i.test(f))){
   let html=read(path.join(root,file)).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,'').replace(/<%[\s\S]*?%>/g,'').replace(/<#.*?#>/g,'Label').replace(/<!--[\s\S]*?-->/g,'');
   if(!/<(?:body|table|html|div|form|input|span|p|a|section)\b/i.test(html)){
     results.push([file,'无静态页面标记']);continue;
   }
   html=html.replace(/<link\b[^>]*>/gi,tag=>{
     const href=tag.match(/href\s*=\s*["']?([^"'?\s>]+\.css)/i)?.[1]?.toLowerCase();
     if(!href)return '';
     const name=href.replace(/^\//,'');
     const style=css.get(path.posix.join(path.posix.dirname(file),name).toLowerCase())??css.get('www/'+name)??css.get('rom/etc/koolshare/'+name);
     if(!style)missing.add(href);
     return '<style>'+(style||'')+'</style>';
   });
   const info=await page.evaluate(html=>{
     document.adoptedStyleSheets=[];
     const doc=new DOMParser().parseFromString(html,'text/html');
     doc.querySelectorAll('script,iframe,object,embed,meta,base').forEach(el=>el.remove());
     document.head.replaceChildren(...doc.head.querySelectorAll('style'));
     document.body.replaceWith(doc.body);
     const freeze=document.createElement("style"); freeze.textContent="*{transition:none!important;animation:none!important}";document.head.append(freeze);
     const nodes=[document.body,...document.body.querySelectorAll('*:not(style,option,script,br)')];
     const sample=()=>nodes.map(el=>{
       const s=getComputedStyle(el);
       return [s.backgroundColor,s.backgroundImage.slice(0,95),s.color,s.filter];
     });
     const stock=sample();
     return themes.map((_,i)=>{
       document.adoptedStyleSheets=themes.slice(0,i+1);
       let changed=0;const left=[];
       sample().forEach((style,j)=>{
         if(style.some((v,k)=>stock[j][k]!==v))changed++;
         const el=nodes[j];
         const id=el.tagName+(el.id?'#'+el.id:'')+(el.className?' .'+String(el.className).slice(0,50):'');
         for(const k of [0,1,2]){
           const value=style[k];
           if(value!==stock[j][k]||!value.startsWith(k===1?'linear-gradient':'rgb('))continue;
           const [r,g,b]=value.match(/\d+/g)?.map(Number)||[];
           if((k!==2 && (b>r+4 || (r>210&&g>210&&b>210) || (r===g&&g===b&&r>35))) ||
              (k===2 && b>r+55 && g>r+30) || (r>140&&g>75&&g<190&&b<60&&k!==2))
              left.push(id+' '+k+' '+value.slice(0,48));
         }
       });
       return {changed,left:[...new Set(left)],nodes:nodes.length};
     });
   },html);
   for(const item of info)for(const key of item.left)counts[key]=(counts[key]||0)+1;
   results.push([file,...info]);
 }
} finally {await browser.close()}
fs.writeFileSync(path.join(root,'audit.json'),JSON.stringify(results));
const pages=results.filter(x=>x.length===3);
console.log(pages.length,results.length,missing, Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,18));
const rows=results.map(([f,a,b])=>b?[f,a.nodes,a.changed,b.changed,a.left.length,b.left.length].join(' | '):[f,a,'—','—','—','—'].join(' | '));
fs.writeFileSync('dist/theme-audit.md',`# TX-AX6000 388_34157 双主题离线检查

共 ${results.length} 个文件，其中 ${pages.length} 个含页面标记。使用 Chromium 加载静态模板和本地样式，替换翻译占位符，禁用固件脚本和外部请求。含隐藏控件、空壳、跳转和片段。各子页独立测试。未执行设备数据和交互流程。

变化数按背景色、背景图、文字色或滤镜与原厂不同的元素统计，含继承色。候选数是未变化的蓝灰、亮色或橙色等背景和青蓝文字的去重样式线索，含状态提示和图表。两项均不能作为完整覆盖率。

未匹配的样式引用 ${[...missing].join('、')||'无'}

路径 | 元素数 | GT 变化 | GS7 变化 | GT 候选 | GS7 候选
---|---|---|---|---|---
${rows.join('\n')}
`);


const notes=pages.filter(([,a,b])=>a.left.length||b.left.length).map(([f,a,b])=>{
 const list=[...new Set([...a.left,...b.left])].map(x=>x.replace(' 0 rgb',' 背景 rgb').replace(' 2 rgb',' 文字 rgb'));
 return '- **'+f+'** '+list.join('、');
});
fs.appendFileSync('dist/theme-audit.md','\n## 需在实机核对的样式\n\n两套主题的候选项合并列出。端口、告警、验证码、二维码及图表颜色保留功能含义。其余项目需结合设备状态确认。\n\n'+notes.join('\n')+'\n');
