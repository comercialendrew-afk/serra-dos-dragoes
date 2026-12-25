const {chromium}=require('playwright');// Sobe o servidor antes: na pasta do jogo, npx serve -l 8123
const start=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async(w,h,gfx=2)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(50000);p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));p.on('console',m=>(m.type()=='error'||/THREE/.test(m.text()))&&!/ERR_FAILED|GL Driver|deprecated/.test(m.text())&&console.log('C',m.text().slice(0,900)));
await p.addInitScript(g=>{if(!localStorage.getItem('serra-dos-dragoes-1'))localStorage.setItem('serra-dos-dragoes-1',JSON.stringify({gfx:g}))},gfx);
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://localhost:8123')||u.includes('three.min'))return r.continue();return r.abort()});
await p.goto('http://localhost:8123/index.html');await p.waitForTimeout(1500);return p};return{b,open}};
module.exports=start;
