(function(){
  'use strict';
  const id=name=>document.getElementById(name);
  const app=id('app'), canvas=id('scene'), g=canvas.getContext('2d');
  if(!g){id('hint').textContent='这台设备暂时无法绘制花窗。';return;}
  const art=window.FlowerArt, audio=window.FlowerSound, cinema=window.PetalCinema;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const blossoms=[
    {name:'小雏菊',x:77,pot:'浅杏黄盆',title:'我给你留了一小块阳光',
      first:'你把云挪开的那一下，太阳落到了我脸上。原来暖是有重量的，压得我轻轻低了一下头。\n\n后来风把我送上了屋顶。那里还有一小块阳光，刚好够一个人坐。',
      last:'我给你留着。哪天累了，就来坐一会儿。坐到肩膀也暖起来，再走。',place:'屋顶 · 晒得到太阳的地方'},
    {name:'虞美人',x:200,pot:'陶土红盆',title:'谢谢你等我开完',
      first:'飞出你的掌心时，我还有一片花瓣卷着。风托着我过了屋檐，那一片才慢慢松开。\n\n在花盆里的时候，我一次只打开一点。你就在窗边看着。就这样，我开完了。',
      last:'以后你也会有还卷着一角的时候吧。那就先卷着。我愿意陪你等一等。',place:'山脊 · 风慢下来的地方'},
    {name:'蓝铃花',x:323,pot:'雾蓝盆',title:'第二声是给你的',
      first:'你捧着我时，我听见你的心跳。掌心那么小，原来也装得下一点雷声。\n\n风把我吹过了两排屋顶。我又让它绕回来一趟，因为走得太急，还有一句话没说。',
      last:'我在窗边响了两声。第一声说，我到了。第二声说，我还记得你。',place:'旧窗 · 风绕回来的地方'}
  ];
  const images={balcony:'./img/balcony.jpg',palm:'./img/palm.jpg',sky:'./img/sky.jpg'};
  const newPlant=()=>({wet:0,light:0,growth:0,wilt:0,wasWilted:false,recovered:false,ring:-10});
  const plants=blossoms.map(newPlant);
  let page='window', selected=1, chosen=0, width=400,height=600;
  let time=0, previous=null, frame=0, open=0, autoOpen=false, entered=0;
  let cloud=200, goal=200, rainHeld=false, rainUntil=0, charge=0, emit=0, drops=[];
  let lastDrop=-10, muted=false, noteTaps=[], lastPetal=0, guideKey='', letterComplete=false;
  let cloudSpot, lift, buttonRain;
  let touchedAt=-10, spiritSeen=false;
  const Y=394;
  const flowerSpots=[];
  function announceSelection(){
    flowerSpots.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
  }
  const positions=[[77,Y],[200,Y],[323,Y]];
  const clamp=art.clamp, smooth=art.smooth;
  function words(title,hint){
    id('headline').textContent=title;id('hint').textContent=hint;guideKey='';
  }
  function button(name,fn,quiet){
    const b=document.createElement('button');b.type='button';b.textContent=name;
    if(quiet)b.className='quiet';b.addEventListener('click',fn);id('actions').appendChild(b);return b;
  }
  function position(el,x,y,w,h){
    el.style.left=x/4+'%';el.style.top=y/6+'%';el.style.width=w/4+'%';el.style.height=h/6+'%';
  }
  function spot(name,x,y,w,h,fn){
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name);
    position(b,x,y,w,h);b.addEventListener('click',fn);id('hotspots').appendChild(b);return b;
  }
  function point(e){const r=canvas.getBoundingClientRect();return{x:400*(e.clientX-r.left)/r.width,y:600*(e.clientY-r.top)/r.height};}
  function gesture(el,down,move,up,cancel){
    let held=false;
    if(typeof window.PointerEvent==='function'){
      el.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;held=true;down(point(e));if(el.setPointerCapture)el.setPointerCapture(e.pointerId);});
      el.addEventListener('pointermove',e=>{if(held&&e.isPrimary)move(point(e));});
      el.addEventListener('pointerup',e=>{if(held&&e.isPrimary){held=false;up(point(e));}});
      function abort(){if(held){held=false;cancel();}}
      el.addEventListener('pointercancel',abort);el.addEventListener('lostpointercapture',abort);
    }else{
      el.addEventListener('touchstart',e=>{if(held)return;held=true;down(point(e.changedTouches[0]));},{passive:true});
      el.addEventListener('touchmove',e=>{if(held)move(point(e.changedTouches[0]));},{passive:true});
      el.addEventListener('touchend',e=>{if(held){held=false;up(point(e.changedTouches[0]));}});
      el.addEventListener('touchcancel',()=>{held=false;cancel();});
    }
  }
  function setPage(name,label,background){
    page=name;entered=time;app.dataset.page=name;id('place').textContent=label;
    if(background&&id('backdrop').getAttribute('src')!==images[background])id('backdrop').src=images[background];
    id('actions').textContent='';id('hotspots').textContent='';id('words').classList.remove('letter');
    id('backdrop').style.transform='';id('backdrop').style.filter='';cloudSpot=null;buttonRain=null;lift=null;
  }
  function reveal(){
    audio.unlock();autoOpen=true;
  }
  const windowSpot=spot('轻轻推开窗',0,88,400,340,e=>{if(e.detail===0)reveal();});
  let windowOrigin;
  gesture(windowSpot,p=>{audio.unlock();windowOrigin={x:p.x,open:open};},p=>{
    open=clamp(windowOrigin.open+Math.abs(p.x-windowOrigin.x)/120,0,.99);
  },reveal,()=>{autoOpen=false;});
  button('推开窗',reveal);
  function target(i){
    if(page!=='garden')return;
    selected=i;announceSelection();goal=blossoms[i].x;audio.unlock();audio.cue(62+i*3);
    stopRain();updateGuide(true);
  }
  function sunshine(){
    if(page!=='garden')return;
    audio.unlock();audio.cue(71,'felt');stopRain();
    goal=selected===2?20:380;updateGuide(true);
  }
  function stopRain(){rainHeld=false;rainUntil=0;}
  function startRain(){
    audio.unlock();goal=blossoms[selected].x;rainUntil=time+1.12;updateGuide(true);
  }
  function garden(returning){
    setPage('garden','窗台 · 三盆花','balcony');
    if(returning)goal=blossoms[selected].x;
    flowerSpots.length=0;
    blossoms.forEach((flower,i)=>{
      const pot=spot('照顾'+flower.name,flower.x-53,287,106,161,()=>target(i));
      pot.addEventListener('keydown',event=>{
        if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
        event.preventDefault();
        const next=(i+(event.key==='ArrowLeft'?-1:1)+blossoms.length)%blossoms.length;
        target(next);flowerSpots[next].focus();
      });
      flowerSpots.push(pot);
    });
    announceSelection();
    cloudSpot=spot('拖云选花，或按住下雨',cloud-83,115,166,100,e=>{if(e.detail===0)startRain();});
    let pointer;
    gesture(cloudSpot,p=>{
      audio.unlock();pointer={from:p.x,cloud:cloud,at:time,drag:false};lift=pointer;
    },p=>{
      if(!pointer)return;
      if(Math.abs(p.x-pointer.from)>10){
        pointer.drag=true;rainHeld=false;rainUntil=0;cloud=goal=clamp(pointer.cloud+p.x-pointer.from,20,380);
      }
    },()=>{
      if(pointer&&!pointer.drag&&time-pointer.at<.27)startRain();
      else if(pointer&&pointer.drag){
        const closest=blossoms.reduce((a,b)=>Math.abs(a.x-cloud)<Math.abs(b.x-cloud)?a:b);
        if(Math.abs(closest.x-cloud)<29){selected=blossoms.indexOf(closest);announceSelection();goal=closest.x;}
        audio.cue(66,'felt');
      }
      pointer=null;lift=null;rainHeld=false;updateGuide(true);
    },()=>{pointer=null;lift=null;rainHeld=false;});
    buttonRain=button('按住下雨',e=>{if(e.detail===0||!window.PointerEvent)startRain();});
    buttonRain.id='water';
    let rainStart;
    gesture(buttonRain,()=>{audio.unlock();goal=blossoms[selected].x;rainStart=time;rainHeld=true;},()=>{},()=>{
      rainHeld=false;if(time-rainStart<.26)startRain();
    },()=>{rainHeld=false;});
    button('给它晒晒太阳',sunshine,true);
    button('捧起这朵花',()=>pick(selected)).id='pick';updateGuide(true);
  }
  function updateGuide(force){
    if(page!=='garden')return;
    const plant=plants[selected], flower=blossoms[selected], under=Math.abs(flower.x-cloud)<68;
    if(buttonRain){buttonRain.hidden=plant.growth>=1;id('pick').hidden=plant.growth<1;}
    let key,hint;
    if(plant.growth>=1){key='open';hint='花开了。点「捧起这朵花」，看看花心里藏着谁。';}
    else if(plant.wet>1.04||plant.wilt>.35){key='wilt';hint='叶子有些低了。把云移开，晒一会儿，它会抬起头。';}
    else if(plant.wet<.19){key='dry';hint='把云拉到这盆上方，按住下雨。也可以轻点花盆选中它。';}
    else if(under){key='shade';hint='土湿了。把云拉开，让阳光照到叶子上。';}
    else{key='sun';hint='阳光到了。看叶子朝光转，花苞会慢慢打开。';}
    id('actions').querySelector('.quiet').hidden=plant.growth>=1;
    if(!force&&guideKey===selected+key)return;
    words(flower.pot+' · '+flower.name,hint);guideKey=selected+key;
  }
  function waterStep(dt){
    if(lift&&!lift.drag&&time-lift.at>.25)rainHeld=true;
    const active=rainHeld||time<rainUntil;
    const wateringPlant=blossoms.findIndex(f=>Math.abs(f.x-cloud)<37);
    cloud+=(goal-cloud)*(1-Math.exp(-dt*8.5));
    charge+=(Number(active)-charge)*(1-Math.exp(-dt*10));
    if(cloudSpot)position(cloudSpot,cloud-83,115,166,100);
    if(active){
      emit+=dt*19;
      while(emit>=1){
        emit--;drops.push({x:cloud+(Math.random()-.5)*57,y:178,velocity:65+Math.random()*28,plant:wateringPlant});
      }
    }
    drops=drops.filter(drop=>{
      drop.velocity+=dt*615;drop.y+=dt*drop.velocity;
      if(drop.y<Y)return true;
      if(drop.plant>=0){
        const plant=plants[drop.plant];
        if(plant.growth<1)plant.wet=Math.min(1.48,plant.wet+.0225);
        plant.ring=time;if(time-lastDrop>.33){audio.cue(64+drop.plant*3);lastDrop=time;}
      }
      return false;
    });
    plants.forEach((plant,i)=>{
      if(plant.growth>=1)return;
      const lit=Math.abs(blossoms[i].x-cloud)>=68;
      if(lit)plant.wet=Math.max(0,plant.wet-dt*(plant.wet>.98 ? .31:.052));
      const stressed=plant.wet>1.04;
      plant.wilt=clamp(plant.wilt+dt*(stressed ? .49:lit?-.62:0),0,1);
      if(plant.wilt>.32)plant.wasWilted=true;
      if(plant.wasWilted&&lit&&plant.wilt<.08)plant.recovered=true;
      if(lit&&plant.wet>.1&&!stressed&&plant.wilt<.2){
        plant.light+=dt;plant.growth=Math.min(1,plant.growth+dt*(.225+i*.013));
        if(plant.growth>=1)audio.cue(80+i*2,'felt');
      }
    });
    updateGuide(false);
  }
  function pick(i){
    if(page!=='garden'||plants[i].growth<1)return;
    audio.unlock();audio.cue(76,'felt');stopRain();lift=null;drops=[];
    chosen=i;noteTaps=[];lastPetal=0;touchedAt=-10;spiritSeen=false;
    setPage('pluck',blossoms[i].name+' · 离开花盆','balcony');words('','');
    if(reduce.matches)openPalm();
  }
  function openPalm(){
    setPage('palm',blossoms[chosen].name+' · 掌心','palm');
    words('在手心里，再待一会儿。','轻碰花瓣，给它两三声。也可以向上轻送，让风接住它。');
    const touch=spot('轻碰花瓣或往上送给风',93,266,220,142,e=>{if(e.detail===0)petal();});
    let from;
    gesture(touch,p=>{audio.unlock();from=p.y;},()=>{},p=>{
      if(p.y<from-28)send();else petal();
    },()=>{});
    button('碰一碰花瓣',petal,true);button('送给风',send);
  }
  function petal(){
    audio.unlock();touchedAt=time;
    const first=!spiritSeen;spiritSeen=true;
    const count=noteTaps.length;
    if(count<3){
      const stamp=performance.now();
      const offset=count?noteTaps[count-1].offset+clamp((stamp-lastPetal)/1000,.14,1.65):0;
      noteTaps.push({midi:audio.pitch(chosen,count),offset:offset});lastPetal=stamp;
      id('hint').textContent=count===2?'这三声会跟着它飞走。':'它记下了你碰的这一声。';
    }
    if(first){
      const reply=['它从花心探出头，像一小粒晒暖的糖。','它把卷着的花瓣掀开一点，朝你眨了下眼。','它晃了晃铃身，回了你轻轻一声。'][chosen];
      words(cinema.spiritNames[chosen]+'，醒了。',reply);
    }
    audio.petal(chosen,count);
  }
  function send(){
    if(page!=='palm')return;
    audio.unlock();setPage('release','掌心 · 起风了','palm');
    words('','');audio.cue(67,'wood');
    if(reduce.matches)fly();
  }
  function fly(){
    setPage('flight',blossoms[chosen].place,'sky');words('','');audio.play(chosen,noteTaps);letterComplete=false;
    button('跳到来信',letter,true);
    if(reduce.matches)letter();
  }
  function letter(){
    const flower=blossoms[chosen];setPage('letter',flower.name+' · 写给窗边的你','sky');
    id('words').classList.add('letter');id('words').scrollTop=0;letterComplete=false;
    const extra=plants[chosen].recovered?'我低着头的时候，先看见你的手把云拉开，后来才看见太阳。\n\n':'';
    words(flower.title,extra+flower.first);
    button('读完这封信',showLast);button('回窗台',back,true);
  }
  function showLast(){
    if(chosen!==2||muted||!audio.available){finishLetter();return;}
    audio.unlock();audio.recall(chosen,noteTaps);
    id('actions').firstChild.disabled=true;
    const shownAt=entered;
    setTimeout(()=>{if(page==='letter'&&entered===shownAt)finishLetter();},1050);
  }
  function finishLetter(){
    if(letterComplete)return;
    letterComplete=true;
    id('hint').textContent=blossoms[chosen].last;id('words').scrollTop=0;
    id('actions').textContent='';
    button('重看花瓣飞行',()=>{audio.unlock();fly();},true);
    button('回窗台',back);
    const credit=document.createElement('a');
    credit.href='https://github.com/w7jzgwsmz2-dot';
    credit.textContent='大Z 的作品集 ↗';
    credit.target='_blank';credit.rel='noopener noreferrer';
    id('actions').appendChild(credit);
  }
  function back(){
    audio.stop();plants[chosen]=newPlant();selected=chosen;garden(true);
  }
  function update(dt){
    time+=dt;
    if(page==='window'&&autoOpen){
      open=Math.min(1,open+dt*1.6);
      if(open>=1){audio.cue(69,'wood');garden(false);}
    }else if(page==='garden')waterStep(dt);
    else if(page==='pluck'&&time-entered>.59)openPalm();
    else if(page==='release'&&time-entered>.95)fly();
    else if(page==='flight'&&time-entered>=cinema.duration)letter();
  }
  function render(){
    g.setTransform(canvas.width/400,0,0,canvas.height/600,0,0);
    g.clearRect(0,0,400,600);
    const t=reduce.matches?0:time,age=time-entered;
    if(page==='garden'||page==='window'||page==='pluck'){
      positions.forEach((p,i)=>{
        const isLit=Math.abs(p[0]-cloud)>=68;
        if(isLit&&open>.4)art.sunlight(g,p[0],Y,.76);
        art.pot(g,p[0],p[1],i,plants[i].wet,page==='garden'&&selected===i);
        const plant=plants[i];
        if(page==='pluck'&&i===chosen){
          const f=smooth(age/.6);
          art.plant(g,p[0],p[1]-1,{growth:.39,wilt:0},i,t);
          art.flower(g,p[0]+(199-p[0])*f,Y-97-95*f,1+f*.48,i,1,f*.22,true);
        }else art.plant(g,p[0],p[1]-1,plant,i,t);
        if(isLit&&plants[i].growth>0&&plants[i].growth<1&&!reduce.matches)art.glimmer(g,p[0],Y-40,t);
        const ring=time-plants[i].ring;
        if(ring<.42){g.beginPath();g.ellipse(p[0],Y,4+ring*48,1+ring*6,0,0,7);g.strokeStyle='rgba(227,245,221,'+(.72-ring)+')';g.lineWidth=1.3;g.stroke();}
      });
      if(open>.11){
        const entrance=smooth((open-.11)/.89),y=146-146*(1-entrance);
        art.rope(g,cloud,y);art.cloud(g,cloud,y,t,charge);
      }
      drops.forEach(drop=>{art.line(g,[[drop.x,drop.y-5],[drop.x+.25,drop.y]],'#e7faf1',1.8);});
      if(page==='window')art.windowSash(g,open);
    }else if(page==='palm'||page==='release'){
      const leaving=page==='release'?age/.61:0;
      cinema.palm(g,chosen,time-touchedAt,spiritSeen,reduce.matches,leaving);
      if(page==='release'&&!reduce.matches)art.wind(g,200,285,age);
    }else{
      const rest=page==='letter';
      cinema.flight(g,chosen,rest||reduce.matches?cinema.duration:age,rest,reduce.matches);
    }
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    const ratio=Math.min(1.6,window.devicePixelRatio||1);
    canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));render();
  }
  function loop(stamp){
    frame=0;if(document.hidden)return;
    if(previous===null||stamp-previous>=25){
      update(previous===null?0:Math.min(.06,(stamp-previous)/1000));previous=stamp;render();
    }
    frame=requestAnimationFrame(loop);
  }
  function resume(){if(!frame&&!document.hidden){previous=null;frame=requestAnimationFrame(loop);}}
  id('sound').hidden=!audio.available;
  id('sound').onclick=()=>{muted=!muted;audio.mute(muted);id('sound').textContent=muted?'声音关':'声音开';id('sound').setAttribute('aria-pressed',String(!muted));if(!muted)audio.cue(69,'felt');};
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopRain();lift=null;audio.stop();cancelAnimationFrame(frame);frame=0;}else resume();
  });
  window.addEventListener('resize',resize);resize();resume();
  window.addEventListener('load',()=>{
    const palm=new Image();palm.src=images.palm;
    cinema.preload();
  });
}());
