function toggleFull(){
try{
if(document.fullscreenElement)document.exitFullscreen();
else document.documentElement.requestFullscreen();
}catch(e){
return;
}
}
function fit(){
const s=Math.min(innerWidth/W,innerHeight/H);
const dpr=DPQuality.ratio;
const m=Math.min(6,Math.max(1,Math.ceil(s*dpr)));
if(cv.width!==W*m){
cv.width=W*m;
cv.height=H*m;
ctx.imageSmoothingEnabled=true;
ctx.imageSmoothingQuality='high';
}
bgScale=Math.min(1,dpr);
bgc.width=Math.round(innerWidth*bgScale);
bgc.height=Math.round(innerHeight*bgScale);
bgNeed=innerWidth-W*s>2||innerHeight-H*s>2;
cv.style.width=Math.floor(W*s)+'px';
cv.style.height=Math.floor(H*s)+'px';
cv.style.imageRendering='auto';
}
addEventListener('resize',fit);
DPQuality.onChange(fit);
fit();
