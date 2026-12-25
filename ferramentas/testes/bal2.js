const start=require('./t.js');const [,,id,diff,hp,gold]=process.argv;
(async()=>{const{b,open}=await start();const p=await open(400,300,0);
for(const bot of ['atento','simples']){const r=await p.evaluate(([id,diff,bot,hp,gold])=>{if(hp){DIFFS[diff].hp=hp;DIFFS[diff].gold=gold}window.requestAnimationFrame=()=>{};FX.breath=FX.burst=FX.emit=()=>{};S.diff=diff;UI.play(MAPS.find(m=>m.id===id));S.paused=true;
const P=world.perches.slice().sort((a,b)=>b.cover-a.cover),log=[],dr=[];
const val=w=>{const v={};for(const e of TYPES)v[e]=0;for(const [t,n] of waveFor(S.map,w)){const h=ENEMIES[t].hp*n;const E=ENEMIES[t];for(const e of TYPES)v[e]+=Math.max(...DRAGONS[e].elems.map(x=>E.boss?h*(ELEMS.includes(x)?.66:1):E.imm.includes(x)?0:(E.res||[]).includes(x)?h*.5:(E.weak||[]).includes(x)?h*1.3:h))}return v};
const spend=()=>{for(let g=0;g<40;g++){const n=S.dragons.length,free=P.find(q=>!q.dragon);
if(bot==='simples'){const t=TYPES[n%6];if(free&&n<2+S.wave*.6&&n<9){if(!buy(free,t))return;continue}let o=null;for(const d of S.dragons)for(let k=0;k<3;k++){const c=upCost(d,k);if(c!==null&&(!o||c*[1,1.5,1.2][k]<o.v))o={v:c*[1,1.5,1.2][k],d,k}}if(!o||!upgrade(o.d,o.k))return;continue}
const v={};for(const e of TYPES)v[e]=0;for(let w=S.wave+1;w<=Math.min(12,S.wave+3);w++){const q=val(w);for(const e of TYPES)v[e]+=q[e]}
const inv={};for(const e of TYPES)inv[e]=1;for(const d of S.dragons)inv[d.type]+=d.spent;const tot=Object.values(inv).reduce((a,b)=>a+b);for(const e of TYPES)v[e]*=1.15-inv[e]/tot;const pw=(t,up,c)=>{const s=stats(t,up);return v[t]*(t==='poison'?s.dmg*1.6:(s.dmg*(t==='night'?1.3:1)+s.burn*1.4)/s.rate*(t==='ice'?1.5:1))*Math.pow(s.targets,t==='night'?.4:.6)*Math.pow(s.range/6,1.6)*(c/20)};
let o=null;if(free)for(const t of TYPES){const c=dragonCost(t),x=pw(t,[0,0,0],free.cover)/c;if(!o||x>o.x)o={x,c,f:()=>buy(free,t)}}
for(const d of S.dragons)for(let k=0;k<3;k++){const c=upCost(d,k);if(c===null)continue;const u=d.up.slice();u[k]++;const x=(pw(d.type,u,d.perch.cover)-pw(d.type,d.up,d.perch.cover))/c;if(!o||x>o.x)o={x,c,f:()=>upgrade(d,k)}}
if(!o)return;if(S.gold<o.c){if(S.dragons.length)return;const t=['fire','poison','ice','thunder'].filter(t=>dragonCost(t)<=S.gold).sort((a,b)=>v[b]-v[a])[0];if(!t)return;buy(free,t);continue}o.f()}};
while(!S.over&&S.wave<12){spend();dr.push(S.dragons.length);startWave();let n=0;while(S.running&&n++<9000){step(.05);if(n%30==0&&S.foes.length>4)S.dragons.forEach(d=>powerReady(d)&&usePower(d));if(n%40==0)spend()}if(n>=9000)return'TRAVOU';log.push(S.lost)}
document.getElementById('end').close();return `onda ${S.wave} perdidos ${S.lost} [${log}] dragoes [${S.dragons.map(d=>d.type[0]+d.stage)}]`},[id,+diff,bot,+hp||0,+gold]);console.log(id,hp||'',gold||'',DIFF[diff],bot,r)}
await b.close()})();const DIFF=['Aprendiz','Guerreiro','Lenda'];
