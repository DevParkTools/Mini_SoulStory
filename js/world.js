function openShop(){
state='shop';
shopSel=0;
shopMsg='';
stick.a=false;
}
function closeShop(){
state='world';
near=null;
saveGame();
}
function buy(i){
const s=SHOP[i];
const price=s.price*shopMul();
if(gold<price){
sfx('nope');
shopMsg='외상은 안 돼요.';
return;
}
gold-=price;
items[s.idx].n++;
sfx('item');
shopMsg='구매했다!';
}
function findNear(){
let best=null,bd=1e9;
for(let i=0;i<OBJS.length;i++){
const o=OBJS[i];
const d=Math.hypot(o.x-player.x,o.y-player.y);
if(d<46&&d<bd){best=o;bd=d;}
}
return best;
}
function useObj(o){
if(o.type==='sign')wsay(o.text,null,'sign');
else if(o.type==='npc'){
if(killCount()>0)wsay(FEAR[o.kind],null,o.kind);
else wsay(o.talked?o.again:o.text,null,o.kind);
o.talked=true;
}else if(o.type==='shop'){
const k=killCount();
if(k>=3)wsay(FEAR.merchant,null,o.kind);
else if(k===1)wsay(['* 트럭 상인: "단골을 이사 보냈다면서요.\n  값은 두 배입니다."'],openShop,o.kind);
else wsay(o.talked?o.again:o.text,openShop,o.kind);
o.talked=true;
}else if(o.type==='item'){
if(got[o.id])wsay(['* 빈 택배 상자다. 분리수거를 안 했다.']);
else{
got[o.id]=true;
items[0].n+=o.give;
sfx('item');
wsay(['* 내 앞으로 온 택배를 열었다!\n* 믹스커피를 얻었다. (보유 '+items[0].n+'개)']);
}
}else if(o.type==='save'){
hp=maxHp;
saveGame();
sfx('save');
wsay(['* 엘리베이터에서 멍하니 거울을 봤다.\n* 멘탈이 모두 회복되었다.\n* (저장되었습니다)']);
}else if(o.type==='zap'){
if(got[o.id])wsay(['* 고장 난 초인종이다. 내가 그랬다.']);
else{
got[o.id]=true;
hp=Math.max(1,hp-2);
sfx('zap');
wsay(['* 초인종을 눌렀다. "누구세요!!"\n* 깜짝 놀라 멘탈이 2 줄었다.']);
}
}
}
function interact(){
if(enemyAlive()){
const e=ENEMY_POS[stage];
if(Math.hypot(e[0]-player.x,e[1]-(player.y-10))<90){startEncounter();return;}
}
const o=findNear();
if(o)useObj(o);
}
function overlap(x,y,rx,ry,rw,rh){
return x-PW<rx+rw&&x+PW>rx&&y-PH<ry+rh&&y+PH>ry;
}
function blocked(x,y){
if(!roadAt(x-PW,y-PH)||!roadAt(x+PW,y-PH)||!roadAt(x-PW,y+PH)||!roadAt(x+PW,y+PH))return true;
if(enemyAlive()&&y-PH<ENEMY_POS[stage][1]-14)return true;
for(let i=0;i<OBJS.length;i++){
const o=OBJS[i];
if(o.type==='save')continue;
if(overlap(x,y,o.x-12,o.y-8,24,14))return true;
}
return false;
}
function updateWorld(dt){
if(wcool>0)wcool-=dt;
let mx=0,my=0;
if(keys['arrowleft']||keys['a'])mx-=1;
if(keys['arrowright']||keys['d'])mx+=1;
if(keys['arrowup']||keys['w'])my-=1;
if(keys['arrowdown']||keys['s'])my+=1;
if(stick.a){
const dx=stick.x-JOY.x,dy=stick.y-JOY.y;
const len=Math.hypot(dx,dy);
if(len>12){mx=dx/len;my=dy/len;}
}
const m=Math.hypot(mx,my);
if(m>0){
if(m>1){mx/=m;my/=m;}
const sp=(keys['shift']?60:115)*dt;
const nx=player.x+mx*sp;
if(!blocked(nx,player.y))player.x=nx;
const ny=player.y+my*sp;
if(!blocked(player.x,ny))player.y=ny;
player.moving=true;
player.anim+=dt*12;
if(Math.abs(mx)>Math.abs(my))player.dir=mx<0?2:3;
else player.dir=my<0?1:0;
}else player.moving=false;
const z=zoneOf(player.y);
if(z!==curZone){
curZone=z;
bannerT=3;
}
near=findNear();
if(enemyAlive()&&wcool<=0&&player.y<ENEMY_POS[stage][1]+50)startEncounter();
}
