window.PetalCinema=(function(){
  'use strict';
  const art=window.FlowerArt;
  const clamp=art.clamp,ease=art.smooth;
  const duration=12;
  const destinations=['roofs','ridge','oldwindow'];
  const spiritNames=['晒晒','卷卷','铃铃'];
  const palettes=[
    ['#fff9d7','#ebc779','#9d7446','#fff1a3'],
    ['#ffe0cb','#dc8d80','#894b53','#ffdec1'],
    ['#e1f4f2','#8baed4','#4e678b','#d4eeff']
  ];
  const loaded={};
  function load(name){
    if(!loaded[name]){const im=new Image();im.src='./img/'+name+'.jpg';loaded[name]=im;}
    return loaded[name];
  }
  function preload(){['sky','wind'].concat(destinations).forEach(load);}
  function pickedLight(g,x,y,r,color){
    const fade=g.createRadialGradient(x,y,0,x,y,r);
    fade.addColorStop(0,color);fade.addColorStop(1,'transparent');
    g.fillStyle=fade;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function path(g,fill,draw){
    g.beginPath();draw(g);g.closePath();g.fillStyle=fill;g.fill();
  }
  function petal(g,x,y,size,i,turn,unfold){
    g.save();g.translate(x,y);g.rotate(turn);
    const width=.40+unfold*.60;g.scale(size*width,size);
    const colors=palettes[i],dye=g.createLinearGradient(-8,-17,8,17);
    dye.addColorStop(0,colors[0]);dye.addColorStop(.54,colors[1]);dye.addColorStop(1,colors[2]);
    path(g,dye,q=>{
      q.moveTo(2,18);q.bezierCurveTo(-9,13,-19,-2,-11,-13);
      q.bezierCurveTo(-6,-21,1,-17,3,-13);
      q.bezierCurveTo(11,-23,19,-16,17,-5);
      q.bezierCurveTo(16,4,11,12,2,18);
    });
    for(let j=-1;j<=1;j++){
      g.beginPath();g.moveTo(2,15);
      g.quadraticCurveTo(5+j*5,-1,3+j*9,-13);
      g.strokeStyle='rgba(252,245,220,.57)';g.lineWidth=.8;g.stroke();
    }
    g.restore();
  }
  function eyes(g,blink,i){
    const shade=palettes[i][2];
    if(blink){
      [-4,4].forEach(x=>{g.beginPath();g.arc(x,1,2,Math.PI,2*Math.PI);g.strokeStyle=shade;g.lineWidth=1;g.stroke();});
    }else [-4,4].forEach(x=>{art.oval(g,x,0,1.3,1.7,shade);art.oval(g,x-.27,-.67,.26,.27,'#fff9e6');});
    art.oval(g,-7,3,1.7,.82,'#ecaf96');art.oval(g,7,3,1.7,.82,'#ecaf96');
    g.beginPath();g.arc(0,2,1.7,.12,Math.PI-.12);g.strokeStyle=shade;g.lineWidth=.77;g.stroke();
  }
  function spirit(g,x,y,i,size,age,quiet){
    const c=palettes[i],blink=quiet||Math.floor(age*3.2)%10===8;
    const wing=quiet?0:Math.sin(age*10);
    g.save();g.translate(x,y);g.scale(size,size);
    pickedLight(g,0,0,35,i===2?'rgba(181,220,255,.48)':'rgba(255,229,166,.5)');
    // The same little face reads in silhouette as a sun, a folded cloak or a bell.
    if(i===0){
      for(let k=0;k<7;k++){
        const a=k*.898;g.save();g.rotate(a);
        art.oval(g,0,-11.5,4.8,5.4,k%2?c[0]:'#fff4cb');g.restore();
      }
      art.oval(g,0,0,10.9,10.6,c[1]);art.oval(g,0,-1,9.1,8.7,c[0]);
      for(let i=-1;i<2;i+=2){g.save();g.rotate(i*(.55+wing*.25));art.oval(g,i*15,7,6.7,2.8,'rgba(255,237,175,.78)');g.restore();}
    }else if(i===1){
      path(g,c[1],q=>{q.moveTo(-15,13);q.quadraticCurveTo(-6,2,-9,-4);q.bezierCurveTo(-22,-22,-4,-24,2,-13);q.bezierCurveTo(7,-28,23,-21,15,-5);q.quadraticCurveTo(18,4,16,13);q.quadraticCurveTo(1,19,-15,13);});
      art.oval(g,1,-1,10,9,c[0]);
      g.save();g.rotate(-.27-wing*.08);path(g,'#f2ba9b',q=>{q.moveTo(-13,4);q.bezierCurveTo(-20,5,-20,21,-12,19);q.quadraticCurveTo(-2,17,8,13);q.quadraticCurveTo(-6,14,-13,4);});g.restore();
      art.line(g,[[4,-15],[7,-22],[12,-22]],'#759478',1.8);
    }else{
      path(g,c[1],q=>{q.moveTo(-15,8);q.bezierCurveTo(-8,0,-14,-15,0,-15);q.bezierCurveTo(14,-15,8,0,15,8);q.quadraticCurveTo(11,15,5,10);q.quadraticCurveTo(0,16,-5,10);q.quadraticCurveTo(-11,15,-15,8);});
      art.oval(g,0,0,9.3,8.4,c[0]);
      art.line(g,[[0,-14],[0,-21],[-5,-23]],'#7faca6',1.7);
      art.oval(g,0,14,2.6,2.7,'#dfc587');
      [-1,1].forEach(side=>{g.save();g.rotate(side*(.52+wing*.20));art.oval(g,side*15,4,6.6,3.5,'rgba(204,234,247,.75)');g.restore();});
    }
    eyes(g,blink,i);g.restore();
  }
  function finger(g,x,y,touch){
    g.save();g.translate(x,y);g.rotate(-.65);
    const tone=g.createLinearGradient(0,-19,0,28);
    tone.addColorStop(0,'#f5d6bc');tone.addColorStop(.64,'#dba483');tone.addColorStop(1,'#ab785d');
    path(g,tone,q=>{
      q.moveTo(4,-8);q.bezierCurveTo(-6,-5,-8,2,-3,6);
      q.quadraticCurveTo(1,9,13,6);q.lineTo(44,1);
      q.bezierCurveTo(37,12,36,22,49,28);q.bezierCurveTo(74,40,98,30,129,31);
      q.lineTo(170,-24);q.bezierCurveTo(123,-29,98,-31,78,-23);
      q.bezierCurveTo(67,-21,45,-19,30,-13);q.quadraticCurveTo(13,-9,4,-8);
    });
    path(g,'#f5c6ad',q=>{q.moveTo(0,-4);q.quadraticCurveTo(7,-9,16,-8);q.quadraticCurveTo(18,-3,15,1);q.quadraticCurveTo(2,4,0,-4);});
    art.line(g,[[24,-8],[34,-11],[37,-8]],'rgba(164,105,83,.38)',.9);
    art.line(g,[[45,1],[52,2],[59,8]],'rgba(149,102,81,.31)',1.1);
    const cloth=g.createLinearGradient(108,-18,168,41);
    cloth.addColorStop(0,'#a9bcab');cloth.addColorStop(.4,'#769388');cloth.addColorStop(1,'#4c7471');
    path(g,cloth,q=>{q.moveTo(123,-32);q.quadraticCurveTo(111,1,99,36);q.lineTo(183,52);q.lineTo(196,-30);});
    g.save();g.clip();
    for(let i=0;i<22;i++){
      const xx=106+i*3.5;
      g.beginPath();g.moveTo(xx,-32);g.bezierCurveTo(xx+4,-7,xx-11,19,xx-15,47);
      g.strokeStyle=i%4===0?'rgba(55,92,86,.44)':'rgba(222,224,196,.20)';g.lineWidth=i%4===0?1.1:.45;g.stroke();
    }
    g.restore();
    art.line(g,[[122,-31],[114,-7],[106,14],[99,36]],'#b5c9b1',2);
    g.restore();
    if(touch>.9)pickedLight(g,x,y,14,'rgba(255,236,174,.35)');
  }
  function palm(g,i,age,seen,quiet,leaving){
    const time=Number.isFinite(age)?age:9;
    const contact=quiet?0:ease(time/.19)*(1-ease((time-.28)/.33));
    const fly=ease(leaving||0);
    const x=199+contact*3+fly*34,y=354+contact*2-fly*197;
    if(fly<.99){
      art.oval(g,205+fly*25,369-fly*164,19*(1-fly)+2,5*(1-fly)+1,'rgba(105,65,47,'+(.25*(1-fly))+')');
      art.flower(g,x,y,2.35-fly*.7-contact*.08,i,i===1 ? .85:1,contact*.22+fly*.7,true);
    }
    if(contact>.008)finger(g,x+120*(1-contact)+9,y-12-41*(1-contact),contact);
    if(seen){
      const emerge=quiet?1:ease((time-.26)/.72);
      if(emerge>0){
        const elapsed=Math.max(0,time-.26);
        const curl=quiet?0:Math.sin(emerge*Math.PI);
        const bounce=quiet?0:Math.sin(elapsed*(i===2?9:3.8))*Math.exp(-elapsed*1.2);
        const targetX=x+58*emerge+(i===0?20:7)*curl;
        const targetY=y-61*emerge+(i===2?10:4)*bounce;
        const arrival=quiet?0:Math.sin(time*7)*Math.exp(-Math.max(0,time-.32)*2.1);
        g.save();g.globalAlpha=(1-fly*.92)*emerge;
        spirit(g,targetX,targetY,i,.35+.65*emerge+arrival*.12,time,quiet);
        if(!quiet)for(let n=0;n<5;n++){
          const f=(time*.84+n*.18)%1;
          art.oval(g,x+f*47,y-17-f*43+Math.sin(n*7)*7,1+f,1+f,'rgba(255,245,192,'+Math.sin(f*Math.PI)*.65+')');
        }
        g.restore();
      }
    }
  }
  function cover(g,name,zoom,x,y,alpha){
    const im=load(name);
    if(!im.complete||!im.naturalWidth)return;
    const w=400*zoom,h=600*zoom;
    g.save();g.globalAlpha=alpha;
    g.drawImage(im,(400-w)/2+x,(600-h)/2+y,w,h);
    g.restore();
  }
  function air(g,i,t,alpha){
    g.save();g.globalAlpha=alpha;
    for(let j=0;j<12;j++){
      const f=(t*(.07+j%4*.022)+j*.193)%1;
      const sx=415-f*452,sy=68+(j*53)%452+Math.sin(t*.75+j)*17;
      const k=.14+(j%3)*.08;
      if(j%4===0)petal(g,sx,sy,k,i,t*.4+j,.74);
      else art.oval(g,sx,sy,.88+j%3*.36,.78+j%3*.21,'rgba(255,248,211,'+Math.sin(f*Math.PI)*.7+')');
    }
    g.restore();
  }
  function flight(g,index,time,rest,quiet){
    const t=clamp(time,0,duration);
    const dest=destinations[index];
    const weather=ease((t-2.2)/1.1),ending=ease((t-6.25)/1.35);
    const starter=ease(t/3.35),landing=ease((t-7)/4.6);
    // Near window frame gives way to open air, then the destination gains depth.
    if(ending<1){
      cover(g,'sky',1.17+starter*.52,-20*starter,38-37*starter,1);
      if(weather>0)cover(g,'wind',1.18+weather*.13,(-1+ease((t-3)/4)*2)*20,45-42*ease((t-3)/4),weather);
    }
    if(ending>0)cover(g,dest,1.23-.23*landing,(index-1)*9*(1-landing),46*(1-landing),ending);
    if(!quiet){
      air(g,index,t,rest ? .31:.85);
      const flightX=175+Math.sin(t*.97)*64+Math.sin(t*.39)*45;
      const flightY=290-Math.sin(t*.52)*68+t*2;
      const settleX=[258,175,244][index],settleY=[219,202,205][index];
      const x=flightX+(settleX-flightX)*landing;
      const y=flightY+(settleY-flightY)*landing;
      const angle=Math.sin(t*2.14)*(.63-.28*landing)+t*.46;
      const spread=index===1 ? .33+.67*ease((t-7.6)/2.4):.60+.30*Math.sin(t*1.7);
      if(index===0&&ending>.4)pickedLight(g,262,238,113,'rgba(255,221,136,'+(.20*ending)+')');
      if(index===2&&ending>.34)pickedLight(g,258,216,82,'rgba(255,218,153,'+(.22*ending)+')');
      pickedLight(g,x,y,42,'rgba(255,239,191,.30)');
      petal(g,x,y,1.34-.32*landing,index,angle,spread);
    }else petal(g,[258,175,244][index],208,.9,index,.35,1);
    const tint=g.createLinearGradient(0,0,0,600);
    tint.addColorStop(0,'rgba(25,42,37,.24)');tint.addColorStop(.20,'transparent');
    tint.addColorStop(.59,'transparent');tint.addColorStop(1,rest?'rgba(22,37,32,.60)':'rgba(22,37,32,.20)');
    g.fillStyle=tint;g.fillRect(0,0,400,600);
  }
  return {preload:preload,palm:palm,flight:flight,duration:duration,spiritNames:spiritNames};
}());
