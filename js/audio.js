function initAudio(){
if(AC)return;
const C=window.AudioContext||window.webkitAudioContext;
if(!C)return;
AC=new C();
master=AC.createGain();
master.gain.value=muted?0:VOLS[vol];
master.connect(AC.destination);
noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);
const d=noiseBuf.getChannelData(0);
for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
function resumeAudio(){
initAudio();
if(AC&&AC.state==='suspended')AC.resume();
}
function toggleMute(){
muted=!muted;
applyVol();
saveCfg();
}
function mtof(n){
return 440*Math.pow(2,(n+bgmShift-69)/12);
}
function tone(f,d,type,v,to,when){
if(!AC)return;
const t0=when||AC.currentTime;
const o=AC.createOscillator();
const g=AC.createGain();
o.type=type;
o.frequency.setValueAtTime(f,t0);
if(to)o.frequency.exponentialRampToValueAtTime(to,t0+d);
g.gain.setValueAtTime(v,t0);
g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
o.connect(g);
g.connect(master);
o.start(t0);
o.stop(t0+d+0.02);
}
function noise(d,v,fq,when){
if(!AC)return;
const t0=when||AC.currentTime;
const s=AC.createBufferSource();
s.buffer=noiseBuf;
const f=AC.createBiquadFilter();
f.type='bandpass';
f.frequency.value=fq;
const g=AC.createGain();
g.gain.setValueAtTime(v,t0);
g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
s.connect(f);
f.connect(g);
g.connect(master);
s.start(t0);
s.stop(t0+d+0.02);
}
function arp(notes,step,type,v,len){
if(!AC)return;
const t0=AC.currentTime;
for(let i=0;i<notes.length;i++)tone(notes[i],len,type,v,0,t0+i*step);
}
function sfx(n){
if(!AC||AC.state!=='running')return;
switch(n){
case 'move':tone(660,0.05,'square',0.1);break;
case 'select':arp([880,1175],0.05,'square',0.12,0.09);break;
case 'cancel':tone(440,0.08,'square',0.12,330);break;
case 'blip':tone(blipBase+Math.random()*50,0.04,'square',0.05);break;
case 'slash':noise(0.18,0.5,2500);tone(900,0.15,'sawtooth',0.15,200);break;
case 'enemyhit':tone(200,0.2,'square',0.22,60);noise(0.12,0.4,800);break;
case 'hurt':tone(180,0.25,'sawtooth',0.28,50);noise(0.15,0.5,500);break;
case 'heal':arp([523,659,784,1047],0.07,'triangle',0.2,0.14);break;
case 'act':arp([784,988],0.08,'triangle',0.2,0.16);break;
case 'sparkle':arp([1047,1319,1568,2093],0.06,'triangle',0.18,0.18);break;
case 'nope':tone(220,0.2,'square',0.14,180);break;
case 'item':arp([660,990],0.07,'square',0.13,0.12);break;
case 'save':arp([659,784,988,1319],0.09,'triangle',0.2,0.25);break;
case 'encounter':tone(1200,0.5,'sawtooth',0.14,150);noise(0.4,0.3,1500);break;
case 'win':arp([523,659,784,1047,1319],0.09,'triangle',0.2,0.2);break;
case 'kill':tone(300,0.7,'sawtooth',0.18,40);noise(0.5,0.3,300);break;
case 'lose':arp([392,349,311,262],0.18,'sawtooth',0.14,0.3);break;
case 'zap':noise(0.2,0.5,3000);tone(1500,0.2,'sawtooth',0.14,200);break;
case 'bell':tone(392,2.5,'sine',0.25);tone(392*2.76,1.5,'sine',0.1);tone(392*5.4,0.8,'sine',0.05);break;
}
}
function setBgm(n,s){
if(bgm===n&&bgmShift===s)return;
bgm=n;
bgmShift=s;
bgmStep=0;
bgmNext=AC?AC.currentTime+0.05:0;
}
setInterval(()=>{
if(!AC||AC.state!=='running'||!bgm)return;
const tr=tracks[bgm];
if(!tr)return;
const sd=60/tr.bpm/2;
if(bgmNext<AC.currentTime)bgmNext=AC.currentTime+0.05;
while(bgmNext<AC.currentTime+0.25){
const l=tr.lead[bgmStep%tr.lead.length];
const b=tr.bass[bgmStep%tr.bass.length];
if(l)tone(mtof(l),sd*0.9,tr.lw,tr.lv,0,bgmNext);
if(b)tone(mtof(b),sd*1.8,tr.bw,tr.bv,0,bgmNext);
if(tr.drum){
const d=tr.drum[bgmStep%tr.drum.length];
if(d===1)tone(120,0.12,'sine',0.22,45,bgmNext);
else if(d===2)noise(0.04,0.1,7000,bgmNext);
}
bgmNext+=sd;
bgmStep++;
}
},50);
function pickBgm(){
if(state==='title'||state==='slots'||state==='story'){wantName='title';wantShift=0;}
else if(state==='world'||state==='wtalk'||state==='shop'){wantName='world';wantShift=ZSHIFT[curZone];}
else if(state==='enc'||state==='dead'){wantName='';wantShift=0;}
else if(state==='end'){wantName='end';wantShift=0;}
else{wantName=stage===NS-1?'boss':'battle';wantShift=stage===1?2:(stage===3?-2:0);}
}
