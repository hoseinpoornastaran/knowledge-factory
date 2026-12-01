import {parseRoute,storageKey,normalizeInput} from './course.js';
import {validateCourse} from './validate.js';
import {visualRenderers,evaluateExperiment,escapeText} from './components/index.js';
let course;
try {
 const selected=new URLSearchParams(location.search).get('course')||'scale-lab';
 if(!/^[a-z][a-z0-9-]*$/.test(selected))throw new Error('Invalid course filename.');
 const responses=await Promise.all([fetch(`courses/${selected}.json`),fetch('schema/course.schema.json')]);
 if(responses.some(r=>!r.ok))throw new Error('Course or schema could not be loaded.');
 const [data,schema]=await Promise.all(responses.map(r=>r.json()));
 const errors=validateCourse(data,schema);if(errors.length)throw new Error(errors.join('\n'));
 course=data;
} catch(error){
 document.querySelector('.shell').replaceChildren();
 const panel=document.createElement('section');panel.className='course-error';
 const heading=document.createElement('h1');heading.textContent='Course could not be loaded';
 const details=document.createElement('pre');details.textContent=error.message;
 const link=document.createElement('a');link.href='./';link.textContent='Open the default course';
 panel.append(heading,details,link);document.querySelector('.shell').append(panel);
 throw error;
}
const lessons=course.lessons;
const $=s=>document.querySelector(s);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(storageKey(course,key)))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(storageKey(course,key),JSON.stringify(value));}catch{/* Storage is optional. */}};
const storedDone=read('done',[]);
const done=new Set(Array.isArray(storedDone)?storedDone.filter(id=>lessons.some(l=>l.id===id)):[]);
let {lesson,index}=parseRoute(course,location.hash||read('last',`#/${lessons[0].id}/1`));
let value=lesson.steps[index].experiment.default,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.dataset.theme=read('theme','light')==='dark'?'dark':'light';
function drawScene(){
 const current=lesson.steps[index],metric=evaluateExperiment(current.experiment,value);
 const visual=visualRenderers[current.visual.type]({config:current.visual.config,value,metric});
 $('#scene').setAttribute('viewBox',visual.viewBox);
 $('#scene').innerHTML=`<title id="scene-title">${escapeText(lesson.name)}: ${escapeText(current.title)}</title><desc id="scene-desc">${escapeText(current.change)}</desc>${visual.markup}`;
 $('.diagram-top .overline').textContent=current.visual.type==='system'?'THE SYSTEM, IN MOTION':'LESSON VISUAL';
 $('.shortcuts').textContent=current.visual.type==='system'?'← → step · R replay · Space pause':'← → step';
 $('#scene-caption').textContent=visual.caption;$('#scene').classList.toggle('paused',paused);
 $('#metrics').hidden=!metric.items.length;
 $('#metrics').innerHTML=metric.items.map(([label,result])=>`<div class="metric"><div class="metric-label">${escapeText(label)}</div><div class="metric-value">${escapeText(result)}</div></div>`).join('');
 $('#experiment-note').textContent=metric.note;
 $('#traffic-value').textContent=current.experiment.type==='none'?'':`${value} ${current.experiment.unit}`;
 $('.legend').textContent=current.visual.type==='system'?'● Request · ● Healthy · Illustrative model':'Learning illustration';
 $('.playback').hidden=current.visual.type!=='system';
 $('#live-state').hidden=current.visual.type!=='system';
}
function renderExperiment(){
 const e=lesson.steps[index].experiment;
 $('.experiment').hidden=e.type==='none';
 if(e.type==='none')return;
 $('.experiment h2').textContent=e.title;$('.experiment>div>p').textContent=e.description;
 $('#traffic').min=e.min;$('#traffic').max=e.max;$('#traffic').step=e.step;$('#traffic').value=value;
 $('#input-label').textContent=e.label;$('#traffic').setAttribute('aria-label',e.label);
}
function renderNav(){const query=$('#search').value.toLowerCase().trim();const visible=lessons.filter(l=>(l.name+' '+l.category+' '+l.summary+' '+l.steps.map(s=>s.short+' '+s.body).join(' ')).toLowerCase().includes(query));$('#lessons').innerHTML=visible.map(l=>`<div class="nav-section">${escapeText(l.category)}</div><a class="lesson-link ${lesson.id===l.id?'active':''}" ${lesson.id===l.id?'aria-current="page"':''} href="#/${l.id}/1"><span class="nav-icon">${escapeText(l.icon)}</span><span>${escapeText(l.name)}</span><span class="nav-complete">${done.has(l.id)?'✓':''}</span></a>`).join('');$('#no-results').hidden=visible.length>0;$('#progress-label').textContent=`${done.size} of ${lessons.length}`;$('#progress').max=lessons.length;$('#progress').value=done.size;}
function render(){const s=lesson.steps[index];save('last',`#/${lesson.id}/${index+1}`);document.title=`${lesson.name} · ${course.title}`;$('#breadcrumb').textContent=`THE FIELD GUIDE / ${lesson.category} / ${lesson.minutes} MIN`;$('#lesson-title').textContent=lesson.name;$('#summary').textContent=lesson.summary;$('#guide-count').textContent=`STEP ${String(index+1).padStart(2,'0')} / ${lesson.steps.length}`;$('#phase').textContent=s.phase;$('#step-count').textContent=`${index+1} of ${lesson.steps.length} ${lesson.steps.length===1?'step':'steps'}`;$('#guide-body').innerHTML=`<h2>${escapeText(s.title)}</h2><p>${escapeText(s.body)}</p><div class="key-idea"><b>✧ &nbsp; THE KEY IDEA</b><p>${escapeText(s.idea)}</p></div><div class="change-label">WHAT CHANGED</div><div class="change-text">${escapeText(s.change)}</div>${s.sources.length?'<p class="overline">SOURCES</p>'+s.sources.map(source=>`<p><a href="${escapeText(source.url)}" target="_blank" rel="noreferrer">${escapeText(source.title)}</a></p>`).join(''):''}`;$('#timeline').style.setProperty('--steps',lesson.steps.length);$('#timeline').innerHTML=lesson.steps.map((s,i)=>`<button class="step-button ${i<index?'past':''}" data-step="${i}" ${i===index?'aria-current="step"':''} aria-label="Step ${i+1}: ${escapeText(s.short)}"><span class="step-number">${i<index?'✓':i+1}</span><span>${escapeText(s.short)}</span></button>`).join('');$('#back').disabled=index===0;$('#next').textContent=index===lesson.steps.length-1?(done.has(lesson.id)?'Lesson complete ✓':'Complete lesson'):'Next step';$('#takeaways').innerHTML=lesson.goals.map(g=>`<li>${escapeText(g)}</li>`).join('');renderNav();renderExperiment();drawScene();renderPause();}
function navigate(id,step){location.hash=`#/${id}/${step+1}`;}
function renderPause(){$('#pause').innerHTML=paused?'▶ <span>Play</span>':'Ⅱ <span>Pause</span>';$('#pause').setAttribute('aria-pressed',String(paused));$('#pause').title=paused?'Play animation (Space)':'Pause animation (Space)';$('#live-state').textContent=paused?'Ⅱ Simulation paused':'● Live simulation';$('#scene').classList.toggle('paused',paused);}
function togglePause(){paused=!paused;renderPause();}
function next(){if(index<lesson.steps.length-1)navigate(lesson.id,index+1);else{done.add(lesson.id);save('done',[...done]);renderNav();$('#next').textContent='Lesson complete ✓';$('#live-state').textContent='✓ Lesson saved as complete';}}
window.addEventListener('hashchange',()=>{({lesson,index}=parseRoute(course,location.hash));value=lesson.steps[index].experiment.default;render();});
$('#timeline').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)navigate(lesson.id,Number(b.dataset.step));});
$('#next').addEventListener('click',next);$('#back').addEventListener('click',()=>index>0&&navigate(lesson.id,index-1));$('#pause').addEventListener('click',togglePause);$('#replay').addEventListener('click',drawScene);$('#traffic').addEventListener('input',e=>{value=normalizeInput(lesson.steps[index].experiment,e.target.value);drawScene();});$('#search').addEventListener('input',renderNav);
function themeLabel(){$('#theme').setAttribute('aria-label',`Switch to ${document.documentElement.dataset.theme==='dark'?'light':'dark'} theme`);}
$('#theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';save('theme',document.documentElement.dataset.theme);themeLabel();});
$('#evidence-open').addEventListener('click',()=>$('#evidence').showModal());$('#evidence-close').addEventListener('click',()=>$('#evidence').close());$('#evidence').addEventListener('click',e=>{if(e.target===$('#evidence')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||$('#evidence').open||e.target.closest('input,textarea,select,[contenteditable]'))return;if(e.key==='/'&&getComputedStyle($('.search')).display!=='none'){e.preventDefault();$('#search').focus();return;}if(e.target.closest('button,a'))return;if(e.key==='ArrowRight'){e.preventDefault();next();}else if(e.key==='ArrowLeft'){e.preventDefault();if(index>0)navigate(lesson.id,index-1);}else if(e.key.toLowerCase()==='r'){drawScene();}else if(e.key===' '){e.preventDefault();togglePause();}});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#lesson-title').focus();});
$('.brand').textContent=course.title;$('.brand').href=`#/${lessons[0].id}/1`;
$('.sidebar h2').textContent=course.tagline;$('.sidebar-intro').textContent=course.description;
$('.course-label span').textContent=`${lessons.length} lessons`;
$('#no-results').textContent='No matching lessons. Try another word.';
$('.small-note').textContent='Learning models are simplified. Review the lesson sources and stated assumptions.';
themeLabel();render();if(!location.hash)history.replaceState(null,'',`#/${lesson.id}/${index+1}`);
