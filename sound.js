window.FlowerSound=(function(){
  'use strict';
  const Engine=window.AudioContext||window.webkitAudioContext;
  const scales=[[72,76,79],[65,69,72],[64,67,71]];
  // Each bar contains its own melody, breath and resolution.
  const themes=[
    {brisk:.66,lead:'felt',bass:[48,45,53,55,48,45,53,48],bars:[
      [[0,76],[1,79],[2,81],[3,79]],[[0,76],[1.5,72],[3,74]],[[0,77],[1,76],[2,72],[3,69]],[[0,74],[2,71]],
      [[0,72],[1,76],[2,79],[2.5,84]],[[0,81],[1,79],[2.5,76]],[[0,77],[1,76],[2,72],[3,74]],[[0,76],[1.6,72]]]},
    {brisk:.73,lead:'reed',bass:[50,53,55,45,50,53,57,50],bars:[
      [[0,69],[1.5,72],[2.6,74]],[[0,76],[1.8,74],[3,72]],[[.5,70],[1.5,69],[3,67]],[[0,69],[2,65]],
      [[0,69],[1,72],[2,74],[3.14,77]],[[0,76],[1.5,72],[3,69]],[[0,70],[1.5,69],[2.6,65]],[[0,64],[1.3,62]]]},
    {brisk:.70,lead:'wood',bass:[52,48,55,47,52,48,55,52],bars:[
      [[0,76],[1.5,71]],[[0,74],[2,72],[3,67]],[[0,71],[1.5,74],[3,79]],[[0,78],[2.6,71]],
      [[0,76],[1.5,71],[3,67]],[[0,72],[1,74],[2,76]],[[0,71],[1.5,74],[2.75,67]],[[0,66],[1.55,64]]]}
  ];
  let audio,master,music,muted=false;
  function unlock(){
    if(!Engine||muted)return;
    try{
      if(!audio){
        audio=new Engine();
        master=audio.createGain();master.gain.value=1.43;
        const limiter=audio.createDynamicsCompressor();
        limiter.threshold.value=-13;limiter.knee.value=8;limiter.ratio.value=5;
        master.connect(limiter);limiter.connect(audio.destination);
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch(error){audio=null;}
  }
  const frequency=midi=>440*Math.pow(2,(midi-69)/12);
  function voice(midi,when,length,volume,kind,out){
    if(!audio||!out)return;
    const partials=kind==='reed'?[[1,1],[2,.11],[3,.17]]:kind==='wood'?[[1,1],[2.011,.17],[3.79,.035]]:[[1,1],[2.002,.20],[3.01,.065]];
    partials.forEach((p,index)=>{
      const oscillator=audio.createOscillator(),amp=audio.createGain();
      oscillator.frequency.value=frequency(midi)*p[0];
      const attack=kind==='reed' ? .12:.023;
      const tail=index ? .55:1;
      amp.gain.setValueAtTime(.0001,when);
      amp.gain.exponentialRampToValueAtTime(volume*p[1],when+attack);
      amp.gain.exponentialRampToValueAtTime(.0001,when+attack+length*tail);
      oscillator.connect(amp);amp.connect(out);
      oscillator.start(when);oscillator.stop(when+attack+length*tail+.015);
      oscillator.onended=()=>{oscillator.disconnect();amp.disconnect();};
    });
  }
  function cue(midi,kind){
    if(!muted&&audio)voice(midi,audio.currentTime,.38,.125,kind||'wood',master);
  }
  function petal(i,n){cue(scales[i][n%3],themes[i].lead);}
  function stop(){
    if(!music||!audio)return;
    const bus=music;music=null;
    bus.gain.cancelScheduledValues(audio.currentTime);
    bus.gain.setTargetAtTime(.0001,audio.currentTime,.08);
    setTimeout(()=>bus.disconnect(),380);
  }
  function play(i,taps){
    stop();
    if(!audio||muted)return;
    const track=themes[i],bus=audio.createGain();
    bus.gain.value=.84;bus.connect(master);music=bus;
    const start=audio.currentTime+.19;
    const motif=taps.length?taps:[{midi:scales[i][0],offset:0},{midi:scales[i][2],offset:.51}];
    motif.forEach(note=>voice(note.midi,start+note.offset,.8,.125,track.lead,bus));
    const first=start+motif[motif.length-1].offset+.75;
    track.bars.forEach((bar,j)=>{
      const barAt=first+j*track.brisk*4;
      const root=track.bass[j];
      voice(root,barAt,1.8,.052,'felt',bus);
      voice(root+7,barAt+track.brisk,1.3,.036,'wood',bus);
      voice(root+12,barAt+track.brisk*2.5,1.46,.042,'felt',bus);
      bar.forEach(note=>voice(note[1],barAt+note[0]*track.brisk,track.brisk*2.05,.123,track.lead,bus));
    });
  }
  function recall(i,taps){
    if(!audio||muted)return;
    const now=audio.currentTime;
    if(music){music.gain.setTargetAtTime(.20,now,.07);music.gain.setTargetAtTime(.84,now+1.18,.19);}
    const timeBetween=taps.length>1?Math.min(.69,taps[1].offset):.52;
    voice(taps.length?taps[0].midi:scales[i][0],now,.54,.123,themes[i].lead,master);
    voice(taps.length>1?taps[1].midi:scales[i][2],now+timeBetween,.60,.115,themes[i].lead,master);
  }
  function mute(v){muted=v;if(v){stop();if(master)master.gain.value=0;}else{unlock();if(master)master.gain.value=1.43;}}
  return {available:Boolean(Engine),unlock:unlock,cue:cue,petal:petal,pitch:(i,n)=>scales[i][n%3],play:play,recall:recall,stop:stop,mute:mute};
}());
