const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:8765/errol/dream.html');await p.waitForTimeout(300);
const r=await p.evaluate(async()=>{const vals=[...new Set(Object.values(VOICE))];let bad=[];for(const f of vals){const x=await fetch(f,{method:'HEAD'});if(!x.ok)bad.push(f)}return {n:Object.keys(VOICE).length,files:vals.length,bad}});console.log(JSON.stringify(r));
// every line the app says must have a clip
const said=JSON.parse(require('fs').readFileSync('said.json'));const miss=await p.evaluate(s=>[...new Set(s)].filter(x=>{const [w,...t]=x.split('|');return !clipFor(t.join('|'),w==='monty'?'monty':null)}),said);console.log('said without clip:',miss);
await b.close()})();
