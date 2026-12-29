function spawn(x,y,vx,vy,r){
for(let i=0;i<POOL;i++){
const b=bullets[i];
if(!b.a){b.a=true;b.x=x;b.y=y;b.vx=vx;b.vy=vy;b.r=r;return;}
}
}
function clearBullets(){
for(let i=0;i<POOL;i++)bullets[i].a=false;
}
function spawnWall(sm){
const gap=(Math.random()*7)|0;
const dir=Math.random()<0.5?1:-1;
const sx=dir>0?box.x-10:box.x+box.w+10;
for(let i=0;i<7;i++){
if(i!==gap)spawn(sx,box.y+10+i*20,120*sm*dir,0,6);
}
}
function enemyAlive(){
return stage<NS&&results[stage]===0;
}
function beginBattle(){
cur=enemies[stage];
enemyHp=cur.hp;
enemyMax=cur.hp;
mercy=0;
phase2=false;
turn=0;
hurtT=0;
shake=0;
hpShow=0;
sel=0;
clearBullets();
box.x=WIDE.x;box.y=WIDE.y;box.w=WIDE.w;box.h=WIDE.h;
const ks=killCount();
if(stage===NS-1&&ks>=3)say('* 발망치는 이웃들이 다 이사 간 걸 알고 있다.\n* "저도 내보내시게요?"',toMenu);
else say(cur.intro,toMenu);
}
function startEncounter(){
state='enc';
encT=1;
stick.a=false;
sfx('encounter');
}
function killCount(){
let n=0;
for(let i=0;i<NS;i++){
if(results[i]===2)n++;
}
return n;
}
function shopMul(){
return killCount()>=1?2:1;
}
function gainGold(n){
gold+=n;
}
function calcEnding(){
if(killCount()===NS&&meta.e.kill+meta.e.void>0)return 'void';
if(results[NS-1]===2)return 'kill';
if(killCount()===0)return 'peace';
return 'neutral';
}
function finishBattle(kind){
results[stage]=kind==='spare'?1:2;
sfx(kind==='spare'?'win':'kill');
let arr;
if(stage===NS-1)arr=[];
else arr=kind==='spare'?cur.spare:cur.kill;
if(kind==='spare')items[0].n++;
stage++;
if(stage>=NS){
ending=calcEnding();
meta.e[ending]++;
saveMeta();
saveGame();
if(ending==='peace')sfx('bell');
storyText(arr.concat(endingInfo[ending].lines),()=>{state='end';});
}else{
storyText(arr,resumeWorld);
}
}
function curPat(){
if(Duel.on)return vPat;
const pl=phase2&&cur.pat2?cur.pat2:cur.pat;
return pl[turn%pl.length];
}
function enemyTurn(){
const blue=curPat()===6;
say(cur.lines[turn%cur.lines.length]+(blue?'\n* 바닥이 울린다! (↑ 점프)':''),beginDodge);
}
function beginDodge(){
state='dodge';
blueNow=curPat()===6;
soulVy=0;
boxT=blueNow?MID:NARROW;
const sp2=phase2&&cur.speech2?cur.speech2:cur.speech;
bub.text=wrapTxt(sp2[turn%sp2.length],150,18);
bub.lines=bub.text.split('\n').length;
dodgeT=-1.4;
spawnT=0.4;
ringA=0;
clearBullets();
soul.x=boxT.x+boxT.w/2;
soul.y=blueNow?boxT.y+boxT.h-soul.r-3:boxT.y+boxT.h/2;
if(blueNow)sfx('sparkle');
}
function startAttack(){
state='attack';
atk.x=60;
}
function resolveAttack(){
const d=Math.abs(atk.x-320);
const dmg=Math.max(1,Math.round((14+lv*6)*(1-d/260))-cur.def);
enemyHp-=dmg;
dmgN=dmg;
dmgT=0.9;
shake=0.4;
hpShow=2.5;
sfx('slash');
sfx('enemyhit');
if(enemyHp<=0){
const up=gainExp(EXPGAIN[stage]);
gainGold(GOLD[stage]);
say('* '+cur.name+'은(는) 짐을 싸서 이사를 갔다...',()=>{
say('* 조용해졌다. 뭔가 찝찝하다.\n* '+EXPGAIN[stage]+' 뒤끝과 '+GOLD[stage]+' G를 얻었다.'+(up?'\n* LV가 올랐다!':''),()=>finishBattle('kill'));
if(up)sfx('sparkle');
});
}else if(cur.pat2&&!phase2&&enemyHp*2<=enemyMax){
phase2=true;
sfx('enemyhit');
say('* '+cur.name+'의 인내심이 '+dmg+' 줄었다!',()=>say('* 발망치가 손님을 초대했다!\n* 발소리가 두 배가 되었다!',enemyTurn));
}else say('* '+cur.name+'의 인내심이 '+dmg+' 줄었다!',enemyTurn);
}
function doAct(i){
const a=cur.acts[i];
if(a.check){
sfx('act');
say('* '+cur.name+' - ATK '+cur.dmg+' DEF '+cur.def+'\n'+cur.check,enemyTurn);
return;
}
const was=mercy;
mercy=Math.max(0,Math.min(100,mercy+a.add));
if(was<100&&mercy>=100)sfx('sparkle');
else sfx(a.add>0?'act':'nope');
say(a.text,enemyTurn);
}
function doItem(){
const it=items[subSel];
if(it.n<=0){
sfx('nope');
return;
}
it.n--;
hp=Math.min(maxHp,hp+it.heal);
sfx('heal');
say('* '+it.name+'을(를) 썼다. 멘탈이 '+it.heal+' 회복되었다!',enemyTurn);
}
function doSpare(){
if(mercy>=100){
const g=Math.round(GOLD[stage]/2);
gainGold(g);
say('* '+cur.name+'와(과) 합의했다.\n* 평화로운 밤이 한 걸음 가까워졌다!\n* 뒤끝 0과 '+g+' G를 얻었다.',()=>finishBattle('spare'));
}else{
sfx('nope');
say('* '+cur.name+'은(는) 합의서를 읽지도 않는다.',enemyTurn);
}
}
function pushBack(){
const ey=ENEMY_POS[stage][1];
const offs=[90,70,50,30];
for(let i=0;i<offs.length;i++){
if(!blocked(player.x,ey+offs[i])){
player.y=ey+offs[i];
return;
}
}
player.x=SAFE[stage][0];
player.y=SAFE[stage][1];
}
function doFlee(){
if(stage===NS-1){
sfx('nope');
say('* 엘리베이터가 점검 중이다.\n* 도망칠 수 없다!',enemyTurn);
return;
}
sfx('cancel');
say('* 못 들은 척 내려갔다...',()=>{
pushBack();
clearBullets();
state='world';
stick.a=false;
near=null;
wcool=3;
boxT=WIDE;
});
}
function ovChoose(){
if(ovMode==='main'){
if(ovSel===0){ovOpen=false;loadGame(slotSel);}
else if(ovSel===1){ovMode='del';ovOpts=['정말 삭제','취소'];ovSel=1;}
else ovOpen=false;
}else{
if(ovSel===0){removeSlot(slotSel);refreshSlots();}
ovOpen=false;
}
}
function updateDodge(dt){
let mx=0,my=0;
if(keys['arrowleft']||keys['a'])mx-=1;
if(keys['arrowright']||keys['d'])mx+=1;
if(keys['arrowup']||keys['w'])my-=1;
if(keys['arrowdown']||keys['s'])my+=1;
if(stick.a){
const sx=stick.x-JOY.x,sy=stick.y-JOY.y;
const sl=Math.hypot(sx,sy);
if(sl>12){mx=sx/sl;my=sy/sl;}
}
const sp=(keys['shift']||keys['x'])?80:160;
soul.x+=mx*sp*dt;
if(blueNow){
const fl=box.y+box.h-soul.r-3;
if(my<-0.3&&soul.y>=fl-0.5){
soulVy=-250;
sfx('move');
}else if(my>=-0.3&&soulVy<-90)soulVy=-90;
soulVy+=900*dt;
soul.y+=soulVy*dt;
if(soul.y>=fl){
soul.y=fl;
soulVy=0;
}else if(soul.y<=box.y+soul.r+3)soulVy=Math.max(soulVy,0);
}else soul.y+=my*sp*dt;
const m=soul.r+3;
if(soul.x<box.x+m)soul.x=box.x+m;
if(soul.x>box.x+box.w-m)soul.x=box.x+box.w-m;
if(soul.y<box.y+m)soul.y=box.y+m;
if(soul.y>box.y+box.h-m)soul.y=box.y+box.h-m;
dodgeT+=dt;
spawnT-=dt;
const sm=Duel.on?vSm:Math.min(1.8,cur.sm+turn*0.08+(phase2?0.15:0));
const id=curPat();
if(dodgeT>=0&&dodgeT<cur.dur-1&&spawnT<=0){
if(id===0){
spawnT=0.16;
spawn(box.x+8+Math.random()*(box.w-16),box.y-12,0,150*sm,5);
}else if(id===1){
spawnT=1.0;
spawnWall(sm);
}else if(id===2){
spawnT=0.8;
ringA+=0.4;
for(let i=0;i<10;i++){
const ang=ringA+i*Math.PI/5;
spawn(320,110,Math.cos(ang)*110*sm,Math.sin(ang)*110*sm,5);
}
}else if(id===3){
spawnT=0.55;
const base=Math.atan2(soul.y-110,soul.x-320);
for(let i=-1;i<=1;i++){
const ang=base+i*0.28;
spawn(320,110,Math.cos(ang)*150*sm,Math.sin(ang)*150*sm,5);
}
}else if(id===4){
spawnT=0.11;
const ang=Math.PI/2+Math.sin(dodgeT*2.5)*0.9;
spawn(320,110,Math.cos(ang)*130*sm,Math.sin(ang)*130*sm,4);
}else if(id===7){
spawnT=0.2;
spawn(box.x+8+Math.random()*(box.w-16),box.y-12,(Math.random()-0.5)*130*sm,140*sm,5);
}else if(id===8){
spawnT=0.07;
ringA+=0.55;
spawn(320,110,Math.cos(ringA)*100*sm,Math.sin(ringA)*100*sm,4);
}else if(id===9){
spawnT=0.75;
spawn(box.x-10,soul.y,170*sm,0,5);
spawn(box.x+box.w+10,soul.y,-170*sm,0,5);
}else if(id===6){
spawnT=0.8;
ringA++;
if(ringA%3===0){
for(let i=0;i<3;i++)spawn(box.x+10+Math.random()*(box.w-20),box.y-12,0,170*sm,5);
}else{
const dir=Math.random()<0.5?1:-1;
const sx=dir>0?box.x-10:box.x+box.w+10;
spawn(sx,box.y+box.h-10,150*sm*dir,0,6);
}
}else{
ringA+=1;
if(ringA%2===0){
spawnT=0.7;
spawnWall(sm);
}else{
spawnT=0.5;
for(let i=0;i<5;i++)spawn(box.x+10+Math.random()*(box.w-20),box.y-12,0,150*sm,5);
}
}
}
for(let i=0;i<POOL;i++){
const b=bullets[i];
if(!b.a)continue;
b.x+=b.vx*dt;
b.y+=b.vy*dt;
if(b.x<-30||b.x>W+30||b.y<-30||b.y>H+30){b.a=false;continue;}
if(hurtT<=0){
const ddx=b.x-soul.x,ddy=b.y-soul.y,rr=b.r+soul.r-2;
if(ddx*ddx+ddy*ddy<rr*rr){
hp-=Duel.on?V_DMG:cur.dmg;
hurtT=1;
sfx('hurt');
}
}
}
if(hp<=0){
hp=0;
if(Duel.on){vDefended();return;}
clearBullets();
stick.a=false;
state='dead';
boxT=WIDE;
sfx('lose');
return;
}
if(dodgeT>=cur.dur){
if(Duel.on){vDefended();return;}
clearBullets();
stick.a=false;
turn++;
toMenu();
}
}
