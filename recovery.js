const root=document.getElementById('chapter-eight');
const field=root.querySelector('.rc-field');
const chapters=[...root.querySelectorAll('[data-rc]')];
const selection={lens:'court',route:'return'};
const gates=['责任确定','原地回填','重新种植','地力与持续产能'];
const list=document.createElement('ol');list.className='rc-steps';list.setAttribute('aria-label','当前画面的证据状态');
const rows=gates.map(name=>{const li=document.createElement('li');li.append(document.createTextNode(name),document.createElement('span'));list.append(li);return li;});field.append(list);
let current='court',manualLens=false,frame=0;
function select(group,key){selection[group]=key;root.querySelectorAll(`[data-pick="${group}"] button`).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===key)));root.querySelectorAll(`[data-set="${group}"]`).forEach(el=>el.hidden=el.dataset.key!==key);}
function paint(){let state='court',caption='判决确定责任',statuses=['判决文书','待核对','待核对','公开资料未披露'];
  if(current==='wuchang'&&selection.lens==='court'){caption='五常 / 判决确定责任';statuses[0]='已有公开证据';}
  if((current==='wuchang'&&selection.lens==='land')||current==='audit'){state='crop';caption='五常 / 地表复种，地下待核验';statuses=['已有公开证据','已有公开证据','已有公开证据','公开资料未披露'];}
  if(current==='split'){state=selection.route==='return'?'filled':'other';caption=state==='filled'?'扎赉特旗 / 903.4立方米回到原处':'扎赉特旗 / 异地补植不计入原田';statuses=['已有公开证据','部分完成','公开资料未披露','公开资料未披露'];}
  field.dataset.field=state;document.getElementById('rc-caption').textContent=caption;
  rows.forEach((li,i)=>{li.lastElementChild.textContent=statuses[i];li.classList.toggle('known',['已有公开证据','部分完成','判决文书'].includes(statuses[i]));});}
for(const [group,key] of Object.entries(selection)){select(group,key);root.querySelector(`[data-pick="${group}"]`).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(group==='lens')manualLens=true;select(group,b.dataset.key);current=b.closest('article').dataset.rc;paint();});}
function read(){frame=0;const line=innerHeight*.49;const active=chapters.filter(a=>a.getBoundingClientRect().top<=line).pop()||chapters[0];current=active.dataset.rc;if(current==='wuchang'&&!manualLens)select('lens',active.getBoundingClientRect().top<innerHeight*.12?'land':'court');paint();}
function queue(){if(!frame)frame=requestAnimationFrame(read)}addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);root.classList.add('rc-ready');read();

const audit = root.querySelector('.rc-audit tbody');
const ink = document.getElementById('rc-ink');
audit.querySelectorAll('.rc-box').forEach((box, index) => {
  box.replaceChildren(ink.content.cloneNode(true));
  box.style.setProperty('--ink-delay', `${index * 520}ms`);
});
// Start as the rows come into view. Reset only when the reader returns above the form.
const auditObserver = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio >= .7) audit.classList.add('marked');
  else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) audit.classList.remove('marked');
}, {threshold: [0, .7]});
auditObserver.observe(audit);
