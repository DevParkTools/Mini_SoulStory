const artList=[];
function art(name,w,h){
const im=new Image();
im.src=ART[name];
im.width=w;
im.height=h;
artList.push(im);
return im;
}
function artReady(im){
if(im.complete)return Promise.resolve();
return new Promise(res=>{im.onload=res;im.onerror=res;});
}
function blit(im,x,y){
ctx.drawImage(im,x,y,im.width,im.height);
}
function glowSpr(r,col){
const c=document.createElement('canvas');
c.width=r*2;
c.height=r*2;
const k=c.getContext('2d');
const gr=k.createRadialGradient(r,r,0,r,r,r);
gr.addColorStop(0,'rgba('+col+',0.8)');
gr.addColorStop(0.55,'rgba('+col+',0.35)');
gr.addColorStop(1,'rgba('+col+',0)');
k.fillStyle=gr;
k.fillRect(0,0,r*2,r*2);
return c;
}
function hexRgb(h){
return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];
}
function mix(a,b,f){
const A=hexRgb(a),B=hexRgb(b);
return 'rgb('+Math.round(A[0]+(B[0]-A[0])*f)+','+Math.round(A[1]+(B[1]-A[1])*f)+','+Math.round(A[2]+(B[2]-A[2])*f)+')';
}
function skyAt(y){
for(let i=0;i<SKY_STOPS.length-1;i++){
const a=SKY_STOPS[i],b=SKY_STOPS[i+1];
if(y<=b[0])return mix(a[1],b[1],Math.max(0,(y-a[0])/(b[0]-a[0])));
}
return SKY_STOPS[SKY_STOPS.length-1][1];
}
function zoneOf(y){
return y>2160?0:(y>1680?1:(y>1120?2:(y>560?3:4)));
}
let roadGrid=null;
let worldBg=null;
const BGK=2;
function distSeg(px,py,ax,ay,bx,by){
const dx=bx-ax,dy=by-ay;
let u=((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy);
u=Math.max(0,Math.min(1,u));
return Math.hypot(px-(ax+u*dx),py-(ay+u*dy));
}
function roadDist(px,py){
let d=1e9;
for(let i=0;i<PATH.length-1;i++){
const a=PATH[i],b=PATH[i+1];
d=Math.min(d,distSeg(px,py,a[0],a[1],b[0],b[1]));
}
return d;
}
function plazaDist(px,py){
let d=1e9;
for(let i=0;i<PLAZAS.length;i++){
const p=PLAZAS[i];
d=Math.min(d,Math.hypot(px-p[0],py-p[1])/p[2]);
}
return d;
}
function buildRoad(){
roadGrid=new Uint8Array(TW*TH);
for(let ty=0;ty<TH;ty++){
for(let tx=0;tx<TW;tx++){
const cx=tx*32+16,cy=ty*32+16;
const ok=roadDist(cx,cy)<=HALFW||plazaDist(cx,cy)<=1;
roadGrid[ty*TW+tx]=ok?1:0;
}
}
}
function roadAt(px,py){
const tx=Math.floor(px/32),ty=Math.floor(py/32);
if(tx<0||ty<0||tx>=TW||ty>=TH)return false;
return roadGrid[ty*TW+tx]===1;
}
function tileRoad(tx,ty){
if(tx<0||ty<0||tx>=TW||ty>=TH)return false;
return roadGrid[ty*TW+tx]===1;
}
function buildWorldBg(){
const c=document.createElement('canvas');
c.width=W*BGK;
c.height=WORLD_H*BGK;
const g=c.getContext('2d');
g.scale(BGK,BGK);
g.imageSmoothingQuality='high';
for(let y=0;y<WORLD_H;y+=16){
g.fillStyle=skyAt(y);
g.fillRect(0,y,W,16);
}
let sd=4242;
const rnd=()=>{
sd=(sd*1103515245+12345)&0x7fffffff;
return sd/0x7fffffff;
};
g.fillStyle='#ffd98a';
for(let i=0;i<220;i++){
g.globalAlpha=0.4+rnd()*0.6;
const sy=rnd()*rnd()*WORLD_H;
g.beginPath();
g.arc(rnd()*W,sy,1.2,0,6.29);
g.fill();
}
g.globalAlpha=1;
g.globalAlpha=0.22;
for(let i=0;i<46;i++){
const sx=Math.floor(rnd()*W),sy=Math.floor(rnd()*WORLD_H);
const sc=S.skyCloud[i%2];
g.drawImage(sc,sx-sc.width/2,sy-sc.height/2,sc.width,sc.height);
}
g.globalAlpha=1;
for(let i=0;i<9;i++){
let bx=Math.floor(rnd()*W/4)*4;
let by=1720+Math.floor(rnd()*430);
g.strokeStyle='rgba(255,225,74,0.6)';
g.lineWidth=3;
g.lineJoin='round';
g.beginPath();
g.moveTo(bx,by);
for(let k=0;k<7;k++){
bx+=(k%2?-8:8);
by+=10;
g.lineTo(bx,by);
}
g.stroke();
}
for(let ty=0;ty<TH;ty++){
for(let tx=0;tx<TW;tx++){
if(!tileRoad(tx,ty))continue;
const x=tx*32,y=ty*32;
const cx=x+16,cy=y+16;
const z=zoneOf(cy);
const mid=roadDist(cx,cy)<=44||plazaDist(cx,cy)<=0.55;
const k=(tx+ty)&1;
const tl=S.tile[z][mid?1:0][k];
g.drawImage(tl,x,y,32,32);
}
}
const placed=[];
for(let i=0;i<900;i++){
const px=50+rnd()*(W-100),py=200+rnd()*(WORLD_H-260);
const sc=0.8+rnd()*0.4;
if(roadDist(px,py)<=HALFW+58||plazaDist(px,py)<=1.45)continue;
if(placed.some(p=>Math.hypot(p[0]-px,p[1]-py)<118))continue;
placed.push([px,py]);
const im=S.island[zoneOf(py)];
g.drawImage(im,px-im.width*sc/2,py-im.height*sc/2,im.width*sc,im.height*sc);
}
for(let ty=0;ty<TH;ty++){
for(let tx=0;tx<TW;tx++){
if(tileRoad(tx,ty))continue;
let near=false;
for(let dy=-1;dy<=1&&!near;dy++){
for(let dx=-1;dx<=1;dx++){
if(tileRoad(tx+dx,ty+dy)){near=true;break;}
}
}
if(!near)continue;
const n=1+(rnd()<0.6?1:0);
for(let i=0;i<n;i++){
const px=tx*32+8+rnd()*16,py=ty*32+8+rnd()*16;
const pf=S.puff[(tx*3+ty+i)%3];
g.drawImage(pf,Math.round(px-pf.width/2),Math.round(py-pf.height/2),pf.width,pf.height);
}
}
}
g.drawImage(S.bellGlow,320-S.bellGlow.width/2,78-S.bellGlow.height/2);
g.drawImage(S.bell[3][1],320-42,30,S.bell[3][1].width,S.bell[3][1].height);
worldBg=c;
}
function buildSprites(){
S.player=[];
for(let d=0;d<4;d++)S.player.push([0,1,2].map(f=>art('player'+d+'_'+f,36,42)));
S.cloud={};
S.spark={};
S.bell={};
S.wind={};
S.fog={};
[2,3,5].forEach(s=>{
S.cloud[s]=[0,1,2].map(m=>art('cloud'+m,30*s,22*s));
S.fog[s]=[0,1,2].map(m=>art('fog'+m,30*s,26*s));
S.spark[s]=[0,1,2].map(m=>[0,1].map(f=>art('spark'+m+'_'+f,28*s,28*s)));
S.wind[s]=[0,1,2].map(m=>[0,1].map(f=>art('wind'+m+'_'+f,28*s,28*s)));
S.bell[s]=[0,1].map(g=>art('bell'+g,28*s,30*s));
});
S.heart=art('heart',14,12);
S.heartBlue=art('heartBlue',14,12);
S.sign=art('sign',28,26);
S.chest=art('chest',28,16);
S.chestOpen=art('chestOpen',28,16);
S.merchant=art('merchant',36,40);
S.cat=art('cat',32,36);
S.bird=art('bird',32,32);
S.lamp=art('lamp',32,44);
S.fairy=art('fairy',36,36);
S.oldstar=art('oldstar',36,40);
S.saveStar=[art('save0',36,36),art('save1',36,36)];
S.zap=art('zap',28,28);
S.zapDead=art('zapDead',28,28);
S.gate=art('gate',228,48);
S.moon=art('moon',80,80);
S.titleBg=art('titleBg',640,480);
S.puff=[0,1,2].map(v=>art('puff'+v,38,40));
S.skyCloud=[0,1].map(v=>art('skycloud'+v,168,104));
S.island=[0,1,2,3,4].map(z=>art('island'+z,80,84));
S.tile=[0,1,2,3,4].map(z=>[0,1].map(m=>[0,1].map(k=>art('tile'+z+'_'+m+'_'+k,32,32))));
S.glow=glowSpr(22,'255,225,74');
S.bellGlow=glowSpr(80,'255,225,120');
S.bul={};
[4,5,6].forEach(r=>{S.bul[r]=art('bullet',r*2+2,r*2+2);});
S.joyBase=art('joyBase',JOY.r*2,JOY.r*2);
S.joyKnob=art('joyKnob',42,42);
S.btnA=art('btnA',BTN_A.r*2,BTN_A.r*2);
}
