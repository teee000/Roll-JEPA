'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const navLinks = $$('#nav a');
function menu(open) {
  $('#menu').setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false); });
document.addEventListener('keydown', e => { if(e.key==='Escape') menu(false); });
function activeNav() {
  const items=navLinks.filter(a=>$(a.hash).getBoundingClientRect().top < Math.max(155, innerHeight*.28));
  navLinks.forEach(a => a.removeAttribute('aria-current'));
  (items.at(-1)||navLinks[0]).setAttribute('aria-current','location');
}
addEventListener('scroll',activeNav,{passive:true});activeNav();

function choose(selector,i){
  $$(selector+' button').forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)));
}
function bindGroup(selector,handler) {
  $$(selector+' button').forEach((button,i)=>button.onclick=()=>{choose(selector,i);handler(i)});
}

// Parameter counts in millions. Keep the Figure 1 values shared across charts.
const piHalf = 'π₀.₅';
const sizes = {'OpenVLA-OFT-m':7000, 'ABot-M0':4200,'π₀':3300,[piHalf]:3300,
  'VLA-JEPA':2000,'Cosmos Policy':2000,'X-VLA':900,'Evo-World':870};
const results = [
 {name:'LIBERO', m:23, ref:'VLA-JEPA', rate:[97.3], other:[97.2],
  scope:'40 tasks · 2,000 trials',
  text:'The augmented policy succeeds in 1,946 trials at epoch 48. The base policy reaches 96.7% at epoch 44. Each suite has 500 trials.',
  detail:[['Goal',98.4],['Spatial',99.2],['Object',98.8],['Long',92.8]]},
 {name:'LIBERO-Plus', m:23, ref:piHalf, rate:[86.1], other:[85.7],
  scope:'7 perturbations · 10,030 trials',
  text:'The same checkpoint succeeds in 8,635 trials. The wrist-camera policy uses a task ID, so external camera and language changes leave its inputs unchanged.',
  detail:[['Camera',100],['Robot state',67.2],['Language',100],['Lighting',94.1],['Background',61.3],['Noise',100],['Layout',73.5]]},
 {name:'Meta-World MT50',m:28,ref:'Evo-World', rate:[91.7],other:[91.8],
  scope:'50 tasks · Two camera views',
  text:'The 28M policy averages 91.7% across tasks. Giving equal weight to each of the four difficulty tiers yields 88.8%.',
  detail:[['Easy',96.4],['Medium',83.6],['Hard',89.7],['Very hard',85.6]]},
 {name:'RoboTwin 2.0',m:26,ref:'ABot-M0',rate:[86.3,83.7],other:[86.1,85.1],
  scope:'50 bimanual tasks',
  text:'We evaluated the same 26M checkpoint in both settings. For each task, the training set includes 50 clean and 500 randomized demonstrations.',
  conditions:['Clean','Randomized']},
 {name:'DexJoCo',m:28,ref:piHalf,rate:[64.3],other:[63.7],
  scope:'6 single-arm dexterous tasks',
  text:'The 28M policy completes 193 of 300 trials with randomized object placement. We evaluate 50 trials per task with one seed.',
  detail:[['Click mouse',86],['Fold glasses',48],['Hammer nail',60],['Pick bucket',84],['Pinch tongs',20],['Water plant',88]]}
];
const showSize=n=>n>=1000?n/1000+'B':n+'M';
const rate=v=>v.toFixed(1)+'%';
const ratio=r=>Math.round(sizes[r.ref]/r.m);
const refLabels=r=>r.name==='DexJoCo'?r.ref+' (re-eval.)':r.ref;
const maxSize=Math.max(...results.map(r=>sizes[r.ref]));
const chart=$('#chart');
let selectedPair=3;
function bars(label,classes) {
  return '<div class="'+classes+'"><span>'+label+'</span><div class="bar" aria-hidden="true"><i style="width:0"></i></div><output></output></div>';
}
function connectDetail(i){
  const link=$('#open-result');
  link.textContent='Explore '+results[i].name+' results';
  link.onclick=()=>{choose('#bench',i);benchmark(i)};
}
function showPair(i){
  selectedPair=i;
  const r=results[i];
  choose('#chart',i);
  $('#compare-title').textContent=r.name;
  $('#ratio').innerHTML=ratio(r)+'<span>×</span>';
  $('#explain').textContent=r.ref+' has '+showSize(sizes[r.ref])+' parameters, about '+ratio(r)+' times as many as Roll-JEPA at '+showSize(r.m)+'.';
  $('#pair-scores').innerHTML='<table><thead><tr><th>Success</th><th>Roll-JEPA</th><th>'+r.ref+'</th></tr></thead><tbody>'+
    r.rate.map((v,k)=>'<tr><td>'+(r.conditions?.[k]||'Overall')+'</td><td>'+rate(v)+'</td><td>'+rate(r.other[k])+'</td></tr>').join('')+'</tbody></table>';
  $('#chart-note').textContent=['Roll-JEPA uses image augmentation.','We reuse the LIBERO checkpoint without further training.','The task mean for Evo-World is estimated from its reported tier scores.','We evaluated one checkpoint in both settings.','The reference score uses the re-evaluated multi-task checkpoint.'][i];
  connectDetail(i);
}
function modelBars(){
  const rail=(n,cls)=>'<span class="size-track '+cls+'"><i style="width:'+n/maxSize*100+'%"></i></span>';
  chart.innerHTML='<div class="size-key"><span>Benchmark</span><span class="key-models"><span>Roll-JEPA</span><span>Reference</span></span><span>Ratio</span></div>'+
  results.map(r=>'<button class="param-line" aria-controls="comparison-details" aria-label="'+r.name+', Roll-JEPA '+r.m+' million parameters. '+refLabels(r)+' '+showSize(sizes[r.ref])+', '+ratio(r)+' times as many.">'+
    '<span class="size-label"><b>'+r.name+'</b><span>'+refLabels(r)+'</span></span>'+
    '<span class="size-data">'+rail(r.m,'our-size')+'<span>'+showSize(r.m)+'</span>'+rail(sizes[r.ref],'')+'<span>'+showSize(sizes[r.ref])+'</span></span>'+
    '<span class="size-multiple">'+ratio(r)+'×</span></button>').join('')+
    '<p class="subtle chart-hint">Select a benchmark to compare success rates. All bars use the same linear scale.</p>';
  chart.setAttribute('aria-label','Model sizes by benchmark');
  bindGroup('#chart',showPair);showPair(selectedPair);
}
const liberoModels=[
 ['OpenVLA-OFT-m',97.6,67.9],['ABot-M0',98.6,80.5],['π₀',94.2,53.6],
 [piHalf,96.9,85.7],['Cosmos Policy',98.5,82.2],['VLA-JEPA',97.2,77.9],
 ['X-VLA',98.1,71.4],['Roll-JEPA',results[0].rate[0],results[1].rate[0]]
];
function compare(i){
  chart.classList.toggle('models',i===0);
  if(i===0){modelBars();return;}
  const r=results[i-1];
  $('#compare-title').textContent=r.name+' success';
  $('#ratio').innerHTML=r.rate[0].toFixed(1)+'<span>%</span>';
  $('#explain').textContent=i===1?'One augmented policy completes 1,946 of 2,000 trials across 40 tasks.':'The same augmented checkpoint completes 8,635 of 10,030 perturbed trials without additional training.';
  $('#pair-scores').replaceChildren();
  $('#chart-note').textContent=i===1?'The base policy reaches 96.7% after about two hours of training on one RTX 5090.':'Roll-JEPA scores 0.4 percentage points above π₀.₅ with about 1/143 as many parameters.';
  connectDetail(i-1);
  chart.setAttribute('aria-label',r.name+' success by method, from zero to 100 percent');
  chart.innerHTML=liberoModels.map(([model])=>bars(model+' <small>'+showSize(sizes[model]??r.m)+'</small>',model==='Roll-JEPA'?'chart-row ours':'chart-row')).join('');
  $$('.chart-row').forEach((row,n)=>{
    const val=liberoModels[n][i];
    row.querySelector('output').textContent=rate(val);
    row.querySelector('i').style.width=val+'%';
  });
}
bindGroup('#compare',compare);
compare(0);
$('.metrics a:first-child').onclick=()=>{choose('#compare',0);compare(0)};
if(!reduced){
  const monitor=new IntersectionObserver(([item])=>{
    if(!item.isIntersecting)return;
    $$('#chart i').forEach((el,i)=>el.animate([{transform:'scaleX(0)',transformOrigin:'left'},{transform:'scaleX(1)',transformOrigin:'left'}],{duration:620,delay:24*i,fill:'backwards',easing:'cubic-bezier(.22,.68,.29,1)'}));
    monitor.disconnect();
  },{threshold:.16});monitor.observe(chart);
}

const trainText=$('#mode-note').textContent;
$('.action-strip').innerHTML='<i></i>'.repeat(16);
bindGroup('#mode',i=>{
  $('#flow').classList.toggle('inf',i===1);
  $('#loss').textContent=i?'16 predicted actions':'Action loss';
  $('#mode-note').textContent=i?'At inference, the encoder processes one wrist image. The action head combines the visual token with the end-effector pose and task ID to produce all 16 actions in parallel. The future branch and latent predictor are absent.':trainText;
});
$('#bench').innerHTML=results.map(r=>'<button aria-controls="breakdown"><span>'+r.name+'</span><strong>'+r.rate.map(rate).join(' / ')+'</strong><small>'+(r.conditions?'Clean / Randomized · ':'')+showSize(r.m)+'</small></button>').join('');
$('.benchmark').id='breakdown';
function benchmark(i){
  const r=results[i], data=r.detail||r.conditions.map((label,k)=>[label,r.rate[k]]);
  $('#score').classList.toggle('dual',r.rate.length>1);
  $('#score').innerHTML=r.rate.map(v=>v.toFixed(1)+'<span>%</span>').join('<em> / </em>');
  $('#scope').textContent=r.scope;
  $('#protocol').textContent=r.text;
  $('#scores').innerHTML=data.map(([name,v])=>bars(name,'score-row')).join('');
  $$('.score-row').forEach((row,index)=>{
    const value=data[index][1];row.querySelector('output').textContent=rate(value);
    const el=row.querySelector('i');el.style.width=value+'%';
    if(!reduced)el.animate([{transform:'scaleX(0)',transformOrigin:'left'},{transform:'scaleX(1)',transformOrigin:'left'}],{duration:570,easing:'ease-out'});
  });
}
bindGroup('#bench',benchmark);choose('#bench',0);benchmark(0);
$$('[data-result]').forEach(a=>a.onclick=()=>{const i=Number(a.dataset.result);choose('#bench',i);benchmark(i)});

const physicalTrials = {plug:[29,34],block:[32,38]};
const attempts=50;
const percent=x=>Math.round(100*x/attempts);
for(const el of $$('.trial-comparison')){
  const [base,ours]=physicalTrials[el.dataset.task];
  el.innerHTML=[base,ours].map((v,i)=>'<div class="trial-line"><span>'+(i?'Roll-JEPA':'No future prediction')+'</span><div aria-hidden="true"><i style="width:'+percent(v)+'%"></i></div><b>'+percent(v)+'%</b><small>'+v+'/'+attempts+'</small></div>').join('')+
    '<div class="gain"><b>+'+(percent(ours)-percent(base))+'</b><span>percentage <br>points</span></div>';
}
$('.pc-grid').innerHTML='<i></i>'.repeat(384);

// Each lossless sheet has one camera row and a matching attention row.
// Read only the selected task. A slow request cannot overwrite a newer selection.
const task = $('#task'), sheets = $('#sheets');
const sheetFor = t => 'assets/attention/'+t.id+'.webp';
let revision=0;
for(const item of [...attentionTasks].sort((a,b)=>a.name.localeCompare(b.name,'en'))){
 task.add(new Option(item.name,item.id));
}
task.value='place_shoe';
$('.task-lab span').textContent=attentionTasks.length+' tasks';
function showTask(){
  const item=attentionTasks.find(t=>t.id===task.value);
  if(!item)return;
  const ver=++revision, url=sheetFor(item);
  const {steps,name}=item;
  const view=document.createElement('div');
  view.className='task-grid';
  view.style.setProperty('--n',String(steps.length));
  view.style.setProperty('--sheet','url("'+url+'")');
  view.innerHTML='<div class="labels" aria-hidden="true"><span>Camera</span><span>Attention</span></div>';
  steps.forEach((s,i)=>{
    const col=document.createElement('figure');
    col.className='time-pair';
    col.style.setProperty('--offset',(100*i/(steps.length-1))+'%');
    col.innerHTML='<figcaption>Step '+s+'</figcaption><div class="camera-cell" role="img"></div><div class="map-cell" role="img"></div>';
    col.children[1].setAttribute('aria-label',name+', camera, step '+s);
    col.children[2].setAttribute('aria-label',name+', mean attention, step '+s);
    view.append(col);
  });
  sheets.setAttribute('aria-busy','true');
  sheets.setAttribute('aria-label',name+' · '+steps.length+' pairs');
  sheets.replaceChildren(view);
  const img=new Image();
  img.onload=()=>{
    if(ver!==revision)return;
    view.classList.add('ready');
    sheets.setAttribute('aria-busy','false');
  };
  img.onerror=()=>{
    if(ver!==revision)return;
    const retry=document.createElement('button');
    retry.className='pill';
    retry.textContent='Retry loading '+name;
    retry.onclick=showTask;
    sheets.replaceChildren(retry);
    sheets.setAttribute('aria-busy','false');
  };
  img.src=url;
}
task.addEventListener('change',showTask);
showTask();

function putVideo(el,config){
 const v=document.createElement('video');
 v.controls=!config.poster;v.playsInline=true;v.preload='none';v.loop=true;v.muted=true;v.defaultMuted=true;
 v.setAttribute('aria-label',config.title+' demonstration');
 if(config.poster)v.poster=config.poster;
 else v.preload='metadata';
 v.src=config.src;
 const fallback=document.createElement('a');
 fallback.href=config.src;fallback.textContent='Open '+config.title+' video';
 v.append(fallback);
 v.addEventListener('play',()=>$$('video:not(.flight-clip)').forEach(other=>{if(other!==v)other.pause()}));
 v.addEventListener('error',()=>{
  const a=fallback.cloneNode(true);
  a.className='text-link';el.replaceChildren(a);
 },{once:true});
 el.querySelector('video')?.pause();
 el.replaceChildren(v);
 if(config.poster) {
  const launch=document.createElement('button');
  launch.className='start-video';
  launch.type='button';
  launch.dataset.duration=config.duration;
  launch.setAttribute('aria-label','Play '+config.title+' demonstration');
  launch.innerHTML='<span><svg aria-hidden="true"><use href="#play"/></svg></span>';
  function showControls(){
   v.controls=true;
   if(document.activeElement===launch)v.focus({preventScroll:true});
   launch.remove();
  }
  launch.onclick=()=>v.play().catch(showControls);
  v.addEventListener('play',showControls,{once:true});
  el.classList.add('with-poster');
  el.append(launch);
 }
 return v;
}
const movies=[demoMedia.dexjoco,demoMedia.metaworld];
const switcher=$('#movie-nav'), timeline=$('#movie-chapters');
function setChapters(video,chapters=[]) {
 timeline.replaceChildren();
 timeline.hidden=!chapters.length;
 timeline.parentElement.classList.toggle('has-chapters',!!chapters.length);
 if(!chapters.length)return;
 const buttons=chapters.map(([time,label])=>{
  const button=document.createElement('button'), clock=document.createElement('span');
  button.type='button';
  clock.textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  button.append(clock,label);
  button.onclick=()=>{
   // Seek just inside the first frame, including when metadata hasn't loaded yet.
   const seek=()=>{video.currentTime=time+.01};
   if(video.readyState)seek();
   else video.addEventListener('loadedmetadata',seek,{once:true});
   video.play().catch(()=>video.focus({preventScroll:true}));
  };
  timeline.append(button);
  return button;
 });
 let active=-1;
 function highlight(){
  const i=chapters.reduce((current,[t],index)=>video.currentTime+.001>=t?index:current,0);
  if(active===i)return;
  if(active>=0)buttons[active].removeAttribute('aria-current');
  buttons[i].setAttribute('aria-current','true');
  active=i;
 }
 video.addEventListener('timeupdate',highlight);
 video.addEventListener('seeked',highlight);
 highlight();
}
let currentMovie;
function selectDemo(i) {
 const movie=movies[i];
 if(currentMovie===movie)return;
 currentMovie=movie;
 $('#movie-title').textContent=movie.title;
 $('#movie-details').textContent=movie.description;
 const video=putVideo($('#demo-player'), movie);
 setChapters(video,movie.chapters);
 choose('#movie-nav',i);
}
switcher.hidden=false;
movies.forEach((entry,i)=>{
 const button=document.createElement('button');
 button.type='button';
 button.textContent=entry.title;
 button.onclick=()=>selectDemo(i);
 switcher.append(button);
});
selectDemo(0);
for(const id of ['plug','block'])putVideo($('#'+id+'-player'),demoMedia[id]);

function control(selector,playing,noun){
 const b=$(selector);b.setAttribute('aria-label',(playing?'Pause ':'Play ')+noun);b.querySelector('use').setAttribute('href',playing?'#pause':'#play');
}


// The separate method overview does not control the static attention gallery.
const film=$('#overview-player'), scr=$('#screen'), playhead=$('#film-time');
let playing=false, start=0, current=0, pending, scene=-1;
const shots=[
 '<img src="assets/wordmark.svg" alt="Roll-JEPA"><p>How much of a scene must a robot keep to act precisely?</p>',
 '<h3>Eight pairs of neurons</h3>'+$('.neural').outerHTML+'<p>One dragonfly visual pathway encodes the direction of a moving target.</p>',
 '<h3>Predict the future in four steps</h3><div class="steps"><i>P</i><i>P</i><i>P</i><i>P</i></div><p>Each update uses four expert actions. Only the final prediction is matched to a future observation.</p>',
 '<h3>Retaining 32 principal components</h3><strong>113 / 120</strong><p>LIBERO successes after reconstructing the 384-dimensional token from its leading 32 principal components.</p>',
 '<h3>LIBERO inference</h3><strong>19.88M</strong><p>Removing the predictor and action projection reduces the LIBERO model from 23.18M to 19.88M parameters. A single forward pass produces 16 actions.</p>',
 '<h3>40 tasks, one policy</h3><strong>97.3%</strong><p>The augmented LIBERO policy reaches 86.1% on LIBERO-Plus without any further training.</p>'
];
function paintFilm(){
 const i=Math.min(5,Math.floor(current/5));
 if(i!==scene){scr.innerHTML='<div class="shot '+(i===0?'cover':'')+'">'+shots[i]+'</div>';scene=i;}
 if(i===2){scr.querySelectorAll('.steps i').forEach((el,j)=>el.style.opacity=(current-10)>=j*1.2?1:.25)}
 playhead.value=current;
 $('#stamp').textContent='0:'+String(Math.floor(current)).padStart(2,'0')+' / 0:30';
}
function tick(now){
 if(!playing)return;
 current=Math.min(30,Math.max(0,(now-start)/1000));paintFilm();
 if(current>=30)setPlaying(false);else pending=requestAnimationFrame(tick);
}
function setPlaying(p){
 cancelAnimationFrame(pending);playing=p;
 if(playing){if(current>=30)current=0;start=performance.now()-current*1000;pending=requestAnimationFrame(tick)}
 control('#film-toggle',p,'overview');
 scr.getAnimations({subtree:true}).forEach(a=>{ if(a.animationName==='fadein') a.finish(); else if(p) a.play(); else a.pause(); });
}
playhead.oninput=()=>{current=Number(playhead.value);paintFilm();setPlaying(playing&&current<30)};
$('#film-toggle').onclick=()=>setPlaying(!playing);
$('[data-overview]').onclick=()=>{$$('video').forEach(v=>v.pause());current=0;scene=-1;film.showModal();paintFilm();setPlaying(true)};
$('#close-film').onclick=()=>film.close();
film.onclick=e=>{if(e.target===film)film.close()};
film.addEventListener('close',()=>{setPlaying(false);scr.replaceChildren()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(film.open)setPlaying(false)}});


// Both high-speed excerpts can play together. Defer media loading to the
// viewport and preserve a visitor's pause choice across scroll and tab changes.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
for (const clip of $$('.flight-clip')) {
  const button=clip.nextElementSibling;
  const name=clip.closest('figure').querySelector('h3').textContent.toLowerCase();
  let inView=false, requested=null;
  clip.controls=false;
  clip.defaultMuted=clip.muted=true;
  button.hidden=false;
  const updateButton=()=>control('[aria-controls="'+clip.id+'"]',!clip.paused,name);
  function syncClip() {
    const shouldPlay=(requested ?? !motionPreference.matches) && inView && !document.hidden && !film.open;
    if(!shouldPlay) { clip.pause(); return; }
    if(clip.paused) clip.play().catch(updateButton);
  }
  button.addEventListener('click',()=>{
    requested=clip.paused;
    syncClip();
  });
  clip.addEventListener('play',updateButton);
  clip.addEventListener('pause',updateButton);
  clip.addEventListener('error',()=>{button.hidden=true;clip.controls=true});
  film.addEventListener('close',syncClip);
  document.addEventListener('visibilitychange',syncClip);
  motionPreference.addEventListener('change',()=>{requested=null;syncClip()});
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting && entry.intersectionRatio>=0.08;
      syncClip();
    },{threshold:[0,.08]}).observe(clip);
  }else{
    inView=true;
    syncClip();
  }
}
