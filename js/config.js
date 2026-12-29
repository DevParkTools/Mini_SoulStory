const cv=document.getElementById('c');
const ctx=cv.getContext('2d');
const bgc=document.getElementById('bg');
const bgx=bgc.getContext('2d');
let bgNeed=false,bgScale=1;
ctx.imageSmoothingEnabled=true;
const W=640,H=480;
const WORLD_H=2880;
const TW=20,TH=90;
const HALFW=80;
const WIDE={x:40,y:250,w:560,h:140};
const NARROW={x:240,y:250,w:160,h:140};
const MID={x:140,y:250,w:360,h:140};
const NS=5;
const ZSHIFT=[0,2,4,-3,-2];
const box={x:40,y:250,w:560,h:140};
const POOL=200;
const SAVE_KEY='mungge_save_';
const CFG_KEY='mungge_cfg';
const buttons=['맞불','설득','간식','합의'];
const PW=7,PH=5;
const JOY={x:96,y:404,r:52};
const BTN_A={x:556,y:404,r:40};
const SETB={x:556,y:4,w:80,h:28};
const SETP={x:150,y:70,w:340,h:262};
const VOLS=[0.15,0.35,0.6];
const VOL_NAMES=['낮음','보통','높음'];
const fontCache={};
function setF(px){
let f=fontCache[px];
if(!f){
const fam=px%11===0?"'Galmuri11'":(px%9===0?"'Galmuri9'":(px%7===0?"'Galmuri7'":"'Galmuri11'"));
f=px+'px '+fam+",'Malgun Gothic','Apple SD Gothic Neo',monospace";
fontCache[px]=f;
}
ctx.font=f;
}
if(document.fonts&&document.fonts.load){
document.fonts.load('22px Galmuri11','가');
document.fonts.load('18px Galmuri9','가');
document.fonts.load('14px Galmuri7','가');
}
function wrapTxt(str,maxW,px){
setF(px);
const paras=str.split('\n');
const out=[];
for(let i=0;i<paras.length;i++){
const p=paras[i];
let line='';
for(let j=0;j<p.length;j++){
const ch=p[j];
if(line.length>0&&ctx.measureText(line+ch).width>maxW){
out.push(line);
line=ch===' '?'':ch;
}else line+=ch;
}
out.push(line);
}
return out.join('\n');
}
