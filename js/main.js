const bgStars=[];
for(let i=0;i<180;i++)bgStars.push({x:Math.random(),y:Math.random(),z:Math.random()<0.2?4:2,ph:Math.random()*4});
const bgClouds=[[0.08,0.2,5,0.6],[0.92,0.35,6,0.5],[0.15,0.62,7,0.7],[0.85,0.78,5,0.6],[0.04,0.9,6,0.5],[0.96,0.08,4,0.6]];
let bgSkip=0,bgW=0,bgH=0;
function drawBg(){
if(!bgNeed)return;
const w=bgc.width,h=bgc.height;
bgSkip=(bgSkip+1)%4;
if(bgSkip&&w===bgW&&h===bgH)return;
bgW=w;bgH=h;
let top='#0d1430',bot='#1a2250';
if(state==='world'||state==='wtalk'||state==='shop'||state==='enc'){
const cy=Math.max(0,Math.min(WORLD_H-H,player.y-300));
top=skyAt(cy);
bot=skyAt(cy+H);
}
const gr=bgx.createLinearGradient(0,0,0,h);
gr.addColorStop(0,top);
gr.addColorStop(1,bot);
bgx.fillStyle=gr;
bgx.fillRect(0,0,w,h);
bgx.fillStyle='#fff';
for(let i=0;i<bgStars.length;i++){
const st=bgStars[i];
bgx.globalAlpha=(Math.floor(t*2+st.ph)%2)?1:0.4;
bgx.fillRect(Math.floor(st.x*w/2)*2,Math.floor(st.y*h/2)*2,st.z*bgScale,st.z*bgScale);
}
bgx.globalAlpha=1;
for(let i=0;i<bgClouds.length;i++){
const c=bgClouds[i];
const sc=DPFx.ok?DPFx.cloud(i&3,'#8d9fe0','#1b2350'):S.skyCloud[i%2];
const dw=DPFx.ok?c[2]*bgScale*52:sc.width*c[2]*bgScale*0.35;
const dh=DPFx.ok?dw*0.47:sc.height*c[2]*bgScale*0.35;
bgx.globalAlpha=c[3]*(DPFx.ok?0.75:0.3);
bgx.imageSmoothingEnabled=true;
bgx.drawImage(sc,c[0]*w-dw/2+Math.sin(t*0.15+i)*14*bgScale,c[1]*h-dh/2,dw,dh);
}
bgx.globalAlpha=1;
}
function loop(now){
const dt=Math.min(0.05,(now-lastTime)/1000||0);
lastTime=now;
update(dt);
drawBg();
draw();
requestAnimationFrame(loop);
}
loadCfg();
loadMeta();
buildSprites();
buildRoad();
refreshSlots();
Promise.all(artList.map(artReady)).then(()=>{
buildWorldBg();
requestAnimationFrame(loop);
});
