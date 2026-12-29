function update(dt){
t+=dt;
if(saveT>0)saveT-=dt;
pickBgm();
setBgm(wantName,wantShift);
if(settingsOpen&&!Duel.on)return;
if(bannerT>0)bannerT-=dt;
if(btnFlash>0)btnFlash-=dt;
if(state!=='title'&&state!=='slots'&&state!=='end'&&state!=='dead'&&!Duel.on)playTime+=dt;
const k=Math.min(1,dt*12);
box.x+=(boxT.x-box.x)*k;
box.y+=(boxT.y-box.y)*k;
box.w+=(boxT.w-box.w)*k;
box.h+=(boxT.h-box.h)*k;
if(hurtT>0)hurtT-=dt;
if(shake>0)shake-=dt;
if(hpShow>0)hpShow-=dt;
if(dmgT>0)dmgT-=dt;
if(Duel.on){
if(!Duel.live)return;
stepDuel(dt);
if(!Duel.live)return;
}
if(state==='story'){
if(story.i<story.lines.length&&story.ch<story.lines[story.i].length)story.ch+=dt*30;
}else if((state==='talk'||state==='wtalk')&&talk&&talk.i<talk.text.length){
talk.i+=dt*45;
const ci=Math.floor(talk.i);
if(ci!==blipCi){
blipCi=ci;
if(ci%3===0)sfx('blip');
}
}else if(state==='world')updateWorld(dt);
else if(state==='enc'){
encT-=dt;
if(encT<=0)beginBattle();
}else if(state==='attack'){
atk.x+=520*dt;
if(atk.x>580){
dmgN=0;
dmgT=0.9;
say('* 할 말이 생각나지 않았다...',enemyTurn);
}
}else if(state==='dodge')updateDodge(dt);
}
