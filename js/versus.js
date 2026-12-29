const V_HP=24,V_DMG=4,V_ROUNDS=8,V_PICK=12;
let vRound=0,vPick=0,vLast=-1,vT=0,vPow=0,vPat=0,vSm=1,vDir=1;
let foeHp=V_HP,foeThrow=null,foeDone=-1,foeAct=0,vHits=0,vHitT=0,vSentHp=V_HP,vRand=null;
function vNext(){
vRound++;
vT=V_PICK;
foeThrow=vRound===foeQueue.r?foeQueue.d:null;
state='vpick';
boxT=WIDE;
if(vPick===vLast)vPick=(vPick+1)%5;
foeAct=1.5+Math.random()*3;
vBar();
}
const foeQueue={r:0,d:null};
function vBar(){
Duel.set('나 '+hp,(Duel.ai?'AI ':'상대 ')+foeHp,Math.min(vRound,V_ROUNDS)+'차전');
}
function vChoose(){
if(vPick===vLast){sfx('nope');Duel.mp.toast('같은 소음을 연달아 낼 수 없습니다');return;}
sfx('select');
state='vaim';
atk.x=60;vDir=1;vT=5;
}
function vThrow(){
const d=Math.abs(atk.x-320);
vPow=Math.max(0,1-d/240);
vLast=vPick;
sfx('slash');
dmgN=Math.round(vPow*100);
dmgT=0.9;
shake=0.3;
Duel.send({r:vRound,k:vPick,p:Math.round(vPow*100)/100,q:Math.floor(Math.random()*8)});
state='vwait';
vT=28;
if(foeThrow)vDefend();
}
function vDefend(){
cur=enemies[foeThrow.k];
vPat=cur.pat[foeThrow.q%cur.pat.length];
vSm=0.85+foeThrow.p*0.5+vRound*0.05;
turn=vRound;
phase2=false;
hurtT=0;
foeThrow=null;
vHits=0;
if(Duel.ai){
const lam=[2.1,1.45,0.9][Duel.m.level]*(0.55+vPow*0.8)*(1+vRound*0.07);
vHits=Math.floor(lam+Math.random());
vHitT=1.5;
}
beginDodge();
}
function vDefended(){
state='vwait';
boxT=WIDE;
stick.a=false;
vT=28;
clearBullets();
vSentRound=vRound;
vSentHp=hp;
vBar();
Duel.send({e:vRound,h:hp});
if(Duel.ai){while(vHits>0)vFoeHit();foeDone=vRound;}
vCheck();
}
function vFoeHit(){
vHits--;
foeHp=Math.max(0,foeHp-V_DMG);
sfx('enemyhit');
vBar();
}
function vCheck(){
if(state!=='vwait'||foeDone!==vRound||vSentRound!==vRound)return;
const end=hp<=0||foeHp<=0||vRound>=V_ROUNDS;
if(!end){vNext();return;}
if(Duel.m.host)Duel.decide(hp===foeHp?null:hp>foeHp);
}
let vSentRound=0;
function stepDuel(dt){
if(state==='vpick'){
vT-=dt;
if(vT<=0){
if(vPick===vLast)vPick=(vPick+1)%5;
vChoose();
}
}else if(state==='vaim'){
atk.x+=vDir*(480+vRound*30)*dt;
if(atk.x>580){atk.x=580;vDir=-1;}
else if(atk.x<60){atk.x=60;vDir=1;}
vT-=dt;
if(vT<=0)vThrow();
}else if(state==='vwait'){
vT-=dt;
if(vT<=0)Duel.decide(true);
}
if(hp!==vSentHp){
vSentHp=hp;
Duel.send({h:hp});
vBar();
}
if(!Duel.ai)return;
if(state==='dodge'&&vHits>0){
vHitT-=dt;
if(vHitT<=0){vFoeHit();vHitT=0.8+Math.random()*1.6;}
}
if(!foeThrow&&foeDone<vRound&&(state==='vpick'||state==='vaim'||state==='vwait')){
foeAct-=dt;
if(foeAct<=0&&vSentRound<vRound){
const lv2=Duel.m.level;
foeThrow={k:Math.floor(vRand()*5),p:Math.min(1,[0.25,0.5,0.75][lv2]+vRand()*0.3),q:Math.floor(vRand()*8)};
if(state==='vwait')vDefend();
}
}
}
function vPress(a){
if(!Duel.live)return;
if(state==='vpick'){
if(a==='l'||a==='u')vPick=(vPick+4)%5;
else if(a==='r'||a==='d')vPick=(vPick+1)%5;
else if(a==='ok')vChoose();
if(a!=='ok'&&a!=='no')sfx('move');
}else if(state==='vaim'&&a==='ok')vThrow();
}
function vX(i){return box.x+18+(i%3)*178;}
function vY(i){return box.y+48+(i/3|0)*46;}
function vPointer(p){
if(!Duel.live)return;
if(state==='vpick'){
for(let i=0;i<5;i++){
if(hit(p,vX(i),vY(i)-4,168,40)){
vPick=i;
vChoose();
return;
}
}
}else if(state==='vaim')vThrow();
}
function drawDuelContent(){
ctx.textAlign='left';
if(state==='vpick'){
setF(18);
ctx.fillStyle='#fff';
ctx.fillText('* 어떤 소음을 보낼까요?  '+Math.max(0,Math.ceil(vT))+'초',box.x+20,box.y+30);
for(let i=0;i<5;i++){
const on=i===vPick,no=i===vLast;
ctx.strokeStyle=no?'#555':on?'#ff0':'#f80';
ctx.lineWidth=3;
ctx.strokeRect(vX(i),vY(i)-4,168,40);
ctx.fillStyle=no?'#666':on?'#ff0':'#fff';
ctx.textAlign='center';
ctx.fillText(enemies[i].name,vX(i)+(on?94:84),vY(i)+22);
ctx.textAlign='left';
if(on)heart(vX(i)+18,vY(i)+16);
}
}else if(state==='vaim'){
ctx.fillStyle='#331';
ctx.fillRect(60,285,520,50);
ctx.fillStyle='#fc0';
ctx.fillRect(316,285,8,50);
ctx.fillStyle='#fff';
ctx.fillRect(Math.round(atk.x)-4,280,8,60);
setF(18);
ctx.textAlign='center';
ctx.fillText('가운데에서 누를수록 소음이 빨라집니다 (Z / 탭)',320,372);
ctx.textAlign='left';
}else if(state==='vwait'){
setF(22);
ctx.fillStyle='#fff';
ctx.fillText('* 상대를 기다리는 중입니다'+'...'.slice(0,1+Math.floor(t*2)%3),box.x+20,box.y+42);
}
}
function drawDuelHud(){
const y=430;
ctx.textAlign='left';
setF(18);
ctx.fillStyle='#7ff0b0';
ctx.fillText('나',isTouch&&state==='dodge'?170:40,y+14);
const x0=isTouch&&state==='dodge'?196:66;
ctx.fillStyle='#a00';
ctx.fillRect(x0,y,160,18);
ctx.fillStyle='#ff0';
ctx.fillRect(x0,y,Math.round(160*hp/V_HP),18);
ctx.fillStyle='#ff9d9d';
ctx.fillText(Duel.ai?'AI':'상대',390,y+14);
ctx.fillStyle='#a00';
ctx.fillRect(440,y,160,18);
ctx.fillStyle='#f80';
ctx.fillRect(440,y,Math.round(160*foeHp/V_HP),18);
}
Duel.setup({
game:'Mini_SoulStory',title:'층간소음 맞대결',desc:'소음을 골라 윗집으로 보내고, 날아온 소음은 피합니다. 멘탈이 먼저 바닥나면 집니다.',top:4,topTall:60,
theme:{accent:'#ffd98a',accentInk:'#2a1f4a',bg:'#1c1738',ink:'#fff8e0',line:'#ffd98a'},
launcher:{text:'대전하기',css:'left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 12px)',when:()=>state==='title'&&!settingsOpen},
prepare(m){
settingsOpen=false;
maxHp=V_HP;hp=V_HP;foeHp=V_HP;vSentHp=V_HP;
vRound=0;vLast=-1;vPick=0;vSentRound=0;foeDone=0;
foeQueue.r=0;foeQueue.d=null;foeThrow=null;
mercy=0;phase2=false;hurtT=0;shake=0;hpShow=0;dmgT=0;talk=null;
stage=4;cur=enemies[0];
vRand=DPMulti.makeRand(m.seed^0x77);
clearBullets();
vNext();
},
start(){sfx('encounter');},
data(d){
if(Number.isInteger(d.r)&&Number.isInteger(d.k)&&d.k>=0&&d.k<5&&Number.isFinite(d.p)&&Number.isInteger(d.q)){
const th={k:d.k,p:Math.max(0,Math.min(1,d.p)),q:Math.abs(d.q)};
if(d.r===vRound&&vSentRound<vRound){
foeThrow=th;
if(state==='vwait')vDefend();
}else{foeQueue.r=d.r;foeQueue.d=th;}
return;
}
if(Number.isFinite(d.h)){
foeHp=Math.max(0,Math.min(V_HP,d.h));
vBar();
if(Number.isInteger(d.e)){foeDone=d.e;vCheck();}
}
},
end(r){clearBullets();stick.a=false;sfx(r.win===false?'lose':'win');},
exit(){stage=0;hp=maxHp;toTitle();}
});
DPRotate.button({css:'left:122px;top:15px',when:()=>!Duel.on&&!Duel.menu&&(state==='title'||settingsOpen)});
