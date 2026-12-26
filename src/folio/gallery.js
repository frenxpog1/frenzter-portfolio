export function draw(c,key,t,x,y,wing){
  c.setTransform(c.canvas.width/1000,0,0,c.canvas.height/645,0,0);
  const fill=(color)=>{c.fillStyle=color;c.fillRect(0,0,1000,645)};
  const label=(text,font,px,py,color='white')=>{
    c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(text,px,py);
  };
  function gradient(a,b){
    const g=c.createLinearGradient(100,0,780,645);
    g.addColorStop(0,a);g.addColorStop(1,b);fill(g);
  }
  if(key==='likoliko'){
    gradient('#fdf5e5','#e5b58f');
    for(let i=0;i<56;i++){
      c.beginPath();
      for(let u=-4;u<=1004;u+=6){
        const k=i/56, v=u*.009+t*.44+k*3;
        const a=148+50*Math.cos(u*.005+x);
        c.lineTo(u,315+(k-.5)*240+Math.sin(v)*a+70*Math.cos(v*.62+k*3+t*.2)+y*45);
      }
      c.strokeStyle='rgba(156,50,18,'+(.15+i/210)+')';c.lineWidth=1.3;c.stroke();
    }
    label('Likoliko','italic 160px Times New Roman',500,376,'#3a170f');
    label('C E B U A N O   /   P H O N E T I C S','500 15px Geist Mono',500,596,'#61250b');
  }else if(key==='mpl'){
    gradient('#08120f','#1f3625');
    c.save();c.translate(500+x*14,372+y*14);
    for(let i=0;i<=150;i++){
      const a=(.86+1.28*i/150)*Math.PI;
      const r=312+Math.sin(t*2+i*.14)*6;
      const b=i%10===0?225:263;
      c.beginPath();c.moveTo(Math.cos(a)*b,Math.sin(a)*b);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      c.lineWidth=i%10?2.6:5;
      c.strokeStyle=i/150<.6555?'#c4fc74':'#546853';c.stroke();
    }
    const scan=.86+1.28*(.5+.5*Math.sin(t*.86));
    const glow=c.createRadialGradient(0,0,170,0,0,320);
    glow.addColorStop(0,'#9aff3300');glow.addColorStop(.7,'#9aff3318');glow.addColorStop(1,'#9aff3300');
    c.fillStyle=glow;c.beginPath();c.moveTo(0,0);c.arc(0,0,320,scan*Math.PI-.45,scan*Math.PI);c.fill();
    label('65.55%','500 105px Geist',0,-2,'#e5ffc4');
    label('PRE-MATCH ACCURACY','20px Geist Mono',0,46,'#c4fc74');
    label('2,289 / 3,492 SERIES','18px Geist Mono',0,153,'#adc1a6');
    c.restore();
  }else if(key==='piloters'){
    gradient('#07172e','#1352a0');
    c.save();c.translate(500+x*40,316+y*30);c.rotate(-.28);
    for(let i=-25;i<=25;i++){
      c.strokeStyle='rgba(176,218,255,'+(.18+.16*Math.sin(i*.45+t))+')';
      c.beginPath();c.moveTo(-760,i*24);c.lineTo(760,i*24-230);c.stroke();
    }
    c.restore();
    if(wing.naturalWidth){
      c.save();c.translate(500+x*24,248+y*24+Math.sin(t)*11);
      c.rotate(.045*Math.sin(t*.82));c.scale(.96+.04*Math.cos(t),1);
      c.shadowColor='#76dfff8c';c.shadowBlur=38;
      c.drawImage(wing,-228,-147,456,294);c.restore();
    }
    label('PILOTERS','italic 800 88px Geist',500,484);
  }else{
    gradient('#041e2d','#086964');
    // A shop ticket beside the glazed door of a front-loading washer.
    c.save();c.translate(232,315);
    for(let i=0;i<12;i++){
      c.strokeStyle=i===0?'#83eee4':'#4bdcd68c';
      c.lineWidth=i===0?12:2;
      c.beginPath();c.arc(0,0,174-i*4,0,Math.PI*2);c.stroke();
    }
    c.beginPath();c.arc(0,0,124,0,Math.PI*2);c.clip();
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(-140,140);
      for(let u=-140;u<=140;u++)c.lineTo(u,-28+j*25+Math.sin(u*.027+t+j*1.42)*21);
      c.lineTo(140,140);c.fillStyle=['#13889e','#39b8bd','#88eae2','#d3fff8'][j];c.fill();
    }
    c.restore();c.save();c.translate(673,320);c.rotate(.055);
    c.fillStyle='#f2fff9';c.shadowBlur=34;c.shadowColor='#00152188';
    c.fillRect(-210,-168,420,336);c.shadowBlur=0;
    const ink='#07363e';
    label('AquarUse','600 51px Geist',0,-93,ink);
    label('WASH AND FOLD    /    02 LOADS','17px Geist Mono',0,-47,ink);
    c.fillStyle=ink;
    for(let i=-174;i<174;i+=14)c.fillRect(i,-19,7,2);
    label('TOTAL   130.00     PAID   80.00','17px Geist Mono',0,23,ink);
    label('₱50 due','600 47px Geist',0,85,ink);
    for(let i=-121;i<121;i+=6)c.fillRect(i,109,1+(i*i%5),27);
    c.restore();
  }
}
