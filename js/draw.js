function heart(x,y,blue){
blit(blue?S.heartBlue:S.heart,x-7,y-6);
}
function shadow(x,y,w){
ctx.fillStyle='rgba(0,0,0,0.28)';
ctx.beginPath();
ctx.ellipse(x,y,w,3.5,0,0,6.29);
ctx.fill();
}
function textLines(str,x,y,lh){
const arr=str.split('\n');
for(let i=0;i<arr.length;i++)ctx.fillText(arr[i],x,y+i*lh);
}
function drawStars(){
ctx.fillStyle='#fff';
for(let i=0;i<stars.length;i++){
const s=stars[i];
ctx.globalAlpha=(Math.floor(t*2+s.ph)%2)?1:0.4;
const z=s.r>1.2?4:2;
ctx.fillRect(Math.floor(s.x/2)*2,Math.floor(s.y/2)*2,z,z);
}
ctx.globalAlpha=1;
}
function drawEnemy(kind,x,y,s,m,shk){
const ox=shk?Math.round((Math.random()-0.5)*6)*s:0;
const bob=Math.floor(t*3)%2===0?0:-s;
const mi=m>=100?2:(m>=50?1:0);
let spr;
if(kind==='cloud')spr=S.cloud[s][mi];
else if(kind==='spark')spr=S.spark[s][mi][Math.floor(t*4)%2];
else if(kind==='wind')spr=S.wind[s][mi][Math.floor(t*6)%2];
else if(kind==='fog')spr=S.fog[s][mi];
else spr=S.bell[s][m>=100?1:0];
let ex=Math.round(x-spr.width/2)+ox;
const ey=Math.round(y-spr.height/2)+bob;
if(kind==='bell')ex+=Math.round(Math.sin(t*1.5)*1.4)*s;
blit(spr,ex,ey);
}
function drawEnemyBar(){
if(state==='attack'||hpShow>0){
ctx.fillStyle='#a00';
ctx.fillRect(260,205,120,10);
ctx.fillStyle='#0c0';
ctx.fillRect(260,205,Math.round(120*Math.max(0,enemyHp)/enemyMax),10);
}
}
function drawBox(){
ctx.fillStyle='#000';
ctx.fillRect(Math.round(box.x),Math.round(box.y),Math.round(box.w),Math.round(box.h));
ctx.strokeStyle='#fff';
ctx.lineWidth=4;
ctx.strokeRect(Math.round(box.x),Math.round(box.y),Math.round(box.w),Math.round(box.h));
}
function drawContent(){
ctx.fillStyle='#fff';
setF(22);
ctx.textAlign='left';
if(state==='talk'&&talk){
textLines(talk.text.substring(0,Math.floor(talk.i)),box.x+20,box.y+36,30);
}else if(state==='menu'){
textLines(mercy>=100?cur.flavOk:(mercy>=50&&cur.flavMid?cur.flavMid:cur.flav),box.x+20,box.y+36,30);
}else if(state==='sub'){
if(sub==='act'){
for(let i=0;i<cur.acts.length;i++)ctx.fillText('* '+cur.acts[i].name,subX(i)+20,subY(i)+6);
}else if(sub==='mercy'){
ctx.fillStyle=mercy>=100?'#ff0':'#fff';
ctx.fillText('* 합의서 내밀기',subX(0)+20,subY(0)+6);
ctx.fillStyle='#fff';
ctx.fillText('* 못 들은 척하기',subX(1)+20,subY(1)+6);
}else{
for(let i=0;i<2;i++){
ctx.fillStyle=items[i].n>0?'#fff':'#666';
ctx.fillText('* '+items[i].name+' x'+items[i].n,subX(i)+20,subY(i)+6);
}
}
heart(subX(subSel),subY(subSel));
}else if(state==='attack'){
ctx.fillStyle='#331';
ctx.fillRect(60,285,520,50);
ctx.fillStyle='#fc0';
ctx.fillRect(316,285,8,50);
ctx.fillStyle='#fff';
ctx.fillRect(Math.round(atk.x)-4,280,8,60);
setF(18);
ctx.fillText('가운데에서 누르세요! (Z / 탭)',200,372);
}
}
function drawBubble(){
if(state!=='dodge'||dodgeT>0.6)return;
const bw=170,bh=bub.lines*22+16;
const bx=410,by=70;
ctx.fillStyle='#fff';
ctx.fillRect(bx,by,bw,bh);
ctx.fillRect(bx-10,by+bh/2-6,10,12);
ctx.fillStyle='#000';
setF(18);
ctx.textAlign='left';
textLines(bub.text,bx+10,by+24,22);
}
function drawDmgPop(){
if(dmgT<=0)return;
const y=84-(0.9-dmgT)*14;
ctx.textAlign='center';
setF(33);
ctx.lineWidth=4;
ctx.strokeStyle='#000';
const s=dmgN>0?String(dmgN):'MISS';
ctx.strokeText(s,320,y);
ctx.fillStyle=dmgN>0?'#f33':'#bbb';
ctx.fillText(s,320,y);
ctx.textAlign='left';
}
function drawBullets(){
for(let i=0;i<POOL;i++){
const b=bullets[i];
if(!b.a)continue;
const sp=S.bul[b.r];
blit(sp,b.x-sp.width/2,b.y-sp.height/2);
}
}
function arrow(x,y,d){
ctx.fillStyle='rgba(255,255,255,0.6)';
for(let i=0;i<3;i++){
const w=4+i*4;
if(d===0)ctx.fillRect(x-w/2,y-5+i*3,w,3);
else if(d===1)ctx.fillRect(x-w/2,y+2-i*3,w,3);
else if(d===2)ctx.fillRect(x-5+i*3,y-w/2,3,w);
else ctx.fillRect(x+2-i*3,y-w/2,3,w);
}
}
function drawJoystick(){
if(!isTouch)return;
blit(S.joyBase,Math.round(JOY.x-S.joyBase.width/2),Math.round(JOY.y-S.joyBase.height/2));
arrow(JOY.x,JOY.y-36,0);
arrow(JOY.x,JOY.y+36,1);
arrow(JOY.x-36,JOY.y,2);
arrow(JOY.x+36,JOY.y,3);
let dx=0,dy=0;
if(stick.a){
dx=stick.x-JOY.x;
dy=stick.y-JOY.y;
const len=Math.hypot(dx,dy);
if(len>JOY.r){dx=dx/len*JOY.r;dy=dy/len*JOY.r;}
}
ctx.globalAlpha=0.75;
blit(S.joyKnob,Math.round(JOY.x+dx-S.joyKnob.width/2),Math.round(JOY.y+dy-S.joyKnob.height/2));
ctx.globalAlpha=1;
}
function drawActionButton(){
if(!isTouch)return;
ctx.globalAlpha=btnFlash>0?0.95:0.7;
blit(S.btnA,Math.round(BTN_A.x-S.btnA.width/2),Math.round(BTN_A.y-S.btnA.height/2));
ctx.globalAlpha=1;
ctx.fillStyle='#fff';
setF(18);
ctx.textAlign='center';
ctx.fillText('조사',BTN_A.x,BTN_A.y+6);
ctx.textAlign='left';
}
function drawHud(){
const hide=isTouch&&state==='dodge';
ctx.textAlign='left';
if(!hide){
setF(18);
ctx.fillStyle='#fff';
ctx.fillText(pname+'  LV '+lv,40,410);
}
setF(14);
ctx.fillStyle='#fff';
ctx.fillText('멘탈',192,410);
ctx.fillStyle='#a00';
ctx.fillRect(226,397,maxHp*5,14);
ctx.fillStyle='#ff0';
ctx.fillRect(226,397,hp*5,14);
ctx.fillStyle='#fff';
ctx.fillText(hp+' / '+maxHp,226+maxHp*5+10,410);
if(hide)return;
for(let i=0;i<4;i++){
const bx=btnX(i);
const active=state==='menu'&&sel===i;
ctx.strokeStyle=active?'#ff0':'#f80';
ctx.lineWidth=3;
ctx.strokeRect(bx,420,130,44);
ctx.fillStyle=(i===3&&mercy>=100)?'#ff0':(active?'#ff0':'#f80');
setF(22);
ctx.textAlign='center';
ctx.fillText(buttons[i],bx+75,449);
ctx.textAlign='left';
if(active)heart(bx+18,442);
}
}
function drawObj(o){
const x=o.x,y=o.y;
if(o.type==='sign'){
shadow(x,y+8,12);
blit(S.sign,Math.round(x-S.sign.width/2),Math.round(y+8-S.sign.height));
}else if(o.type==='npc'){
const bob=Math.floor(t*2+x)%2===0?0:-2;
shadow(x,y+6,12);
const nsp=S[o.kind];
blit(nsp,Math.round(x-nsp.width/2),Math.round(y+(o.kind==='fairy'?2:6)-nsp.height+bob));
}else if(o.type==='shop'){
const bob=Math.floor(t*2+x)%2===0?0:-2;
shadow(x,y+6,12);
blit(S.merchant,Math.round(x-S.merchant.width/2),Math.round(y+6-S.merchant.height+bob));
}else if(o.type==='item'){
shadow(x,y+6,14);
const c=got[o.id]?S.chestOpen:S.chest;
blit(c,Math.round(x-c.width/2),Math.round(y+6-c.height));
}else if(o.type==='save'){
ctx.globalAlpha=0.3+0.2*Math.sin(t*3);
ctx.drawImage(S.glow,Math.round(x-S.glow.width/2),Math.round(y-10-S.glow.height/2));
ctx.globalAlpha=1;
const c=S.saveStar[Math.floor(t*3)%2];
blit(c,Math.round(x-c.width/2),Math.round(y-10-c.height/2));
}else if(o.type==='zap'){
shadow(x,y+6,10);
ctx.fillStyle='#2e6f3a';
ctx.fillRect(x-2,y-14,4,20);
ctx.fillRect(x-8,y-4,6,4);
ctx.fillRect(x+2,y-8,6,4);
const c=got[o.id]?S.zapDead:S.zap;
blit(c,Math.round(x-c.width/2),Math.round(y-20-c.height/2));
}
}
function drawPlayer(){
let f=0;
if(player.moving){
const q=Math.floor(player.anim/2)%4;
f=q===1?1:(q===3?2:0);
}
const bob=f!==0?-3:0;
shadow(player.x,player.y+3,10);
blit(S.player[player.dir][f],Math.round(player.x-18),Math.round(player.y-36+bob));
}
function drawWorld(){
const cy=Math.round(Math.max(0,Math.min(WORLD_H-H,player.y-300)));
ctx.drawImage(worldBg,0,cy*BGK,W*BGK,H*BGK,0,0,W,H);
ctx.save();
ctx.translate(0,-cy);
const top=cy-80,bot=cy+H+80;
for(let s=0;s<NS;s++){
if(results[s]!==0)continue;
const e=ENEMY_POS[s];
if(e[1]<top||e[1]>bot)continue;
blit(S.gate,e[0]-114,e[1]-14-14-18);
}
for(let i=0;i<OBJS.length;i++){
const o=OBJS[i];
if(o.y<=player.y&&o.y>top&&o.y<bot)drawObj(o);
}
for(let s=0;s<NS;s++){
const e=ENEMY_POS[s];
if(results[s]===0&&e[1]<=player.y&&e[1]>top&&e[1]<bot)drawEnemy(enemies[s].kind,e[0],e[1],2,0,false);
}
drawPlayer();
for(let s=0;s<NS;s++){
const e=ENEMY_POS[s];
if(results[s]===0&&e[1]>player.y&&e[1]>top&&e[1]<bot)drawEnemy(enemies[s].kind,e[0],e[1],2,0,false);
}
for(let i=0;i<OBJS.length;i++){
const o=OBJS[i];
if(o.y>player.y&&o.y>top&&o.y<bot)drawObj(o);
}
if(near&&state==='world'){
const ay=near.y-44+(Math.floor(t*4)%2)*3;
ctx.fillStyle='#fff';
ctx.fillRect(near.x-6,ay,12,2);
ctx.fillRect(near.x-4,ay+2,8,2);
ctx.fillRect(near.x-2,ay+4,4,2);
}
ctx.restore();
const kc=killCount();
if(kc>0){
ctx.fillStyle='rgba(60,0,10,'+(0.08*kc)+')';
ctx.fillRect(0,0,W,H);
}
ctx.fillStyle='rgba(0,0,0,0.5)';
ctx.fillRect(0,0,W,52);
ctx.fillStyle='#fff';
setF(18);
ctx.textAlign='left';
ctx.fillText('제 '+(curZone+1)+'장 · '+zones[curZone].name,12,22);
setF(14);
ctx.fillText('멘탈',5,43);
ctx.fillStyle='#a00';
ctx.fillRect(36,32,maxHp*4,12);
ctx.fillStyle='#ff0';
ctx.fillRect(36,32,hp*4,12);
ctx.fillStyle='#fff';
ctx.fillText('커피 x'+items[0].n+' · 귀마개 x'+items[1].n+' · '+gold+'G',36+maxHp*4+14,43);
setF(18);
ctx.fillText(pname+'  LV '+lv,300,22);
if(bannerT>0){
ctx.globalAlpha=Math.min(1,bannerT);
ctx.textAlign='center';
ctx.fillStyle='#f6efc0';
setF(33);
ctx.fillText(zones[curZone].name,320,130);
ctx.textAlign='left';
ctx.globalAlpha=1;
}
if(stage===0&&playTime<14&&state==='world'&&!isTouch){
ctx.globalAlpha=0.85;
ctx.fillStyle='#fff';
setF(14);
ctx.textAlign='center';
ctx.fillText('방향키 / WASD 이동 · Z 조사 · Esc 설정 · F 전체화면',320,H-10);
ctx.textAlign='left';
ctx.globalAlpha=1;
}
if(state==='world'){
drawJoystick();
drawActionButton();
}
if(state==='wtalk'&&talk){
ctx.fillStyle='#000';
ctx.fillRect(40,330,560,130);
ctx.strokeStyle='#fff';
ctx.lineWidth=4;
ctx.strokeRect(40,330,560,130);
const fc=wq.face?S[wq.face]:null;
let tx=60;
if(fc){
ctx.strokeStyle='#fff';
ctx.lineWidth=3;
ctx.strokeRect(54,342,100,106);
const sc=Math.min(88/fc.width,94/fc.height);
const dw=fc.width*sc,dh=fc.height*sc;
ctx.drawImage(fc,Math.round(104-dw/2),Math.round(395-dh/2),dw,dh);
tx=176;
}
ctx.fillStyle='#fff';
setF(22);
textLines(talk.text.substring(0,Math.floor(talk.i)),tx,366,30);
}
if(state==='shop')drawShop();
if(state==='enc'){
ctx.fillStyle=Math.floor(encT*12)%2?'rgba(0,0,0,0.65)':'rgba(255,255,255,0.25)';
ctx.fillRect(0,0,W,H);
heart(player.x,player.y-cy-48-Math.abs(Math.sin(encT*10))*8);
}
}
function drawShop(){
ctx.fillStyle='#000';
ctx.fillRect(SHOPP.x,SHOPP.y,SHOPP.w,SHOPP.h);
ctx.strokeStyle='#fff';
ctx.lineWidth=4;
ctx.strokeRect(SHOPP.x,SHOPP.y,SHOPP.w,SHOPP.h);
ctx.textAlign='left';
ctx.fillStyle='#f6efc0';
setF(22);
ctx.fillText('복도 앞 트럭 장터',SHOPP.x+24,SHOPP.y+34);
const mul=shopMul();
for(let i=0;i<=SHOP.length;i++){
const ry=SHOPP.y+60+i*46;
const on=shopSel===i;
ctx.fillStyle=on?'#ff0':'#fff';
setF(22);
if(i<SHOP.length){
ctx.fillText('* '+SHOP[i].name+' (보유 '+items[SHOP[i].idx].n+')',SHOPP.x+60,ry+26);
ctx.textAlign='right';
ctx.fillText(SHOP[i].price*mul+'G',SHOPP.x+SHOPP.w-24,ry+26);
ctx.textAlign='left';
}else ctx.fillText('* 나가기',SHOPP.x+60,ry+26);
if(on)heart(SHOPP.x+36,ry+20);
}
setF(18);
ctx.fillStyle='#8f8';
ctx.fillText('소지금 '+gold+'G',SHOPP.x+24,SHOPP.y+SHOPP.h-16);
ctx.fillStyle='#fff';
ctx.textAlign='right';
ctx.fillText(shopMsg,SHOPP.x+SHOPP.w-24,SHOPP.y+SHOPP.h-16);
ctx.textAlign='left';
}
function drawTitle(){
blit(S.titleBg,0,0);
ctx.textAlign='center';
const names=['중재 시작','업무 안내'];
for(let i=0;i<2;i++){
ctx.fillStyle=tSel===i?'#ff0':'#fff';
setF(22);
ctx.fillText(names[i],320,338+i*46);
if(tSel===i)heart(250,331+i*46);
}
const ec=endCount();
if(ec>0){
ctx.fillStyle='#8aa0d0';
ctx.fillText('회의록 '+ec+' / '+END_KEYS.length,320,440);
}
if(meta.e.kill+meta.e.void>0){
ctx.fillStyle='#c44';
ctx.fillText('"관리비가 올랐습니다. 남은 세대가 적어서요."',320,462);
}
ctx.textAlign='left';
}
function drawName(){
drawStars();
ctx.textAlign='center';
ctx.fillStyle='#fff';
setF(22);
ctx.fillText('신임 동대표 성함을 적어 주세요.',320,120);
setF(44);
ctx.fillStyle='#f6efc0';
ctx.fillText(pname,320,210);
const labels=['이름 입력','이 이름으로 시작','돌아가기'];
for(let i=0;i<3;i++){
ctx.fillStyle=nameSel===i?'#ff0':'#fff';
setF(22);
ctx.fillText(labels[i],320,328+i*46);
if(nameSel===i)heart(210,321+i*46);
}
setF(14);
ctx.fillStyle='#888';
ctx.fillText('이름은 최대 6글자예요',320,452);
ctx.textAlign='left';
}
function drawSlots(){
drawStars();
ctx.textAlign='center';
ctx.fillStyle='#fff';
setF(33);
ctx.fillText('저장 슬롯',320,75);
for(let i=0;i<3;i++){
const y=110+i*86;
const active=slotSel===i&&!ovOpen;
ctx.fillStyle='#000';
ctx.fillRect(70,y,500,72);
ctx.strokeStyle=active?'#ff0':'#fff';
ctx.lineWidth=3;
ctx.strokeRect(70,y,500,72);
ctx.textAlign='left';
setF(22);
ctx.fillStyle=active?'#ff0':'#fff';
const info=slotInfo[i];
ctx.fillText('슬롯 '+(i+1)+(info?'  '+info.l1:'  비어 있음'),100,y+30);
if(info){
setF(18);
ctx.fillStyle='#bbb';
ctx.fillText(info.l2,100,y+56);
}
if(active)heart(84,y+36);
}
const ba=slotSel===3&&!ovOpen;
ctx.strokeStyle=ba?'#ff0':'#fff';
ctx.lineWidth=3;
ctx.strokeRect(220,384,200,40);
ctx.fillStyle=ba?'#ff0':'#fff';
setF(22);
ctx.textAlign='center';
ctx.fillText('돌아가기',320,412);
if(ovOpen){
ctx.fillStyle='#000';
ctx.fillRect(170,170,300,60+ovOpts.length*40);
ctx.strokeStyle='#fff';
ctx.lineWidth=4;
ctx.strokeRect(170,170,300,60+ovOpts.length*40);
ctx.fillStyle='#fff';
setF(22);
ctx.fillText(ovMode==='del'?'정말 삭제할까요?':'슬롯 '+(slotSel+1),320,202);
for(let i=0;i<ovOpts.length;i++){
ctx.fillStyle=ovSel===i?'#ff0':'#fff';
ctx.fillText(ovOpts[i],320,243+i*40);
if(ovSel===i)heart(230,236+i*40);
}
}
ctx.textAlign='left';
}
function drawStory(){
drawStars();
ctx.textAlign='center';
ctx.fillStyle='#fff';
setF(22);
if(story.i<story.lines.length){
const arr=story.lines[story.i].substring(0,Math.floor(story.ch)).split('\n');
const n=story.lines[story.i].split('\n').length;
const y0=232-n*19;
for(let i=0;i<arr.length;i++)ctx.fillText(arr[i],320,y0+i*38);
}
ctx.globalAlpha=0.5+0.5*Math.sin(t*4);
ctx.fillStyle='#aaa';
setF(14);
ctx.fillText('[ Z / 탭 ]',320,440);
ctx.globalAlpha=1;
ctx.textAlign='left';
}
function drawEnd(){
drawStars();
const info=endingInfo[ending]||endingInfo.neutral;
ctx.textAlign='center';
ctx.fillStyle='#f6efc0';
setF(44);
ctx.fillText(info.title,320,195);
ctx.fillStyle='#fff';
setF(22);
ctx.fillText(info.sub,320,240);
let sp=0,kl=0;
for(let j=0;j<NS;j++){
if(results[j]===1)sp++;
else if(results[j]===2)kl++;
}
ctx.fillStyle='#bbb';
setF(18);
ctx.fillText('합의 '+sp+' · 이사 '+kl+' · '+gold+'G · 플레이 '+fmt(playTime),320,292);
ctx.globalAlpha=0.5+0.5*Math.sin(t*4);
ctx.fillText('Z / 탭 : 타이틀로',320,400);
ctx.globalAlpha=1;
ctx.textAlign='left';
}
function drawDead(){
drawBox();
ctx.textAlign='center';
ctx.fillStyle='#f33';
setF(33);
ctx.fillText('동대표 사퇴',320,box.y+50);
ctx.fillStyle='#fff';
setF(18);
ctx.fillText('* 멘탈이 나갔습니다. 귀에서 쿵 소리가 납니다.',320,box.y+90);
ctx.fillText('* '+pname+' 님, 임기가 2년 남았습니다.',320,box.y+116);
ctx.strokeStyle='#f80';
ctx.lineWidth=3;
ctx.strokeRect(120,420,180,44);
ctx.strokeRect(340,420,180,44);
ctx.fillStyle='#f80';
ctx.fillText('다시 도전 (Z)',210,448);
ctx.fillText('타이틀 (X)',430,448);
ctx.textAlign='left';
}
function drawSetBtn(){
const x=SETB.x,y=SETB.y,w=SETB.w,h=SETB.h;
ctx.fillStyle='rgba(0,0,0,0.65)';
ctx.fillRect(x,y,w,h);
ctx.strokeStyle=settingsOpen?'#ff0':'#fff';
ctx.lineWidth=2;
ctx.strokeRect(x+1,y+1,w-2,h-2);
ctx.fillStyle=muted?'#f88':'#fff';
ctx.fillRect(x+10,y+10,8,8);
ctx.fillRect(x+12,y+6,4,3);
ctx.fillRect(x+12,y+19,4,3);
ctx.fillRect(x+6,y+12,3,4);
ctx.fillRect(x+19,y+12,3,4);
ctx.fillRect(x+8,y+8,3,3);
ctx.fillRect(x+17,y+8,3,3);
ctx.fillRect(x+8,y+17,3,3);
ctx.fillRect(x+17,y+17,3,3);
ctx.fillStyle='#000';
ctx.fillRect(x+12,y+12,4,4);
ctx.fillStyle=muted?'#f88':'#fff';
setF(14);
ctx.textAlign='left';
ctx.fillText('설정',x+30,y+19);
}
function drawSettings(){
ctx.fillStyle='rgba(0,0,0,0.6)';
ctx.fillRect(0,0,W,H);
ctx.fillStyle='#000';
ctx.fillRect(SETP.x,SETP.y,SETP.w,SETP.h);
ctx.strokeStyle='#fff';
ctx.lineWidth=4;
ctx.strokeRect(SETP.x,SETP.y,SETP.w,SETP.h);
ctx.textAlign='center';
ctx.fillStyle='#fff';
setF(22);
ctx.fillText('설정',320,SETP.y+34);
const labels=[muted?'소리 : 끔':'소리 : 켬','볼륨 : '+VOL_NAMES[vol],'타이틀로 나가기','닫기'];
for(let i=0;i<4;i++){
const iy=SETP.y+54+i*44;
const active=setSel===i;
const disabled=i===2&&state==='title';
ctx.fillStyle=disabled?'#666':(active?'#ff0':'#fff');
setF(22);
ctx.fillText(labels[i],320,iy+27);
if(active)heart(SETP.x+46,iy+19);
}
ctx.fillStyle='#888';
setF(14);
ctx.fillText('진행은 마지막 저장 시점까지 유지됩니다',320,SETP.y+SETP.h-14);
ctx.textAlign='left';
}
function drawOverlayInfo(){
drawSetBtn();
if(isTouch&&innerHeight>innerWidth*1.15&&(state==='world'||state==='title')){
ctx.globalAlpha=0.85;
ctx.fillStyle='#f6efc0';
setF(14);
ctx.textAlign='center';
ctx.fillText('기기를 가로로 돌리면 더 크게 즐길 수 있어요',320,68);
ctx.textAlign='left';
ctx.globalAlpha=1;
}
if(saveT>0){
ctx.globalAlpha=Math.min(1,saveT);
ctx.fillStyle='#8f8';
setF(14);
ctx.textAlign='right';
ctx.fillText(saveMsg,632,50);
ctx.textAlign='left';
ctx.globalAlpha=1;
}
if(settingsOpen)drawSettings();
}
function draw(){
const rs=cv.width/W;
ctx.setTransform(rs,0,0,rs,0,0);
ctx.fillStyle='#000';
ctx.fillRect(0,0,W,H);
const sk=state==='dodge'&&phase2;
if(sk){
ctx.save();
ctx.translate(Math.round((Math.random()-0.5)*5),Math.round((Math.random()-0.5)*5));
}
if(state==='title')drawTitle();
else if(state==='slots')drawSlots();
else if(state==='name')drawName();
else if(state==='story')drawStory();
else if(state==='end')drawEnd();
else if(state==='dead')drawDead();
else if(state==='world'||state==='wtalk'||state==='enc'||state==='shop')drawWorld();
else{
ctx.fillStyle='#3a2f5e';
ctx.fillRect(0,0,W,186);
ctx.fillStyle='#b9a585';
ctx.fillRect(0,186,W,44);
ctx.fillStyle='#524478';
ctx.fillRect(30,30,100,156);
ctx.fillRect(510,40,100,146);
ctx.fillStyle='#ffd98a';
ctx.fillRect(270,0,100,8);
drawEnemy(state==='vpick'||state==='vaim'?enemies[vPick].kind:cur.kind,320,120,5,mercy,shake>0);
drawEnemyBar();
drawDmgPop();
drawBubble();
drawBox();
if(Duel.on)drawDuelContent();
else drawContent();
if(state==='dodge'){
drawBullets();
if(hurtT<=0||Math.floor(t*20)%2===0)heart(soul.x,soul.y,blueNow);
drawJoystick();
}
if(Duel.on)drawDuelHud();
else drawHud();
}
if(sk)ctx.restore();
drawOverlayInfo();
}
