import {lessons,parseRoute,metricsFor} from './lessons.js';
const $=s=>document.querySelector(s);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('scale-lab:'+key))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem('scale-lab:'+key,JSON.stringify(value));}catch{/* Storage is optional. */}};
const storedDone=read('done',[]);
const done=new Set(Array.isArray(storedDone)?storedDone.filter(id=>lessons.some(l=>l.id===id)):[]);
let {lesson,index}=parseRoute(location.hash||read('last','#/balancing/1'));
let traffic=600,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.dataset.theme=read('theme','light')==='dark'?'dark':'light';
const palettes={green:['#e4efcf','#c9dda9','#b6cb94'],blue:['#dce8f4','#bfd2e5','#a8bfd5'],purple:['#e9e2f5','#d3c4e7','#bcadd3'],orange:['#f5e5ce','#e8cda5','#d5b78c'],gray:['#e4e9e3','#ccd5ca','#b3c0b1']};
function node(id,x,y,label,sub,color='blue',icon='▤',offline=false){const [top,front,side]=palettes[color];return `<g class="node ${offline?'offline':''}" style="--node-top:${top};--node-front:${front};--node-side:${side}" data-node="${id}"><ellipse class="node-shadow" cx="${x}" cy="${y+59}" rx="70" ry="22"/><g transform="translate(${x} ${y})"><polygon class="front" points="-62,0 0,29 0,67 -62,38"/><polygon class="side" points="0,29 62,0 62,38 0,67"/><polygon class="top" points="0,-29 62,0 0,29 -62,0"/><text class="node-icon" x="0" y="4">${icon}</text><text x="0" y="93">${label}</text><text class="node-sub" x="0" y="109">${sub}</text></g></g>`;}
function path(d,active=true,delay=0,speed=3){return `<path class="connection ${active?'':'inactive'}" d="${d}"/>${active?[0,1.5].map(t=>`<circle class="packet" r="4" style="--motion-path:'${d}';--duration:${speed}s;--delay:-${delay+t}s"/>`).join(''):''}`;}
function badge(x,y,text,failed=false){return `<g transform="translate(${x} ${y})"><rect class="server-badge" x="-39" y="-11" rx="10" width="78" height="21"/><circle class="health ${failed?'failed':''}" cx="-27" cy="0" r="3"/><text class="status-label" x="5" y="3">${text}</text></g>`;}
function drawScene(){const metric=metricsFor(lesson.id,index,traffic);const speed=Math.max(1.2,4-traffic/700);let lines='',nodes='',caption='';
 if(lesson.id==='balancing'){
 const multiple=index>=2,lb=index>=1,failed=index===3;const by=multiple?285:205;
 lines+=path(lb?'M 183 295 L 289 235 L 310 235':'M 183 295 L 460 135',true,0,speed);
 if(lb){lines+=path('M 390 216 L 460 135',true,.5,speed);if(multiple){lines+=path('M 407 245 L 530 245 L 555 208',!failed,1,speed);lines+=path('M 390 271 L 470 320 L 630 280',true,1.6,speed);}}
 nodes+=node('users',128,by,'Your users',`${traffic.toLocaleString()} requests / second`,'green','♙');
 if(!multiple) { /* Connection origin follows the user platform in the opening scenes. */ lines=lines.replaceAll('183 295','183 215'); }
 if(lb)nodes+=node('balancer',350,215,'Load balancer','one public address','orange','⑂');
 nodes+=node('server-a',multiple?505:520,105,'Server A',multiple?'application server':'650 req/s capacity','blue');
 nodes+=badge(multiple?505:520,56,`${Math.min(100,Math.round(metric.utilization*100))}% load`);
 if(multiple){nodes+=node('server-b',595,205,'Server B',failed?'health check failed':'application server','blue','▤',failed);nodes+=badge(595,156,failed?'offline':`${Math.min(100,Math.round(metric.utilization*100))}% load`,failed);nodes+=node('server-c',505,310,'Server C','application server','blue');nodes+=badge(505,261,`${Math.min(100,Math.round(metric.utilization*100))}% load`);
 // Route the lower connection to Server C's left corner.
 lines=lines.replaceAll('M 390 271 L 470 320 L 630 280','M 390 271 L 420 340 L 450 320');
 // The middle route terminates at the left side of Server B.
 lines=lines.replaceAll('M 407 245 L 530 245 L 555 208','M 407 245 L 485 245 L 540 215');
 }
 caption=['ONE MACHINE · ONE BOTTLENECK','A STABLE ADDRESS FOR A CHANGING SYSTEM','ROUND ROBIN · A, THEN B, THEN C','HEALTH CHECKS · SKIP THE FAILED SERVER','SHARED LOAD · ROOM TO GROW'][index];
 }else if(lesson.id==='caching'){
 lines+=path('M 178 260 L 294 205',true,0,speed);nodes+=node('users',120,250,'Your users','product page requests','green','♙');nodes+=node('app',350,185,'Application','cache-aside reads','blue');
 if(index===0){lines+=path('M 410 200 L 540 280',true,.7,speed);}else{lines+=path('M 405 170 L 540 105',true,.7,speed);lines+=path('M 410 214 L 540 280',index!==3,1.5,speed);if(index===2)lines+=path('M 600 255 L 600 145',true,1,speed);nodes+=node('cache',600,80,'Cache',index===1?'empty · miss':index===4?'expired · refresh':'product:42 · cached','purple','▤');nodes+=badge(600,32,index===3?'90% hits':index===4?'expired':'memory',index===4);}
 nodes+=node('database',600,280,'Database','source of truth','orange','▥');caption=['REPEATED READS · REPEATED WORK','MISS · FALL BACK TO THE DATABASE','FILL · SAVE A COPY IN MEMORY','HIT · REUSE THE ANSWER','TTL · OLD DATA DOES NOT LIVE FOREVER'][index];
 }else{
 nodes+=node('producer',120,210,'Application','produces email jobs','green','▤');const multi=index===4;
 if(index===0){lines+=path('M 182 225 L 530 225',true,0,speed);nodes+=node('worker',590,210,'Email worker','request waits for delivery','blue','✉');}else{
 lines+=path('M 182 225 L 294 225',true,0,speed);nodes+=node('queue',350,210,'Job queue',index===3?'burst · backlog growing':'durable work buffer','purple','≋');
 lines+=path(multi?'M 412 225 L 540 105':'M 412 225 L 530 225',true,.8,speed);nodes+=node('worker-a',590,multi?80:210,multi?'Worker A':'Email worker','650 jobs / second','blue','✉');
 if(index===2)lines+=path('M 530 260 L 412 260',true,1.4,4);
 if(multi){lines+=path('M 412 240 L 540 235',true,1.3,speed);lines+=path('M 412 250 L 475 340 L 540 350',true,2,speed);nodes+=node('worker-b',610,210,'Worker B','650 jobs / second','blue','✉');nodes+=node('worker-c',590,340,'Worker C','650 jobs / second','blue','✉');}
 }
 caption=['SYNCHRONOUS WORK · THE USER WAITS','ACCEPT A JOB · PROCESS IT SEPARATELY','ACKNOWLEDGE · RETRY SAFELY','A BUFFER BUYS TIME, NOT CAPACITY','MORE CONSUMERS · SHARED WORK'][index];
 }
 $('#scene').setAttribute('viewBox',lesson.id==='queues'&&index===4?'0 0 760 475':'0 0 760 430');
 $('#scene').innerHTML=`<title id="scene-title">${lesson.name}: ${lesson.steps[index].title}</title><desc id="scene-desc">${lesson.steps[index].change} Animated dots show requests moving between components.</desc><path class="scene-base" d="M 65 290 L 390 90 L 710 270 L 395 425 Z" opacity=".35"/>${lines}${nodes}`;
 $('#scene-caption').textContent=caption;$('#scene').classList.toggle('paused',paused);
 renderMetrics(metric);
}
function renderMetrics(metric=metricsFor(lesson.id,index,traffic)){$('#metrics').innerHTML=metric.items.map(([label,value])=>`<div class="metric"><div class="metric-label">${label}</div><div class="metric-value">${value}</div></div>`).join('');$('#experiment-note').textContent=metric.note;$('#traffic-value').textContent=`${traffic} req/s`;}
function renderNav(){const query=$('#search').value.toLowerCase().trim();const visible=lessons.filter(l=>(l.name+' '+l.category+' '+l.summary+' '+l.steps.map(s=>s.short+' '+s.body).join(' ')).toLowerCase().includes(query));$('#lessons').innerHTML=visible.map(l=>`<div class="nav-section">${l.category}</div><a class="lesson-link ${lesson.id===l.id?'active':''}" ${lesson.id===l.id?'aria-current="page"':''} href="#/${l.id}/1"><span class="nav-icon">${l.icon}</span><span>${l.name}</span><span class="nav-complete">${done.has(l.id)?'✓':''}</span></a>`).join('');$('#no-results').hidden=visible.length>0;$('#progress-label').textContent=`${done.size} of 3`;$('#progress').value=done.size;}
function render(){const s=lesson.steps[index];save('last',`#/${lesson.id}/${index+1}`);document.title=`${lesson.name} · Scale Lab`;$('#breadcrumb').textContent=`THE FIELD GUIDE / ${lesson.category} / ${lesson.minutes} MIN`;$('#lesson-title').textContent=lesson.name;$('#summary').textContent=lesson.summary;$('#guide-count').textContent=`STEP ${String(index+1).padStart(2,'0')} / 05`;$('#phase').textContent=s.phase;$('#step-count').textContent=`${index+1} of 5 steps`;$('#guide-body').innerHTML=`<h2>${s.title}</h2><p>${s.body}</p><div class="key-idea"><b>✧ &nbsp; THE KEY IDEA</b><p>${s.idea}</p></div><div class="change-label">WHAT CHANGED</div><div class="change-text">${s.change}</div>`;$('#timeline').innerHTML=lesson.steps.map((s,i)=>`<button class="step-button ${i<index?'past':''}" data-step="${i}" ${i===index?'aria-current="step"':''} aria-label="Step ${i+1}: ${s.short}"><span class="step-number">${i<index?'✓':i+1}</span><span>${s.short}</span></button>`).join('');$('#back').disabled=index===0;$('#next').textContent=index===4?(done.has(lesson.id)?'Lesson complete ✓':'Complete lesson'):'Next step';$('#takeaways').innerHTML=lesson.goals.map(g=>`<li>${g}</li>`).join('');renderNav();drawScene();renderPause();}
function navigate(id,step){location.hash=`#/${id}/${step+1}`;}
function renderPause(){$('#pause').innerHTML=paused?'▶ <span>Play</span>':'Ⅱ <span>Pause</span>';$('#pause').setAttribute('aria-pressed',String(paused));$('#pause').title=paused?'Play animation (Space)':'Pause animation (Space)';$('#live-state').textContent=paused?'Ⅱ Simulation paused':'● Live simulation';$('#scene').classList.toggle('paused',paused);}
function togglePause(){paused=!paused;renderPause();}
function next(){if(index<4)navigate(lesson.id,index+1);else{done.add(lesson.id);save('done',[...done]);renderNav();$('#next').textContent='Lesson complete ✓';$('#live-state').textContent='✓ Lesson saved as complete';}}
window.addEventListener('hashchange',()=>{({lesson,index}=parseRoute(location.hash));render();});
$('#timeline').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)navigate(lesson.id,Number(b.dataset.step));});
$('#next').addEventListener('click',next);$('#back').addEventListener('click',()=>index>0&&navigate(lesson.id,index-1));$('#pause').addEventListener('click',togglePause);$('#replay').addEventListener('click',drawScene);$('#traffic').addEventListener('input',e=>{traffic=Number(e.target.value);drawScene();});$('#search').addEventListener('input',renderNav);
function themeLabel(){$('#theme').setAttribute('aria-label',`Switch to ${document.documentElement.dataset.theme==='dark'?'light':'dark'} theme`);}
$('#theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';save('theme',document.documentElement.dataset.theme);themeLabel();});
$('#evidence-open').addEventListener('click',()=>$('#evidence').showModal());$('#evidence-close').addEventListener('click',()=>$('#evidence').close());$('#evidence').addEventListener('click',e=>{if(e.target===$('#evidence')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||$('#evidence').open||e.target.closest('input,textarea,select,[contenteditable]'))return;if(e.key==='/'&&getComputedStyle($('.search')).display!=='none'){e.preventDefault();$('#search').focus();return;}if(e.target.closest('button,a'))return;if(e.key==='ArrowRight'){e.preventDefault();next();}else if(e.key==='ArrowLeft'){e.preventDefault();if(index>0)navigate(lesson.id,index-1);}else if(e.key.toLowerCase()==='r'){drawScene();}else if(e.key===' '){e.preventDefault();togglePause();}});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#lesson-title').focus();});
themeLabel();render();if(!location.hash)history.replaceState(null,'',`#/${lesson.id}/${index+1}`);
