window.FlowerArt=(function(){
'use strict';
  function mix(a, b, amount) {
    return 'rgb(' + a.map((value, i) => Math.round(value + (b[i] - value) * amount)).join(',') + ')';
  }

  function radial(g, x, y, outer, inside, edge) {
    const gradient = g.createRadialGradient(x, y, 0, x, y, outer);
    gradient.addColorStop(0, inside);
    gradient.addColorStop(1, edge);
    return gradient;
  }

  function line(g, points, color, width) {
    g.beginPath();
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }

  function polygon(g, points, fill) {
    g.beginPath();
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }

  function oval(g, x, y, a, b, fill) {
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
  }

  const grainTile = document.createElement('canvas');
  const patterns = new WeakMap();
  grainTile.width = grainTile.height = 150;
  const grainCtx = grainTile.getContext('2d');
  if (grainCtx) {
    const pixels = grainCtx.createImageData(150, 150);
    let seed = 51;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed & 255;
      const value = j < 148 ? 252 : 25;
      pixels.data[i] = value;
      pixels.data[i + 1] = value;
      pixels.data[i + 2] = value;
      pixels.data[i + 3] = j % 24;
    }
    grainCtx.putImageData(pixels, 0, 0);
  }

  function grain(g, alpha, bounds) {
    if (!grainCtx) return;
    g.save();
    g.globalAlpha = alpha;
    if (!patterns.has(g)) patterns.set(g, g.createPattern(grainTile, 'repeat'));
    g.fillStyle = patterns.get(g);
    g.fillRect(bounds[0], bounds[1], bounds[2], bounds[3]);
    g.restore();
  }

  function outline(g) {
    g.beginPath();
    g.moveTo(-176,188);
    g.bezierCurveTo(-194,163,-178,128,-148,121);
    g.bezierCurveTo(-155,79,-113,55,-86,68);
    g.bezierCurveTo(-61,66,-59,42,-30,45);
    g.bezierCurveTo(1,33,27,60,34,80);
    g.bezierCurveTo(63,64,88,69,102,94);
    g.bezierCurveTo(144,87,170,121,164,148);
    g.bezierCurveTo(201,156,197,202,167,217);
    g.bezierCurveTo(126,239,88,216,50,226);
    g.bezierCurveTo(10,239,-9,224,-34,231);
    g.bezierCurveTo(-67,245,-78,231,-100,230);
    g.bezierCurveTo(-145,228,-174,222,-176,188);
    g.closePath();
  }

  function wool(g, warmth) {
    g.save();
    g.shadowColor = 'rgba(65,93,79,.34)';
    g.shadowOffsetX = -4;
    g.shadowOffsetY = 16;
    g.shadowBlur = 25;
    outline(g);
    const body = g.createLinearGradient(0, 42, 0, 235);
    body.addColorStop(0, mix([247,248,231],[255,248,222],warmth));
    body.addColorStop(.58, mix([224,236,220],[250,225,182],warmth));
    body.addColorStop(1, mix([160,192,178],[212,184,142],warmth));
    g.fillStyle = body;
    g.fill();
    g.shadowColor = 'transparent';
    g.clip();
    const puffs = [[-118,135,77,.50],[-57,113,77,.48],[-18,89,80,.63],[54,118,70,.68],[110,141,70,.48],[149,181,54,.37]];
    for (const puff of puffs) {
      g.fillStyle = radial(g,puff[0],puff[1],puff[2],'rgba(255,252,227,' + puff[3] + ')','rgba(255,250,224,0)');
      g.fillRect(-201,35,405,211);
    }
    g.fillStyle = radial(g,8,259,111,'rgba(105,151,143,.22)','rgba(113,153,143,0)');
    g.fillRect(-201,35,405,211);
    grain(g, .93, [-205,34,410,217]);
    g.restore();
    outline(g);
    g.strokeStyle = 'rgba(255,248,217,' + (.34 + warmth * .43) + ')';
    g.lineWidth = 2;
    g.stroke();
  }

  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  const cloudTile=document.createElement('canvas');
  cloudTile.width=550;cloudTile.height=370;
  const tile=cloudTile.getContext('2d');
  if(tile){tile.scale(1.25,1.25);tile.translate(220,0);wool(tile,.69);}
  function fill(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function gradient(g,x,y,x2,y2,stops){
    const color=g.createLinearGradient(x,y,x2,y2);
    stops.forEach(pair=>color.addColorStop(pair[0],pair[1]));
    return color;
  }
  function windowSash(g,open){
    if(open>=1)return;
    [-1,1].forEach(sign=>{
      const w=196*Math.cos(open*1.55);
      const edge=sign<0?0:400;
      const end=edge-sign*w, offset=52*Math.sin(open*1.4);
      polygon(g,[[edge,1],[end,7+offset],[end,541-offset*.75],[edge,555]],'rgba(209,231,213,.22)');
      const frame='#799182',light='#ddd2b1';
      const outline=[[edge,1],[end,7+offset],[end,541-offset*.75],[edge,555],[edge,1]];
      line(g,outline,frame,7);line(g,outline,light,2);
      line(g,[[edge,230],[end,235+offset*.19]],frame,5);
      line(g,[[end+sign*12,301],[end+sign*12,329]],'#ad9464',5);
    });
  }
  function cloud(g,x,y,t,pressure){
    const move=Math.sin(t*1.4)*.027;
    g.save();g.translate(x,y);
    g.rotate(move);g.scale(1+pressure*.08,1-pressure*.16);
    if(tile)g.drawImage(cloudTile,-84,-30,168,113);
    g.restore();
    g.save();g.translate(x-1,y-16);g.rotate(.13+move);
    fill(g,'#9a693d',-5,-12,11,35);fill(g,'#c69d68',-5,-12,8,33);
    line(g,[[-5,1],[7,2]],'#6d6954',2.3);line(g,[[-3,-8],[-2,20]],'#eece95',1);g.restore();
  }
  function rope(g,x,y){
    g.beginPath();g.moveTo(-10,95);g.quadraticCurveTo(x,133,412,97);
    g.strokeStyle='#56705f';g.lineWidth=2.5;g.stroke();
    line(g,[[x,113],[x,y-24]],'#8e926d',1.5);
    line(g,[[26,104],[29,123],[17,137],[45,137],[30,124]],'#8b9071',1.4);
  }
  function pot(g,x,y,i,wet,selected){
    const colors=[['#a88762','#dfbd86','#b99562'],['#935b46','#cf9276','#a05e48'],['#4f7684','#8cabb0','#5f8393']][i];
    oval(g,x+8,y+46,44,8,'rgba(54,64,50,.26)');
    const body=gradient(g,x-43,y,x+48,y+25,[[0,colors[0]],[.48,colors[1]],[1,colors[2]]]);
    g.beginPath();g.moveTo(x-45,y);g.quadraticCurveTo(x-43,y+29,x-27,y+45);g.quadraticCurveTo(x,y+53,x+30,y+44);g.quadraticCurveTo(x+44,y+28,x+45,y);g.closePath();
    g.fillStyle=body;g.fill();g.save();g.clip();grain(g,.75,[x-47,y-4,95,57]);g.restore();
    oval(g,x,y,46,12,colors[1]);oval(g,x,y,40,8,wet>.85?'#5c553e':'#73624a');
    for(let j=0;j<13;j++)oval(g,x+(j*21%69)-34,y+(j*7%9)-4,1.4,.65,wet>.85?'#9b926b':'#ac936f');
    g.beginPath();g.ellipse(x,y,45,11,0,0,Math.PI);g.strokeStyle=colors[0];g.lineWidth=2;g.stroke();
    if(selected){line(g,[[x-12,y+54],[x+12,y+54]],'rgba(255,244,186,.92)',2.4);}
  }
  function leaf(g,x,y,angle,scale){
    if(scale<=0)return;
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-14,-9,-10,-22,0,-24);
    g.bezierCurveTo(11,-18,10,-8,0,0);
    g.fillStyle=gradient(g,-9,-18,9,0,[[0,'#97ae77'],[1,'#547c64']]);g.fill();
    line(g,[[0,0],[1,-19]],'#b6c494',1);g.restore();
  }
  function flower(g,x,y,scale,i,opening,t,stem){
    if(scale<=.001)return;
    g.save();g.translate(x,y);g.rotate(t);g.scale(scale,scale);
    if(stem){line(g,[[0,4],[4,19],[-4,37]],'#5a805c',2.25);leaf(g,3,18,1.15,.56);}
    oval(g,0,0,3.5,5.5,'#718c62');
    if(i===2){
      for(let j=0;j<3;j++){
        const xx=(j-1)*11*opening,yy= j===1?-7:0;
        line(g,[[0,-7],[xx,yy]],'#77958b',1.6);
        g.save();g.translate(xx,yy);g.rotate((j-1)*.41);
        g.beginPath();g.moveTo(-2,-7);g.bezierCurveTo(-9,-5,-5,2,-9,8);
        g.quadraticCurveTo(-8,13,-3,9);g.quadraticCurveTo(0,15,4,9);g.quadraticCurveTo(8,11,10,8);
        g.bezierCurveTo(6,6,8,-6,0,-8);g.fillStyle=gradient(g,-8,-8,8,12,[[0,'#d4e7ed'],[.62,'#7ea6c8'],[1,'#5f799e']]);g.fill();
        g.restore();
      }
    }else{
      const count=i===0?11:5;
      for(let j=0;j<count;j++){
        const length=(i===0?17:21)+j%3;
        g.save();g.rotate(j*Math.PI*2/count*opening);g.scale(.35+opening*.65,1);
        g.beginPath();g.moveTo(0,1);
        g.bezierCurveTo(i===0?-6:-14,-4,i===0?-7:-19,-length,0,-length);
        g.bezierCurveTo(i===0?7:20,-length,i===0?6:15,-4,0,1);
        g.fillStyle=gradient(g,-5,-length,2,0,[[0,i===0?'#fff7dd':'#f6ba9c'],[.54,i===0?'#f9e9bc':'#e38e76'],[1,i===0?'#dcbf83':'#a76057']]);g.fill();
        g.save();g.clip();
        grain(g,.53,[-23,-length-3,46,length+6]);
        const vein=i===0?'rgba(183,137,82,.38)':'rgba(151,73,64,.46)';
        for(let v=-1;v<2;v++){g.beginPath();g.moveTo(0,-2);g.quadraticCurveTo(v*2,-length*.4,v*(i===0?2.5:6),-length*.82);g.strokeStyle=vein;g.lineWidth=.45;g.stroke();}
        g.restore();g.restore();
      }
      oval(g,0,0,5*opening+.7,4.5*opening+.7,i===0?'#c69348':'#684843');
      for(let j=0;j<9;j++){const a=j*2.4;oval(g,Math.cos(a)*3*opening,Math.sin(a)*2.7*opening,.69,.65,i===0?'#ffdb7a':'#c89a79');}
    }
    g.restore();
  }
  function plant(g,x,y,item,i,t){
    const amount=item.growth;
    const h=12+83*smooth(amount),sway=Math.sin(t*1.32+i*1.47)*(1+amount*3);
    const bend=(i-1)*5+sway+25*item.wilt;
    const top=y-h*(1-.29*item.wilt);
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+bend*.18,y-h*.68,x+bend,top);
    g.strokeStyle=item.wilt>.5?'#939160':'#668b66';g.lineWidth=1.9+amount;g.stroke();
    leaf(g,x+bend*.22,y-h*.31,-1.05-item.wilt*.5,.26+.7*smooth(amount/.5));
    leaf(g,x+bend*.56,y-h*.59,1+item.wilt*.55,.67*smooth((amount-.18)/.43));
    if(amount>.40)flower(g,x+bend,top,.96*smooth((amount-.39)/.38),i,smooth((amount-.66)/.34),sway*.04+item.wilt*.65,false);
  }
  function sunlight(g,x,y,intensity){
    const light=gradient(g,391,43,x,y,[[0,'rgba(255,231,156,0)'],[.64,'rgba(255,240,162,'+(.13*intensity)+')'],[1,'rgba(255,228,140,'+(.28*intensity)+')']]);
    polygon(g,[[373,36],[400,89],[x+27,y+16],[x-35,y+12]],light);
    oval(g,x,y+4,31,6,'rgba(255,238,153,'+(intensity*.22)+')');
  }
  function glimmer(g,x,y,t){
    for(let i=0;i<10;i++){
      const f=(i*.17+t*.16)%1;
      oval(g,x-45+i*10+Math.sin(t*1.2+i)*10,y-f*62,1.25,1.25,'rgba(255,238,159,'+(Math.sin(f*Math.PI)*.76)+')');
    }
  }
  function wind(g,x,y,t){
    const start=(t*63)%460-55;
    g.save();g.globalAlpha=.45;
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(start-30*i,y+i*15);
      g.bezierCurveTo(start+28,y-11+i*15,start+58,y+9+i*15,start+101,y-4+i*15);
      g.strokeStyle='#fff6d8';g.lineWidth=1;g.stroke();
    }
    g.restore();
  }
  return {clamp:clamp,smooth:smooth,oval:oval,line:line,windowSash:windowSash,cloud:cloud,rope:rope,pot:pot,plant:plant,flower:flower,sunlight:sunlight,glimmer:glimmer,wind:wind};
}());
