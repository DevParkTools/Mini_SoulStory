function loadMeta(){
try{
const s=localStorage.getItem(META_KEY);
if(!s)return;
const m=JSON.parse(s);
if(!m||!m.e)return;
for(let i=0;i<END_KEYS.length;i++){
const k=END_KEYS[i];
meta.e[k]=m.e[k]|0;
}
}catch(e){
return;
}
}
function saveMeta(){
try{
localStorage.setItem(META_KEY,JSON.stringify(meta));
}catch(e){
return;
}
}
function endCount(){
let n=0;
for(let i=0;i<END_KEYS.length;i++){
if(meta.e[END_KEYS[i]]>0)n++;
}
return n;
}
function loadCfg(){
try{
const s=localStorage.getItem(CFG_KEY);
if(!s)return;
const c=JSON.parse(s);
muted=!!c.muted;
if(c.vol===0||c.vol===1||c.vol===2)vol=c.vol;
}catch(e){
muted=false;
}
}
function saveCfg(){
try{
localStorage.setItem(CFG_KEY,JSON.stringify({muted:muted,vol:vol}));
}catch(e){
saveMsg='설정 저장 실패';
saveT=2;
}
}
function applyVol(){
if(master)master.gain.value=muted?0:VOLS[vol];
}
function readSlot(i){
try{
const s=localStorage.getItem(SAVE_KEY+i);
return s?JSON.parse(s):null;
}catch(e){
return null;
}
}
function writeSlot(i,d){
try{
localStorage.setItem(SAVE_KEY+i,JSON.stringify(d));
return true;
}catch(e){
return false;
}
}
function removeSlot(i){
try{
localStorage.removeItem(SAVE_KEY+i);
}catch(e){
saveMsg='삭제 실패';
saveT=2;
}
}
function fmt(s){
return Math.floor(s/60)+'분 '+(Math.floor(s)%60)+'초';
}
function refreshSlots(){
for(let i=0;i<3;i++){
const d=readSlot(i);
if(!d||!d.results){slotInfo[i]=null;continue;}
let sp=0,kl=0;
for(let j=0;j<d.results.length;j++){
if(d.results[j]===1)sp++;
else if(d.results[j]===2)kl++;
}
const cleared=d.v===3?d.stage>=NS:d.stage>=3;
const zi=d.v===3&&typeof d.py==='number'?zoneOf(d.py):(cleared?NS-1:[0,1,4][Math.min(d.stage,2)]);
slotInfo[i]={
cleared:cleared,
l1:cleared?'클리어 · '+(endingInfo[d.ending]||endingInfo.neutral).title:'제 '+(zi+1)+'장 · '+zones[zi].name,
l2:(d.pname||'동대표')+' LV '+(d.lv||1)+' · 합의 '+sp+' · 이사 '+kl+' · '+fmt(d.time||0)
};
}
}
function calcLv(){
let l=1;
for(let i=1;i<LVEXP.length;i++){
if(exp>=LVEXP[i])l=i+1;
}
return l;
}
function applyLv(){
maxHp=16+4*lv;
}
function gainExp(n){
exp+=n;
const nl=calcLv();
const up=nl>lv;
lv=nl;
applyLv();
return up;
}
function saveGame(){
const ok=writeSlot(slotIdx,{v:3,lv:lv,exp:exp,pname:pname,stage:stage,results:results,items:items[0].n,star:items[1].n,gold:gold,time:Math.floor(playTime),ending:ending,px:Math.round(player.x),py:Math.round(player.y),got:Object.keys(got)});
saveMsg=ok?'저장됨':'저장 실패';
saveT=2;
}
