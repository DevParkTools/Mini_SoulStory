function settingsChoose(){
if(setSel===0)toggleMute();
else if(setSel===1){
vol=(vol+1)%3;
applyVol();
saveCfg();
sfx('select');
}else if(setSel===2){
if(state!=='title'){
settingsOpen=false;
stick.a=false;
if(Duel.on)Duel.mp.leave();
else toTitle();
}
}else settingsOpen=false;
}
function settingsPress(a){
if(a==='u')setSel=(setSel+3)%4;
else if(a==='d')setSel=(setSel+1)%4;
else if(a==='no')settingsOpen=false;
else if(a==='l'||a==='r'){
if(setSel===1){
vol=(vol+(a==='r'?1:2))%3;
applyVol();
saveCfg();
sfx('move');
}
}else if(a==='ok')settingsChoose();
}
function settingsPointer(p){
for(let i=0;i<4;i++){
if(hit(p,SETP.x+20,SETP.y+54+i*44,SETP.w-40,38)){
setSel=i;
settingsChoose();
return;
}
}
if(!hit(p,SETP.x,SETP.y,SETP.w,SETP.h))settingsOpen=false;
}
function press(a){
if(settingsOpen){settingsPress(a);return;}
if(Duel.menu)return;
if(Duel.on){vPress(a);return;}
const ui=state==='title'||state==='slots'||state==='menu'||state==='sub'||state==='name'||state==='shop';
if(ui){
if(a==='u'||a==='d'||a==='l'||a==='r')sfx('move');
else if(a==='ok')sfx('select');
else if(a==='no')sfx('cancel');
}else if((state==='end'||state==='dead')&&(a==='ok'||a==='no'))sfx('select');
if(state==='title'){
if(a==='u'||a==='d')tSel=(tSel+1)%2;
else if(a==='ok'){
if(tSel===0){refreshSlots();slotSel=0;ovOpen=false;state='slots';}
else storyText(howto,()=>{state='title';});
}
}else if(state==='slots'){
if(ovOpen){
if(a==='u')ovSel=(ovSel+ovOpts.length-1)%ovOpts.length;
else if(a==='d')ovSel=(ovSel+1)%ovOpts.length;
else if(a==='no')ovOpen=false;
else if(a==='ok')ovChoose();
}else{
if(a==='u')slotSel=(slotSel+3)%4;
else if(a==='d')slotSel=(slotSel+1)%4;
else if(a==='no')state='title';
else if(a==='ok'){
if(slotSel===3)state='title';
else if(slotInfo[slotSel]){
ovOpen=true;
ovMode='main';
ovOpts=[slotInfo[slotSel].cleared?'엔딩 보기':'이어하기','삭제','취소'];
ovSel=0;
}else newGame(slotSel);
}
}
}else if(state==='name'){
if(a==='u')nameSel=(nameSel+2)%3;
else if(a==='d')nameSel=(nameSel+1)%3;
else if(a==='no')state='slots';
else if(a==='ok'){
if(nameSel===0)askName();
else if(nameSel===1)startNewGame();
else state='slots';
}
}else if(state==='story'){
if(a==='ok'){
const len=story.lines[story.i].length;
if(story.ch<len)story.ch=len;
else{
story.i++;
story.ch=0;
if(story.i>=story.lines.length)story.cb();
}
}
}else if(state==='world'){
if(a==='ok')interact();
else if(a==='no'){settingsOpen=true;setSel=0;}
}else if(state==='wtalk'){
if(a==='ok'&&talk){
if(talk.i<talk.text.length)talk.i=talk.text.length;
else{
wq.i++;
if(wq.i>=wq.arr.length){
const cb=wq.cb;
state='world';
if(cb)cb();
}else talk={text:wq.arr[wq.i],i:0,cb:null};
}
}
}else if(state==='shop'){
const n=SHOP.length+1;
if(a==='u')shopSel=(shopSel+n-1)%n;
else if(a==='d')shopSel=(shopSel+1)%n;
else if(a==='no')closeShop();
else if(a==='ok'){
if(shopSel===SHOP.length)closeShop();
else buy(shopSel);
}
}else if(state==='menu'){
if(a==='l')sel=(sel+3)%4;
else if(a==='r')sel=(sel+1)%4;
else if(a==='ok'){
if(sel===0)startAttack();
else if(sel===1){state='sub';subSel=0;sub='act';}
else if(sel===2){if(items[0].n+items[1].n>0){state='sub';subSel=items[0].n>0?0:1;sub='item';}}
else{state='sub';subSel=0;sub='mercy';}
}
}else if(state==='sub'){
const len=subLen();
if(sub==='act'){
const row=subSel>>1,col=subSel&1;
if(a==='l'){if(col===1)subSel--;}
else if(a==='r'){if(col===0&&subSel+1<len)subSel++;}
else if(a==='u'){if(row>0)subSel-=2;}
else if(a==='d'){if(subSel+2<len)subSel+=2;}
}else{
if(a==='u')subSel=(subSel+len-1)%len;
else if(a==='d')subSel=(subSel+1)%len;
}
if(a==='no')state='menu';
else if(a==='ok'){
if(sub==='act')doAct(subSel);
else if(sub==='item')doItem();
else if(subSel===0)doSpare();
else doFlee();
}
}else if(state==='talk'){
if(a==='ok'&&talk){
if(talk.i<talk.text.length)talk.i=talk.text.length;
else talk.cb();
}
}else if(state==='attack'){
if(a==='ok')resolveAttack();
}else if(state==='dead'){
if(a==='ok')loadGame(slotIdx);
else if(a==='no')toTitle();
}else if(state==='end'){
if(a==='ok')toTitle();
}
}
addEventListener('keydown',e=>{
resumeAudio();
const k=e.key.toLowerCase();
keys[k]=true;
if(k==='arrowup'||k==='arrowdown'||k==='arrowleft'||k==='arrowright'||k===' ')e.preventDefault();
if(e.repeat)return;
if(k==='m'){toggleMute();return;}
if(k==='f'){toggleFull();return;}
if(k==='arrowleft'||k==='a')press('l');
else if(k==='arrowright'||k==='d')press('r');
else if(k==='arrowup'||k==='w')press('u');
else if(k==='arrowdown'||k==='s')press('d');
else if(k==='z'||k==='enter'||k===' ')press('ok');
else if(k==='x'||k==='escape')press('no');
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
function pt(e){
const r=cv.getBoundingClientRect();
return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
}
function hit(p,x,y,w,h){
return p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;
}
function btnX(i){return 40+i*143;}
function subLen(){
return sub==='act'?cur.acts.length:2;
}
function subX(i){
return sub==='act'?box.x+30+(i&1)*250:box.x+30;
}
function subY(i){
return sub==='act'?box.y+32+(i>>1)*30:box.y+32+i*28;
}
function startStick(e,p){
stick.a=true;
stick.id=e.pointerId;
stick.x=p.x;
stick.y=p.y;
}
cv.addEventListener('pointerdown',e=>{
resumeAudio();
if(e.pointerType==='touch'||e.pointerType==='pen')isTouch=true;
const p=pt(e);
if(settingsOpen){settingsPointer(p);return;}
if(hit(p,SETB.x,SETB.y,SETB.w,SETB.h)){
settingsOpen=true;
setSel=0;
stick.a=false;
return;
}
lastX=p.x;lastY=p.y;dragging=true;
if(Duel.on&&state!=='dodge'){vPointer(p);return;}
if(state==='title'){
for(let i=0;i<2;i++){
if(hit(p,220,310+i*46,200,40)){tSel=i;press('ok');return;}
}
return;
}
if(state==='slots'){
if(ovOpen){
for(let i=0;i<ovOpts.length;i++){
if(hit(p,190,215+i*40,260,36)){ovSel=i;press('ok');return;}
}
press('no');
return;
}
for(let i=0;i<3;i++){
if(hit(p,70,110+i*86,500,72)){slotSel=i;press('ok');return;}
}
if(hit(p,220,384,200,40)){slotSel=3;press('ok');}
return;
}
if(state==='shop'){
for(let i=0;i<=SHOP.length;i++){
if(hit(p,SHOPP.x+20,SHOPP.y+60+i*46,SHOPP.w-40,40)){shopSel=i;press('ok');return;}
}
if(!hit(p,SHOPP.x,SHOPP.y,SHOPP.w,SHOPP.h))press('no');
return;
}
if(state==='world'){
if(isTouch&&!stick.a&&p.x<300&&p.y>240){startStick(e,p);return;}
if(Math.hypot(p.x-BTN_A.x,p.y-BTN_A.y)<BTN_A.r+10)btnFlash=0.15;
press('ok');
return;
}
if(state==='menu'){
for(let i=0;i<4;i++){
if(hit(p,btnX(i),420,130,44)){sel=i;press('ok');return;}
}
return;
}
if(state==='sub'){
if(p.y>=420){press('no');return;}
const len=subLen();
for(let i=0;i<len;i++){
const w=sub==='act'?240:box.w-40;
if(hit(p,subX(i)-10,subY(i)-14,w,30)){subSel=i;press('ok');return;}
}
return;
}
if(state==='name'){
for(let i=0;i<3;i++){
if(hit(p,220,300+i*46,200,40)){nameSel=i;press('ok');return;}
}
return;
}
if(state==='dodge'){
if(isTouch&&!stick.a&&p.x<300&&p.y>=360)startStick(e,p);
return;
}
if(state==='dead'){
if(p.y>=420){
if(p.x<320)press('ok');
else press('no');
}else press('ok');
return;
}
if(state!=='enc')press('ok');
});
addEventListener('pointermove',e=>{
if(!dragging||settingsOpen)return;
const p=pt(e);
if(stick.a&&e.pointerId===stick.id){
stick.x=p.x;
stick.y=p.y;
return;
}
if(state!=='dodge'||stick.a)return;
soul.x+=p.x-lastX;
if(!blueNow)soul.y+=p.y-lastY;
lastX=p.x;lastY=p.y;
});
function endPointer(e){
if(stick.a&&e.pointerId===stick.id)stick.a=false;
dragging=false;
}
addEventListener('pointerup',endPointer);
addEventListener('pointercancel',endPointer);
