function say(text,cb){
blipBase=BLIPS[cur.kind]||520;
talk={text:wrapTxt(text,520,22),i:0,cb:cb};
state='talk';
boxT=WIDE;
}
function wsay(arr,cb,kind){
blipBase=BLIPS[kind]||520;
wq.face=FACES[kind]?kind:'';
const tw=wq.face?370:490;
wq.arr=arr.map(s=>wrapTxt(s,tw,22));
wq.i=0;
wq.cb=cb||null;
talk={text:wq.arr[0],i:0,cb:null};
state='wtalk';
}
function storyText(arr,cb){
story.lines=arr.map(s=>wrapTxt(s,580,22));
story.i=0;
story.ch=0;
story.cb=cb;
state='story';
}
function toMenu(){
state='menu';
boxT=WIDE;
talk=null;
}
function toTitle(){
refreshSlots();
clearBullets();
state='title';
tSel=0;
}
function resetObjs(){
for(let i=0;i<OBJS.length;i++)OBJS[i].talked=false;
}
function enterWorld(px,py,fresh){
player.x=px;
player.y=py;
player.dir=1;
player.anim=0;
player.moving=false;
stick.a=false;
near=null;
wcool=1;
curZone=zoneOf(py);
bannerT=3;
hurtT=0;
clearBullets();
state='world';
boxT=WIDE;
if(fresh)saveGame();
}
function resumeWorld(){
state='world';
stick.a=false;
near=null;
wcool=1;
saveGame();
}
function newGame(i){
slotIdx=i;
pname='동대표';
nameSel=0;
state='name';
}
function startNewGame(){
stage=0;
results=[0,0,0,0,0];
ending='';
playTime=0;
got={};
items[0].n=2;
items[1].n=0;
gold=0;
lv=1;
exp=0;
applyLv();
hp=maxHp;
resetObjs();
const pre=[];
if(meta.e.void>0)pre.push('이 밤은 처음이 아닙니다.\n당신은 모두를 내보낸 적이 있습니다.');
else if(meta.e.kill>0)pre.push('어딘가 낯익은 밤입니다.\n텅 빈 아파트의 메아리가 떠오릅니다.');
else if(meta.e.peace>0)pre.push('조용한 밤입니다.\n언젠가 다 같이 수박을 먹은 기억이 스칩니다.');
storyText(pre.concat(prologue),()=>enterWorld(SAFE[0][0],SAFE[0][1],true));
}
function askName(){
try{
const v=prompt('이름을 입력하세요 (최대 6글자)',pname);
if(v!==null){
const s=v.trim().slice(0,6);
if(s)pname=s;
}
}catch(e){
saveMsg='이름 입력 불가';
saveT=2;
}
}
function loadGame(i){
const d=readSlot(i);
if(!d||!d.results){newGame(i);return;}
slotIdx=i;
pname=d.pname||'동대표';
exp=d.exp||0;
lv=calcLv();
applyLv();
let rs=d.results;
if(d.v!==3){
const o=d.results;
rs=d.stage>=3?[o[0]|0,o[1]|0,o[1]|0,o[1]|0,o[2]|0]:[o[0]|0,o[1]|0,0,0,o[2]|0];
}
results=rs;
stage=NS;
for(let j=0;j<NS;j++){
if(rs[j]===0){stage=j;break;}
}
items[0].n=d.items;
items[1].n=d.star|0;
gold=d.gold|0;
playTime=d.time||0;
ending=d.ending||'';
got={};
if(d.got){
for(let j=0;j<d.got.length;j++)got[d.got[j]]=true;
}
hp=maxHp;
resetObjs();
if(stage>=NS){
state='end';
return;
}
let px=d.px,py=d.py;
if(d.v!==3||typeof px!=='number'||typeof py!=='number'||!roadAt(px,py)){
px=SAFE[stage][0];
py=SAFE[stage][1];
}
enterWorld(px,py,false);
}
