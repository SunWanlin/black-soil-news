const $ = id => document.getElementById(id);
const stack = $('soil-stack'), fields = $('keep-fields'), season = $('keep-season');
const reduced = () => document.body.classList.contains('reduced-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = v => Math.max(0, Math.min(1, v));
const number = new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
function rng(seed) { return () => (seed = (seed*16807)%2147483647)/2147483647; }
function line(c,x,y,u,v,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function oval(c,x,y,w,h,color,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=color;c.fill()}
function label(c,s,x,y,size=19,col='#f5f3ed'){c.fillStyle=col;c.textAlign='center';c.font=`${size}px "Microsoft YaHei",sans-serif`;c.fillText(s,x,y)}
function context(canvas,w,h){const c=canvas.getContext('2d');c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);return c}
function tabs(id,fn,first=0){const buttons=[...$(id).querySelectorAll('button')];function pick(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));fn(i)}buttons.forEach((b,i)=>b.onclick=()=>pick(i));pick(first)}
function fade(el){if(!reduced())el.animate([{opacity:.32},{opacity:1}],{duration:320})}
// Draw once. Project the same grains and fine roots onto each exposed face.
const earth=document.createElement('canvas');earth.width=earth.height=256;
function texture(){const c=earth.getContext('2d'),r=rng(94);c.fillStyle='#493427';c.fillRect(0,0,256,256);
  for(let i=0;i<9700;i++){const s=1+r()**5*5;oval(c,r()*256,r()*256,s,s*.55,['#20170fb0','#97745585','#191513bd','#76573da6','#c0987255'][i%5],r()*3)}
  for(let i=0;i<20;i++){let x=r()*256,y=r()*175;for(let j=0;j<18;j++){const u=x+r()*9-5;line(c,x,y,u,y+4,'#c2a27894',1-j/25);if(j%5===2)line(c,u,y+4,u+9,y+15,'#cfb48387',.7);x=u;y+=4}}
}
texture();
let buyer=false;
function fine(){const n=+$('keep-volume').value, price=$('keep-price'),v=price.valueAsNumber;
  const valid=!buyer || (price.validity.valid && v>0 && Number.isSafeInteger(Math.round(v*100)*3));
  const low=buyer?v:500*n,high=buyer?Math.round(v*100)*3/100:5000*n;
  $('keep-volume-out').value=n+' 立方米';$('keep-total').value=valid?`${number.format(low)}—${number.format(high)} 元`:'请输入有效货值（精确到分）';
  $('keep-seize').textContent=buyer?'同时没收黑土。':'同时没收非法出售的黑土和违法所得。';
  for(const b of $('keep-ticks').children)b.setAttribute('aria-pressed',String(+b.textContent===n));
  const c=context(stack,600,230);
  if(buyer){stack.setAttribute('aria-label','按假设货值计算的一倍到三倍罚款');
    for(let i=0;i<3;i++){const x=16+194*i;c.fillStyle='#e4d9be';c.fillRect(x,38,178,150);for(let k=0;k<15;k++)oval(c,x+5+k*12,188,3,3,'#211f1c');label(c,'等额凭证',x+89,72,18,'#564634');line(c,x+12,88,x+166,88,'#96856f');c.fillStyle='#873c2a';c.font='bold 21px sans-serif';c.fillText(valid?number.format(v)+' 元':'—',x+89,124,158);label(c,`0${i+1}`,x+89,162,16,'#635342')}
    label(c,'1 倍至 3 倍',300,219);return;
  }
  stack.setAttribute('aria-label',`${n} 个一立方米黑土方块与人物比例示意`);
  const cols=Math.min(n,5),rows=Math.min(Math.ceil(n/5),5),levels=Math.ceil(n/25);
  const unit=Math.min(94,192/(levels+.38*(cols+rows)),440/(.84*(cols+rows))),dx=.84*unit,dy=.38*unit;
  const cx=277-(cols-rows)*dx/2,base=200-(cols+rows)*dy;
  function face(x,y,a,b,d,e,shade){c.save();c.transform(a,b,d,e,x,y);c.drawImage(earth,0,0,1,1);c.fillStyle=shade;c.fillRect(0,0,1,1);c.strokeStyle='#bd9c717d';c.lineWidth=.018;c.strokeRect(0,0,1,1);c.restore()}
  for(let i=0;i<n;i++){const a=i%5,b=Math.floor(i/5)%5,z=Math.floor(i/25),x=cx+(a-b)*dx,y=base+(a+b)*dy-(z+1)*unit;
    face(x,y,dx,dy,-dx,dy,'#bc966345');face(x-dx,y+dy,dx,dy,0,unit,'#2c1d1140');face(x,y+2*dy,dx,-dy,0,unit,'#0d090780');}
  const px=cx+cols*dx+57;
  c.save();c.translate(px,199);c.scale(unit,unit);oval(c,0,-1.6,.098,.128,'#d0cbb8');c.fillStyle='#d0cbb8';c.fill(new Path2D('M-.1 -1.46 Q-.22 -1.44 -.2 -1.2 L-.23 -.83 -.17 -.81 -.11 -1.16 -.12 -.78 -.14 0 -.05 0 0 -.7 .08 0 .19 0 .12 -.8 .11 -1.22 .18 -.83 .24 -.85 .19 -1.36 .1 -1.46Z'));c.restore();
  if(n===1){label(c,'1米',cx-dx*.6,36,21);label(c,'1米',cx+dx*.6,36,21);label(c,'1米',cx-dx-31,126,21);line(c,cx-dx-8,base-unit+dy,cx-dx-8,base+dy,'#d9c393')}
  else label(c,'每格 1 立方米',277,226,18);
}
tabs('fine-mode',i=>{buyer=!!i;$('sell').hidden=buyer;$('buy').hidden=!buyer;fine();fade(stack)});
$('keep-volume').oninput=$('keep-price').oninput=fine;
for(const b of $('keep-ticks').children)b.onclick=()=>{$('keep-volume').value=b.textContent;fine()};
const policies=[['local','《吉林省黑土地保护条例》施行'],['law','《中华人民共和国黑土地保护法》施行，明确买卖双方责任'],['joint','七部门印发《吉林省黑土地保护执法实施办法》，明确监管职责'],['market','专项整治持续6个月，覆盖开采、盗挖及线上线下交易']];
tabs('keep-years',i=>{policies.forEach(([key],j)=>$('policy-'+key).classList.toggle('marked',i===j));$('keep-policy').textContent=policies[i][1]},1);

// Each scene owns one clock. Only visible, active animations request frames.
function clock(canvas,draw,ms){let elapsed=0,last=0,raf=0,running=false,shown=false;
  function tick(t){raf=0;if(!running||!shown)return;elapsed+=last?Math.min(t-last,100):0;last=t;const p=reduced()?1:clamp(elapsed/ms);draw(p);if(p<1)raf=requestAnimationFrame(tick);else running=false}
  function wake(){last=0;if(shown&&running&&!raf)raf=requestAnimationFrame(tick)}
  new IntersectionObserver(([e])=>{shown=e.isIntersecting;wake()}).observe(canvas);
  return {start(){elapsed=0;if(reduced()){this.stop();draw(1);return}running=true;wake()},stop(){running=false;cancelAnimationFrame(raf);raf=0}};
}
function stems(c,x,y,w,n,seed){const r=rng(seed);for(let i=0;i<n;i++){const a=x+r()*w,b=y-r()*8+Math.sin(i)*2;line(c,a,b,a+4+r()*22,b+3-r()*7,['#cc9e51','#f2d48d','#a57538'][i%3],1+r()*1.7)}}
let monitor=false,covered=false,weather='',phase=0,count=1215,lens=false,focus=[300,160];
const report=$('weather-result');
function dots(){const c=context(fields,600,320),color=count===1215?'#c8dce2':'#d4af63';
  const columns=count===1215?45:140,rows=count/columns;
  function plot(){c.fillStyle=color;c.beginPath();for(let i=0;i<count;i++){const x=300+(i%columns-(columns-1)/2)*4,y=160+(Math.floor(i/columns)-(rows-1)/2)*3.6;c.moveTo(x+1.28,y);c.arc(x,y,1.28,0,2*Math.PI)}c.fill()}
  plot();if(lens){const [x,y]=focus;c.save();c.beginPath();c.arc(x,y,54,0,Math.PI*2);c.strokeStyle='#efe4cc';c.lineWidth=3;c.stroke();c.clip();c.fillStyle='#181c17';c.fillRect(0,0,600,320);c.translate(x,y);c.scale(3,3);c.translate(-x,-y);plot();c.restore()}
  fields.setAttribute('aria-label',`${count} 个规则排列的示意点`);
}
function fieldDraw(p=phase){phase=p;if(monitor){dots();return}
  const c=context(fields,600,320);fields.setAttribute('aria-label','两块同坡度农田，右侧'+(covered?'已覆盖秸秆':'待覆盖秸秆'));
  for(let side=0;side<2;side++){
    c.save();c.translate(side*300,0);const r=rng(45),protectedSoil=side&&covered;
    label(c,side?(covered?'秸秆覆盖农田':'待覆盖农田'):'裸露农田',150,35,21);
    const surface=x=>126+x*.18+Math.sin(x*.41)*1.6;
    c.fillStyle='#73513c';c.beginPath();c.moveTo(12,250);for(let x=12;x<=264;x++)c.lineTo(x,surface(x));c.lineTo(264,267);c.fill();
    c.save();c.clip();c.transform(1,.18,0,1,0,0);c.drawImage(earth,10,114,260,92);c.fillStyle='#21170d40';c.fillRect(10,114,260,92);for(let i=0;i<850;i++)oval(c,12+r()*252,210+r()*40,r()*2,r(),'#24170f55');c.restore();
    for(let i=0;i<22;i++){const x=16+i*11;line(c,x,surface(x),x-2,surface(x)-r()*8,'#987549',1.6);if(protectedSoil)stems(c,x-4,surface(x),8,11,i+5)}
    if(side&&!covered){for(let i=0;i<34;i++)line(c,153+r()*9,105+r()*17,234+r()*10,76+r()*20,i%2?'#e8bf67':'#be8c42',2);line(c,189,93,198,113,'#88613c',4);label(c,'秸秆',110,99,18,'#dfc27e')}
    if(weather==='rain'){
      if(p<1)for(let i=0;i<72;i++){const x=15+r()*244,y=48+((r()+p*6)%1)*(surface(x)-55);line(c,x,y,x-2,y+8,'#badbe3aa',1.5);if(y>surface(x)-14&&!protectedSoil)oval(c,x+3,y,2,1,'#ad784a')}
      const mud=protectedSoil?'#9cb9bd':'#b98655';
      for(let i=0;i<(protectedSoil?9:50);i++){const x=16+((r()+p*2)%1)*244;oval(c,x,surface(x),r()*8+2,protectedSoil?1:2.4,mud,.18)}
      if(p<1)line(c,263,173,278,272,mud,protectedSoil?1:4);
      c.fillStyle=mud;c.fillRect(233,299,54,-(protectedSoil?10:27)*p);
      c.strokeStyle='#c8dce2';c.stroke(new Path2D('M232 262V300H288V262'));
    } else if(weather==='wind'){
      for(let i=0;i<(protectedSoil?10:66);i++){const q=p===1?1:(r()+p*3)%1,x=r()*150+15;oval(c,x+q*111,surface(x+q*111)-Math.sin(q*Math.PI)*r()*65-r()*7,2.6,1.8,'#bc9060')}
      if(p<1)for(let j=0;j<5;j++){const x=(p*760+j*42)%205;line(c,x,60+j*12,x+42,54+j*12,'#c8dce29a',1.2)}
      else label(c,protectedSoil?'土粒移动较少':'土粒随风迁移',145,299,18);
    }
    c.restore();
  }
}
const storm=clock(fields,p=>{fieldDraw(p);if(p===1)report.value=weather==='rain'?'覆盖一侧流出的泥水较少。':'覆盖一侧被风吹起的土粒较少。'},4000);
function mulch(){storm.stop();covered=true;weather='';fieldDraw(0);report.value='秸秆已铺在右侧田面。'}
$('keep-mulch').onclick=mulch;
for(const kind of ['rain','wind'])$('keep-'+kind).onclick=()=>{mulch();weather=kind;report.value=kind==='rain'?'两侧同时降雨。':'两侧同时起风。';storm.start()};
$('keep-reset').onclick=()=>{storm.stop();covered=false;weather='';fieldDraw(0);report.value='可将右侧秸秆拖到田面上。'};
tabs('keep-counts',i=>{count=i?11200:1215;focus=[300,160];if(monitor)dots()});
tabs('keep-topic',i=>{monitor=!!i;$('keep-monitor').hidden=!monitor;$('keep-weather').hidden=monitor;if(monitor&&weather){storm.stop();phase=1;report.value=weather==='rain'?'覆盖一侧流出的泥水较少。':'覆盖一侧被风吹起的土粒较少。'}fieldDraw();fade(fields)});
$('keep-lens').onclick=()=>{lens=!lens;$('keep-lens').setAttribute('aria-pressed',String(lens));dots()};
function point(e){const b=fields.getBoundingClientRect();return [(e.clientX-b.left)*600/b.width,(e.clientY-b.top)*320/b.height]}
let dragging=false;
fields.onpointerdown=e=>{const [x,y]=point(e);if(!monitor&&!covered&&x>400&&y<140){dragging=true;fields.setPointerCapture(e.pointerId)}else if(monitor&&!lens)$('keep-lens').click()};
fields.onpointermove=e=>{const [x,y]=point(e);if(monitor&&lens){focus=[Math.max(56,Math.min(544,x)),Math.max(56,Math.min(264,y))];dots()}else if(dragging&&x>310){fieldDraw();stems(fields.getContext('2d'),x-25,y,39,28,31);if(y>=125){dragging=false;mulch()}}};
fields.onpointerup=fields.onpointercancel=()=>{if(dragging){dragging=false;fieldDraw()}};
// Limit touch capture to the straw bundle, leaving the field scrollable.
const bundle=document.createElement('span');
bundle.style.cssText='position:absolute;top:20%;left:73%;width:20%;height:20%;touch-action:none;cursor:grab';
const frame=document.createElement('div');frame.style.position='relative';fields.before(frame);frame.append(fields,bundle);
function syncBundle(){bundle.hidden=monitor||covered}
new MutationObserver(syncBundle).observe(fields,{attributes:true,attributeFilter:['aria-label']});
bundle.onpointerdown=e=>{if(monitor||covered)return;dragging=true;bundle.setPointerCapture(e.pointerId)};
bundle.onpointermove=fields.onpointermove;bundle.onpointerup=bundle.onpointercancel=fields.onpointerup;
bundle.onclick=()=>{if(!monitor&&!covered)mulch()};
const seed=$('keep-seed'),skip=$('keep-skip'),replay=$('keep-replay');
let age=-1;
function paintSeason(p){
  age=p;
  const h=340,w=Math.round(h*season.clientWidth/Math.max(1,season.clientHeight));
  const c=context(season,w,h),r=rng(132),mid=w/2,autumn=clamp((p-.49)*6),winter=clamp((p-.78)*5);
  const tint=(a,b,f)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')})`;
  const leaf=tint([84,111,62],[196,146,62],autumn);
  c.fillStyle=tint([181,184,158],[229,207,155],autumn);c.fillRect(0,0,w,210);
  for(let j=0;j<3;j++){c.fillStyle=['#93977b','#7c8166','#646a50'][j];c.beginPath();c.moveTo(0,180);for(let x=0;x<=w+6;x+=6)c.lineTo(x,107+j*13+Math.sin(x/86+j)*10+Math.cos(x/39)*4);c.lineTo(w,200);c.fill()}
  for(let x=0;x<w;x+=6){const y=137+r()*8;oval(c,x,y,3+r()*6,3+r()*15,'#4c523e')}
  c.fillStyle=tint([125,133,83],[188,151,87],autumn);c.fillRect(0,146,w,57);
  for(let i=-48;i<=48;i++){line(c,mid+i*w/132,146,mid+i*w/30,200,'#42392580',3);line(c,mid+i*w/132+3,146,mid+i*w/30+5,200,'#f8e4a476',1.4)}
  c.fillStyle='#24170f';c.fillRect(0,198,w,142);
  for(let x=0;x<w;x+=208)c.drawImage(earth,x,198,208,145);
  c.fillStyle='#24170f77';c.fillRect(0,198,w,94);c.fillStyle='#4a2e1da8';c.fillRect(0,292,w,60);
  for(let i=0;i<16;i++){const a=(i-7.5)*7,b=clamp((p-.08)*3.6);c.beginPath();c.moveTo(mid,211);c.quadraticCurveTo(mid+a*b*.86,211+20*b,mid+a*b,211+(95-r()*44)*b);c.strokeStyle='#d2b58b';c.lineWidth=1.3;c.stroke()}
  const growth=clamp((p-.13)*3.2)*(1-winter);
  for(let i=-9;i<=9;i++){
    const x=mid+i*82,y=i===0?200:188,scale=growth*(i===0?1:.3+r()*.32);
    if(!scale)continue;
    c.save();c.translate(x,y);c.scale(scale,scale);line(c,0,0,0,-167,leaf,6);
    for(let j=0;j<8;j++){const a=j%2?1:-1,b=-21-j*17,l=68-j*4;c.beginPath();c.moveTo(0,b);c.bezierCurveTo(a*25,b-29,a*l,b-39,a*(l+8),b-6);c.quadraticCurveTo(a*l,b-29,0,b+4);c.fillStyle=leaf;c.fill();line(c,0,b,a*l*.63,b-20,'#fbde9370')}
    if(autumn){oval(c,9,-95,8*autumn,24*autumn,'#edbd52',.36);for(let j=-3;j<=3;j++)line(c,0,-156,j*4,-186+Math.abs(j)*4,'#9c723c',2)}c.restore();
  }
  if(p<.19){const y=159+clamp(p*10)*52;oval(c,mid,y,15,19,'#c48428',.35);oval(c,mid-2,y-2,13,16,'#efbc48',.35);oval(c,mid-3,y+5,7,8,'#ffe5a2')}
  if(winter)stems(c,0,199,w,Math.floor(w*.86*winter),55);
  const stage=p<0?'':p<.25?'春 · 萌发':p<.52?'夏 · 拔节':p<.78?'秋 · 成熟':'冬 · 秸秆还田';
  if($('keep-season-name').textContent!==stage)$('keep-season-name').textContent=stage;
  if(p===1){skip.hidden=true;replay.hidden=false;fade($('keep-ending').querySelector('.keep-last'))}
}
const year=clock(season,paintSeason,7200);
function sow(){seed.hidden=true;replay.hidden=true;skip.hidden=false;paintSeason(0);year.start()}
seed.onclick=replay.onclick=sow;
skip.onclick=()=>{year.stop();seed.hidden=true;paintSeason(1)};
replay.hidden=true;paintSeason(-1);
new ResizeObserver(()=>paintSeason(age)).observe(season);
const enter=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){fade(e.target);enter.unobserve(e.target)}});
[stack,fields,season].forEach(el=>enter.observe(el));
