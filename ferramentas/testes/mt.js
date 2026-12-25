const start=require('./t.js'),D=__dirname;const mob=process.argv[2]=='m';(async()=>{const{b,open}=await start();const p=await open(mob?390:1000,mob?844:700,0);
await p.evaluate(()=>{renderer._r=renderer.render;renderer.render=()=>{}});
await p.mouse.click(5,mob?300:300);await p.waitForFunction(()=>Snd.song==='menu',null,{timeout:15000});console.log('menu ok');
await p.click('#pick [data-sound]');await p.waitForTimeout(200);await p.screenshot({path:D+`/mix_${mob?'m':'d'}.png`});
await p.locator('#v-musica').fill('150');await p.click('[data-t="invasores"]');console.log('painel',await p.evaluate(()=>JSON.stringify([Snd.mix.musica,Snd.off,JSON.parse(localStorage.getItem(KEY)).mix.musica])));await p.click('#sound [data-close]');
if(mob)return b.close();
await p.click('#play');await p.waitForFunction(()=>Snd.song==='calm',null,{timeout:15000});console.log('calma ok');
await p.evaluate(()=>{S.gold=9e4;const d=buy(world.perches[0],'fire');buy(world.perches[1],'ice');UI.select(world.perches[0])});
console.log('antes da onda:',await p.innerText('[data-move]'),await p.isEnabled('[data-move]'));await p.click('[data-move]');console.log('escolhendo',await p.evaluate(()=>!!S.moving));
await p.click('#go');await p.waitForTimeout(300);console.log('na onda:',await p.innerText('[data-move]'),'habilitado',await p.isEnabled('[data-move]'),'escolha cancelada',await p.evaluate(()=>!S.moving),'forcado',await p.evaluate(()=>moveDragon(S.dragons[0],world.perches[5])));
await p.keyboard.press('m');console.log('tecla M na onda',await p.evaluate(()=>!!S.moving));
await p.waitForFunction(()=>Snd.song==='battle',null,{timeout:15000});console.log('batalha ok');
await p.evaluate(()=>{window.c={};const o=Snd.play;const L=Snd.stat.live;for(let i=0;i<60;i++)Snd.play('clang');});console.log('invasores desligado, vozes clang:',await p.evaluate(()=>Snd.stat.live.clang||0));
await p.evaluate(()=>{S.foes.slice().forEach(removeFoe);S.queue=[]});await p.waitForTimeout(400);console.log('fim da onda:',await p.innerText('[data-move]'),await p.isEnabled('[data-move]'));
await p.evaluate(()=>{moveDragon(S.dragons[0],world.perches[5])});await p.waitForTimeout(200);console.log('voando',await p.evaluate(()=>!!S.dragons[0].fly));await p.evaluate(()=>{for(let i=0;i<120;i++)step(.03)});console.log('pousou, pode mover de novo',await p.isEnabled('[data-move]').catch(()=>'-'),await p.evaluate(()=>moveDragon(S.dragons[0],world.perches[0])));
await p.evaluate(()=>{for(let i=0;i<120;i++)step(.03);S.wave=11;startWave()});await p.waitForFunction(()=>Snd.song==='boss',null,{timeout:15000});console.log('chefe ok');
await p.evaluate(()=>{S.foes.slice().forEach(removeFoe);S.queue=[]});await p.waitForFunction(()=>Snd.song==='win',null,{timeout:15000});console.log('vitoria ok, falhas',await p.evaluate(()=>Snd.stat.bad));
await b.close()})().catch(e=>{console.log(e.message.slice(0,300));process.exit(1)})
