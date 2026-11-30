const { chromium } = require('playwright');
const fs = require('fs');
(async()=>{const b=await chromium.launch();
const d=require('path').resolve(process.argv[2] || (__dirname + '/..'));
// board PNGs
let p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
for (const f of ['lifestyle-board-color','lifestyle-board-color-transparent','lifestyle-board-light','lifestyle-board-dark','lifestyle-board-light-transparent','lifestyle-board-dark-transparent']){
  await p.goto('file://'+d+'/board/'+f+'.svg'); await p.waitForTimeout(200);
  await p.screenshot({path:d+'/board/'+f+'.png', omitBackground: f.includes('transparent')});
}
await p.close();
// icon PNGs 512, transparent
p=await b.newPage({viewport:{width:512,height:512}});
for (const t of ['color','light','dark']) for (const f of fs.readdirSync(d+'/icons/'+t).filter(x=>x.endsWith('.svg'))){
  await p.goto('file://'+d+'/icons/'+t+'/'+f); await p.screenshot({path:d+'/icons/'+t+'/'+f.replace('.svg','.png'),omitBackground:true});
}
// contact sheet
const names=JSON.parse(fs.readFileSync(d+'/icons/names.json'));
const cell=(n,l,t)=>`<figure><img src="icons/${t}/${n}-${t}.svg"><figcaption>${l}<small>${n}</small></figcaption></figure>`;
for (const t of ['color','light','dark']){
 const html=`<!doctype html><style>@font-face{font-family:Oswald;src:url(../../fonts/Oswald/Oswald-VariableFont_wght.ttf)}@font-face{font-family:Caveat;src:url(../../fonts/Caveat/Caveat-VariableFont_wght.ttf)}
 body{margin:0;padding:56px;background:${t!=='dark'?'#F5F3EC':'#1F6F8B'};color:${t!=='dark'?'#231F20':'#F5F3EC'};font-family:Oswald;width:1488px}
 h1{font:600 64px/1 Oswald;text-transform:uppercase;margin:0 0 6px}p{font:600 34px Caveat;margin:0 0 36px;transform:rotate(-2deg);transform-origin:left;display:inline-block}
 .g{display:grid;grid-template-columns:repeat(8,1fr);gap:18px 14px}figure{margin:0;text-align:center}img{width:150px;height:150px}
 figcaption{font:500 15px Oswald;text-transform:uppercase;letter-spacing:.08em}small{display:block;font:400 12px monospace;opacity:.6;text-transform:none;letter-spacing:0}</style>
 <h1>Life at Mulki Surf Brothers</h1><p>${names.length} illustrations · ${t==='color'?'in colour':t==='light'?'charcoal paint on off-white':'off-white paint on Deep Ocean'}</p><div class="g">${names.map(([n,l])=>cell(n,l,t)).join('')}</div>`;
 fs.writeFileSync(d+`/contact-${t}.html`,html);
 const q=await b.newPage({viewport:{width:1600,height:1000}});await q.goto('file://'+d+`/contact-${t}.html`);await q.waitForTimeout(400);
 await q.screenshot({path:d+`/lifestyle-icons-sheet-${t}.png`,fullPage:true});await q.close();
}
await b.close();})();
