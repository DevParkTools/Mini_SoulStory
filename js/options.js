DPSettings.setup({
theme:{bg:'#16161f',text:'#ffffff',accent:'#ffe14a',accentText:'#16161f',line:'#000000',off:'#55556a'},
rows:[
DPFx.row,
{tab:'sound',type:'toggle',label:'소리 끄기',get:()=>muted,set:v=>{if(v!==muted)toggleMute();}},
{tab:'sound',type:'choice',label:'소리 크기',options:[[0,'작게'],[1,'보통'],[2,'크게']],get:()=>vol,set:v=>{vol=v;applyVol();saveCfg();sfx('select');}},
{tab:'game',type:'button',label:'타이틀로 나가기',hint:'진행은 마지막 저장 시점까지 유지됩니다',text:'나가기',danger:true,close:true,when:()=>state!=='title',run:()=>{if(Duel.on)Duel.mp.leave();else toTitle();}}
],
onOpen(){settingsOpen=true;stick.a=false;resumeAudio();},
onClose(){settingsOpen=false;}
});
