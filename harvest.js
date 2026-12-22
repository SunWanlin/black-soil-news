// Transparent botanical plate rendered once at print-like resolution.
const canvas = document.getElementById('harvest-art');
const ctx = canvas.getContext('2d');
ctx.scale(2,2);
let seed = 1361;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function place(x,y,angle,scale,paint) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.scale(scale,scale); paint(); ctx.restore();
}
function wash(x,y,u,v,...colors) {
  const g=ctx.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function mark(d,fill,stroke,w=1) {
  const p=new Path2D(d);
  if(fill){ctx.fillStyle=fill;ctx.fill(p)}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}
}
function ellipse(x,y,w,h,color) {
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
}
function leaf(x,y,angle,s) {
  place(x,y,angle,s,()=>{
    mark('M0 0 C-74 -26 -55 -96 0 -142 C25 -99 85 -50 0 0',wash(-43,0,43,0,'#52623a','#9ca059','#596832','#8a9045'),'#aca660',.8);
    mark('M0 0Q-7 -63 0 -141',null,'#d4bf75',1.6);
    for(let i=0;i<10;i++)for(const sign of [-1,1]){
      const y=-9-i*10,w=sign*37*Math.sin((i+2)/15*Math.PI);
      mark(`M-2 ${y}q${w*.8} -16 ${w} -32`,null,'#d8cd8670',.9);
    }
  });
}
function corn(x,y,angle,s) {
  place(x,y,angle,s,()=>{
    for(let i=0;i<42;i++){
      const bend=random()*70-35;
      mark(`M0 -300 Q${bend} -392 ${bend-22} ${-381-random()*27}`,null,'#bd8749aa',1.3);
    }
    mark('M0 -365C-68 -365 -76 -180 -68 -38Q0 32 68 -38C76 -195 68 -365 0 -365','#a7571b');
    for(let j=0;j<22;j++){
      const r=69*Math.sqrt(1-Math.pow((j-18)/18.6,4));
      for(let i=-5;i<=5;i++){
        const a=i*.273,x=Math.sin(a)*r,y=-352+j*15.2+Math.cos(a)*9+random()*2;
        place(x,y,-a*.13,1,()=>{
          ctx.scale(Math.cos(a)*r/65,1);
          mark('M-9 -4Q-9 -9 0 -9Q9 -10 9 -5L8 6Q3 10 -7 7Z',wash(-5,-9,4,9,'#ffe9a0',j%3?'#f7b62e':'#ed9d22','#be6614'),'#a85d16',.55);
          mark('M-6 -4Q-4 -7 2 -6',null,'#fff5bd9c',1.4);
        });
      }
    }
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      for(let i=0;i<3;i++){
        const x=105+i*32,y=-282+i*83;
        mark(`M-8 14 Q63 -45 ${x} ${y} Q94 -74 34 10Z`,wash(0,0,x,0,'#65562b','#b8a351','#ede2a2','#87783a'),'#ccbd75');
        for(let k=0;k<16;k++)mark(`M${k*2} 9 Q${63+k*2} -64 ${x} ${y}`,null,k%2?'#72582268':'#fff3b75c',.85);
      }
      ctx.restore();
    }
  });
}
function bean(x,y,a,s) {
  place(x,y,a,s,()=>{
    ellipse(0,3,17,14,'#352616');
    ellipse(0,0,17,14,wash(-7,-13,7,14,'#fff1bc','#e5be74','#98622d'));
    mark('M-7 -1 Q-1 5 6 1',null,'#81421e',3);
    mark('M-6 -2 Q0 2 6 0',null,'#ffe5a6',1);
  });
}
function pod(x,y,a,s,open=false){
  place(x,y,a,s,()=>{
    mark('M0 0 C-19 32 7 39 5 51 Q3 76 22 82 Q20 111 62 123 L77 129 Q63 119 62 99 Q60 78 45 69 Q51 44 30 34 Q31 9 0 0',wash(-6,10,51,0,'#80602d','#ebd187','#b88e46','#dcca80'),'#e6c87c',1.3);
    mark('M0 0 Q5 72 76 129',null,'#765024',1.5);
    [[12,24],[25,58],[44,94]].forEach(([u,v])=>{
      if(open)bean(u,v,1.1,.98);else ellipse(u,v,12,15,wash(u-10,v-12,u+9,v+14,'#ffe8a37d','#a5773330','#90622980'));
    });
    for(let i=0;i<70;i++){const t=random(),u=55*t*t+6,v=114*t;mark(`M${u} ${v}l-3 2`,null,'#f9df924d',.75)}
  });
}
ellipse(388,606,304,24,'#15191159');
leaf(517,267,-.66,1.23);leaf(518,263,.18,1.52);leaf(531,272,1.04,1.29);
leaf(594,367,1.15,1.15);leaf(588,395,1.97,1.14);
mark('M389 584Q563 413 508 151M488 423Q572 380 628 269M523 265L657 223',null,'#ad9654',6);
for(const [x,y,a,s] of [[533,236,-.65,.94],[553,247,-.37,1],[592,233,-.18,1.1],[606,306,-.25,1.16],[561,347,.7,.98],[544,367,.12,1.1],[597,358,-.08,1.13],[524,407,.5,1.13],[564,436,-.13,1.14]])pod(x,y,a,s);
corn(331,548,-.48,1.17);corn(297,551,.25,1.06);
pod(515,440,.87,1.14,true);pod(594,457,.32,1.09,true);
for(let j=0;j<4;j++)for(let i=0;i<8-j;i++)bean(415+i*32+j*19+random()*6,559+j*19+random()*11,random()*3,.88+random()*.25);
bean(646,602,.3,1);bean(399,634,-.5,.94);bean(599,643,.6,.96);
const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
for(let i=0;i<pixels.data.length;i+=4)if(pixels.data[i+3]){
  const grain=(random()-.5)*21;
  for(let k=0;k<3;k++)pixels.data[i+k]+=grain;
}
ctx.putImageData(pixels,0,0);
