const { chromium } = require('playwright');
require('fs').mkdirSync(__dirname + '/mask', { recursive: true });
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:400}});
await p.goto('file://'+__dirname+'/masks.html');
const ids=await p.$$eval('svg',s=>s.map(e=>e.id));
for(const id of ids){await p.evaluate(id=>{document.querySelectorAll('svg').forEach(s=>s.style.display=s.id===id?'block':'none')},id);
await p.screenshot({path:__dirname+`/mask/${id}.png`,clip:{x:0,y:0,width:200,height:200},omitBackground:true});}
await b.close();console.log(ids.length)})();
