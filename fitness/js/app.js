import{MOVES,PICS,ANGLES,drawFig}from'./figures.js';
import*as store from'./store.js';
import{SLOTS,FLOOR,cal,planned,round,target,check,groceries,find}from'./meals.js';
import{FOODS}from'./foods.js';
import{understand,perDay}from'./speak.js';
import{RECIPES,QUICK,OUT,PARTS,BLENDS,BLEND_NOTE,plateFrom,plateItems,plateSteps}from'./ideas.js';
const $=s=>document.querySelector(s),view=$('#view');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>';
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const TABS=[['today','Today',ico('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>')],
['workouts','Workouts',ico('<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>')],
['meals','Meals',ico('<path d="M3 11h18a9 9 0 0 1-6 8.5H9A9 9 0 0 1 3 11zM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>')],
['progress','Progress',ico('<path d="M4 4v16h16M8 14l4-4 3 3 5-6"/>')]];

/* ---- dates: always local, as YYYY-MM-DD ---- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const at=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const today=()=>iso(new Date());
const add=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return iso(d)};
const gap=(a,b)=>Math.round((at(b)-at(a))/864e5);
const fmt=(s,o)=>at(s).toLocaleDateString('en-US',o);
const DAY={weekday:'long'},MD={month:'long',day:'numeric'},WMD={weekday:'short',month:'short',day:'numeric'},SMD={month:'short',day:'numeric'};
/* weeks run Sunday to Saturday */
const weekStart=s=>add(s,-at(s).getDay());

/* ---- state ---- */
const COLS=['settings','plans','workouts','recipes','weights','sessions','ticks','activities','eats','usuals','foods'];
const S={tab:'today',day:null,pick:null,recipe:null,meal:'plan',mday:null,also:null,copying:null,q:'',ideas:'week',cook:null,wslot:'dinner',wmsg:'',plate:{protein:'chicken-breast',potato:'sweet-potato',veg:'broccoli-crown',blend:'chili-lime',way:'air'},range:30,stretch:false,holds:{},draft:null,note:null,confirm:null,short:{},form:null,
 data:Object.fromEntries(COLS.map(c=>[c,{}])),err:null,garmin:null};
let dirty=false;
const cfg=()=>S.data.settings.main||{goal:0,start:today()};
const lb=n=>Number(n).toFixed(1);

/* the store keeps a copy on this phone and sends it to the sheet when online */
function save(col,id,data){
  if(data===null)delete S.data[col][id];else S.data[col][id]=data;
  return store.write(col+'/'+id,data)}

/* ---- plan lookups ---- */
const plans=()=>Object.values(S.data.plans).sort((a,b)=>a.start<b.start?-1:1);
const planDay=d=>{let hit=null;for(const p of plans())for(const x of p.days)if(x.date===d)hit={p,x};return hit};
const recipes=()=>({...RECIPES,...S.data.recipes});
const recipe=id=>S.data.recipes[id]||RECIPES[id];
const weights=()=>Object.values(S.data.weights).filter(w=>w.lb>0).sort((a,b)=>a.date<b.date?-1:1);
const avgAt=(ws,d)=>{const from=add(d,-6),x=ws.filter(w=>w.date>=from&&w.date<=d);return x.length?x.reduce((s,w)=>s+w.lb,0)/x.length:null};
const firstDay=()=>{const p=plans()[0];return p?p.days[0].date:cfg().start};

/* ---- Today ---- */
/* top of the home screen: type today's weight, then see it, with the trend and the goal underneath */
function weightHTML(d){
  const c=cfg(),w=S.data.weights[d],ws=weights(),prev=ws.filter(x=>x.date<d).pop();
  if(d<c.start)return `<p class="wnote">Your first weigh-in is ${esc(fmt(c.start,{weekday:'long',month:'long',day:'numeric'}))}.</p>`;
  let h;
  if(d>today())h=`<p class="wnote">You can add this weight on ${esc(fmt(d,DAY))}.</p>`;
  else if(!w||S.ew===d){
    const v=S.draft?.d===d?S.draft.v:w?lb(w.lb):'';
    h=`<div class="entry"><input id="lb" inputmode="decimal" autocomplete="off" maxlength="6" aria-label="Weight in pounds" placeholder="000.0" value="${esc(v)}"><span>lb</span><button data-a="saveW">Save</button></div>
    <p class="wnote" role="status">${S.confirm?.d===d?`That's ${lb(Math.abs(S.confirm.diff))} lb from your last weigh-in. <button data-a="saveSure">Yes, save it</button>`:S.note?esc(S.note):d===today()?'Type what the scale says this morning.':`Type your weight for ${esc(fmt(d,DAY))}.`}</p>`}
  else{
    const x=prev&&w.lb-prev.lb,on=prev&&(gap(prev.date,d)<7?fmt(prev.date,DAY):fmt(prev.date,SMD));
    h=`<div class="saved"><b>${lb(w.lb)}</b><span>lb<br><button data-a="editToday">Change</button></span></div>
    <p class="wnote" role="status">${!prev?'Your first weigh-in is saved.':Math.abs(x)<.05?`Same as ${esc(on)}`:`${lb(Math.abs(x))} lb ${x<0?'down':'up'} from ${esc(on)}`}</p>`}
  return h+trendHTML(d,ws)+goalHTML(ws)}
/* the last 14 weigh-ins up to this day; a dashed ring marks a day still waiting for its number */
function trendHTML(d,ws){
  const p=ws.filter(w=>w.date<=d).slice(-14);if(p.length<2)return '';
  const W=376,B=120,v=p.map(w=>w.lb),lo=Math.min(...v)-.6,hi=Math.max(...v)+.6,from=p[0].date,l=p[p.length-1],X=z=>8+(W-60)*gap(from,z)/gap(from,d),Y=n=>12+(B-40)*(hi-n)/(hi-lo),open=l.date!==d&&d<=today();
  return `<svg class="trend" viewBox="0 0 ${W} ${B}" role="img" aria-label="Weight from ${esc(fmt(from,MD))} to ${esc(fmt(l.date,MD))}: ${lb(p[0].lb)} to ${lb(l.lb)} pounds"><path d="M${p.map(w=>`${X(w.date).toFixed(1)} ${Y(w.lb).toFixed(1)}`).join('L')}"/>${p.map(w=>`<circle cx="${X(w.date).toFixed(1)}" cy="${Y(w.lb).toFixed(1)}" r="${w===l?7:3.5}"/>`).join('')}${open?`<circle class="wait" cx="${X(d)}" cy="${Y(l.lb).toFixed(1)}" r="8"/>`:''}<text x="${Math.min(W,X(l.date)+(open?0:14))}" y="${(Y(l.lb)+(open?24:5)).toFixed(1)}" text-anchor="${open?'middle':'start'}">${lb(l.lb)}</text><text x="8" y="${B-2}">${esc(fmt(from,SMD))}</text>${gap(from,d)>2?`<text x="${X(d)}" y="${B-2}" text-anchor="middle">${esc(fmt(d,SMD))}</text>`:''}</svg>`}
/* first weigh-in to goal, by the 7-day average */
function goalHTML(ws){
  const goal=+cfg().goal;if(!ws.length||!goal)return '';
  const from=ws[0].lb,now=avgAt(ws,ws[ws.length-1].date),left=now-goal,done=from>goal?Math.max(0,Math.min(1,(from-now)/(from-goal))):left<=0?1:0;
  return `<div class="goalbar" aria-hidden="true"><i style="width:${done*100}%"></i></div><p class="ends"><span>Started at ${lb(from)}</span><span>${left>0?`${lb(left)} lb to ${lb(goal).replace('.0','')}`:'Goal reached'}</span></p>`}
const setsFor=(e,x)=>Math.min(e.sets,x?.maxSets||9);
function today_(){
  const t=today(),first=firstDay();
  if(!S.day)S.day=t<first?first:t;
  const d=S.day,hit=planDay(d),x=hit?.x,rel=d===t?'Today':d===add(t,1)?'Tomorrow':d===add(t,-1)?'Yesterday':fmt(d,MD);
  let h=`<div class="band"><div class="wrap top"><div class="row between daynav"><button data-a="day" data-n="-1" aria-label="Previous day" ${d<=first?'disabled':''}>‹</button><h1>${esc(fmt(d,DAY))}<small>${esc(rel)}${rel===fmt(d,MD)?'':', '+esc(fmt(d,SMD))}</small></h1><button data-a="day" data-n="1" aria-label="Next day">›</button></div>${weightHTML(d)}</div></div><div class="wrap">`;
  if(d!==t&&t>=first)h+=`<p style="margin-top:14px"><button class="link" data-a="goToday">Back to today</button></p>`;
  if(x){
    if(x.kind==='gym'){const w=S.data.workouts[x.workout],s=S.data.sessions[d];
      h+=`<section><h2>${s?.doneAt?'Workout done':'Gym after work'}</h2><button class="task" data-a="openW" data-d="${d}"><span><h3>${esc(w?.name)}</h3><em>${s?.doneAt?'Finished '+esc(new Date(s.doneAt).toLocaleDateString('en-US',WMD)):esc(w?.focus)}</em></span><span class="go" aria-hidden="true">›</span></button></section>`}
    else h+=`<section><h2>${esc(x.title)}</h2>${x.move?`<p style="margin-top:8px">${esc(x.move)}</p>`:''}${x.kind==='prep'?`<p style="margin-top:8px">${esc(x.note)}</p>`:''}${x.prep?x.prep.map(id=>{const r=recipe(id);return `<button class="item" data-a="recipe" data-id="${esc(id)}"><span><strong>${esc(r?.name)}</strong><em>${esc(r?.mins)} minutes, makes ${esc(r?.makes)}</em></span><span class="go" aria-hidden="true">›</span></button>`}).join(''):''}${x.order?`<p class="call">${esc(x.order)}</p>`:''}</section>`;
    if(x.stretch&&stretch())h+=`<section><h2>${stretched(d)?'Stretching done':'Stretch'}</h2><button class="task" data-a="openStretch"><span><h3>${esc(stretch().name)}</h3><em>${esc(stretch().focus)}</em></span><span class="go" aria-hidden="true">›</span></button></section>`;
    if(x.note&&x.kind!=='prep')h+=`<p class="call">${esc(x.note)}</p>`;
  }else h+=`<section><h2>${d<first?'Not started yet':'No workout planned yet'}</h2><p style="margin-top:8px">New workouts are added after each Sunday check-in. Until then, repeat last week's workouts at the weights the app suggests.</p></section>`;
  h+=dayMealsHTML(d);
  if(t>=cfg().start&&d>=cfg().start&&d<=t)h+=activityHTML(d);
  return h+'</div>'}
function activityHTML(d){
  const list=Object.entries(S.data.activities).filter(([,a])=>a.date===d);
  return `<section><h2>Ride, soccer, hike or walk</h2>${list.map(([id,a])=>`<div class="item"><span><strong>${esc(a.type)}</strong><em>${esc(a.min)} minutes${a.mi?`, ${esc(a.mi)} miles`:''}</em></span><button class="link" data-a="delAct" data-id="${esc(id)}">Remove</button></div>`).join('')}
  <div class="field"><select id="aType" aria-label="Activity">${['Ride','Soccer','Hike','Walk','Other'].map(o=>`<option>${o}</option>`).join('')}</select><input id="aMin" inputmode="numeric" placeholder="Minutes" aria-label="Minutes"><input id="aMi" inputmode="decimal" placeholder="Miles" aria-label="Miles, optional"></div>
  <button class="btn line wide" style="margin-top:10px" data-a="addAct">Add activity</button><p class="small" role="status" id="aMsg"></p></section>`}

/* ---- Workouts ---- */
const gymDays=()=>plans().flatMap(p=>p.days.filter(x=>x.kind==='gym'));
function pickDay(){
  const g=gymDays();if(!g.length)return null;
  if(S.pick&&g.some(x=>x.date===S.pick))return S.pick;
  const t=today();
  return (g.find(x=>x.date===t)||g.find(x=>x.date>=t&&!S.data.sessions[x.date]?.doneAt)||g[g.length-1]).date}
function lastFor(id,before){
  const ks=Object.keys(S.data.sessions).filter(k=>k<before).sort().reverse();
  for(const k of ks){const s=(S.data.sessions[k].sets?.[id]||[]).filter(z=>z.d);if(s.length)return{date:k,s}}
  return null}
function suggest(e,date){
  const l=lastFor(e.id,date);
  if(e.time)return{w:null,txt:l?`Last time: ${Math.max(...l.s.map(z=>+z.r||0))} seconds. Try for 5 more.`:`Hold for ${e.lo} to ${e.hi} seconds.`};
  if(e.bw)return{w:null,txt:l?`Last time: ${l.s.map(z=>z.r).join(', ')} reps. Aim for ${e.hi} on every set.`:`Bodyweight. Stop 2 or 3 reps before your form slips.`};
  if(!l)return{w:e.start,txt:`Start with ${e.start} ${e.unit}. If you can't reach ${e.lo} reps, drop ${e.step} lb. If you could do 5 more, add ${e.step} lb.`};
  const w=Math.max(...l.s.map(z=>+z.w||0)),top=l.s.every(z=>+z.r>=e.hi&&+z.w>=w),reps=l.s.map(z=>z.r).join(', ');
  const isDb=!/stack/.test(e.unit);
  if(top&&isDb&&w>=50)return{w,txt:`Last time: ${w} lb for ${reps}. Stay at 50 and lower for a count of three.`};
  if(top)return{w:w+e.step,txt:`Last time: ${w} lb for ${reps}. Go up to ${w+e.step} lb today.`};
  return{w,txt:`Last time: ${w} lb for ${reps}. Same weight, aim for ${e.hi} reps on every set.`}}
function sess(date){
  const x=planDay(date).x,s=S.data.sessions[date];
  return s?JSON.parse(JSON.stringify(s)):{date,workout:x.workout,short:false,sets:{}}}
function rowsFor(e,x,s,short){
  const n=setsFor(e,x)+(s?.extra?.[e.id]||0),have=s?.sets?.[e.id]||[],sg=suggest(e,x.date);
  return Array.from({length:Math.max(n,have.filter(z=>z?.d).length)},(_,i)=>have[i]||{w:have[i-1]?.w??sg.w,r:'',d:false})}
function counter(e,rs,can){
  const n=rs.filter(z=>z.d).length,next=rs.findIndex(z=>!z.d);
  return `<div class="count"><output>${n} / ${rs.length}<small>sets done</small></output>${next<0?`<span class="full">${CHECK}All sets done</span>`:`<button class="btn" data-a="next" data-e="${e.id}" data-j="${next}" ${can?'':'disabled'}>Finish set ${next+1}</button>`}</div><div class="pips" aria-hidden="true">${rs.map(z=>`<i class="${z.d?'on':''}"></i>`).join('')}</div>`}
function workouts_(){
  if(S.stretch&&stretch())return stretchHTML();
  const date=pickDay();
  if(!date)return `<div class="band"><div class="wrap top"><h1>Workouts</h1><p>Your plan hasn't loaded yet.</p></div></div>`;
  const {p,x}=planDay(date),w=S.data.workouts[x.workout],s=S.data.sessions[date],short=S.short[date]??s?.short??false;
  const can=today()>=cfg().start;
  let h=`<div class="band"><div class="wrap top"><h1>${esc(w.name)}</h1><p>${esc(w.focus)}. ${esc(fmt(date,WMD))}.</p>
  <div class="seg" role="group" aria-label="Workout day">${p.days.filter(z=>z.kind==='gym').map(z=>`<button data-a="pick" data-d="${z.date}" aria-pressed="${z.date===date}">${esc(fmt(z.date,{weekday:'short'}))}${S.data.sessions[z.date]?.doneAt?' ✓':''}</button>`).join('')}</div>
  <div class="seg" role="group" aria-label="Workout length"><button data-a="len" data-v="0" aria-pressed="${!short}">1 hour</button><button data-a="len" data-v="1" aria-pressed="${short}">30 min, cardio only</button></div></div></div><div class="wrap">`;
  if(!can)h+=`<p class="call">Look around now. Logging opens ${esc(fmt(cfg().start,{weekday:'long',month:'long',day:'numeric'}))}.</p>`;
  const pairs=short?[]:[...new Set(w.exercises.map(e=>e.pair))];
  h+=pairs.map((n,i)=>{const es=w.exercises.filter(e=>e.pair===n);
    return `<div class="pair"><h2>${n===9?'Abs':`Weights, pair ${i+1}`}</h2><p>${n===9?`One set of each, then go around again.`:'Do a set of the first, then a set of the second. Repeat.'}</p>${es.map(e=>{const rs=rowsFor(e,x,s,short),sg=suggest(e,date);
      return `<div class="ex"><h3>${esc(e.name)}</h3>${MOVES[e.id]?`<p class="works">Works your <b>${esc(MOVES[e.id].m)}</b></p>`:''}<p class="small soft">${rs.length} sets of ${e.lo} to ${e.hi} ${e.time?'seconds':'reps'}${e.side?', '+esc(e.side):''}. Rest ${e.rest} seconds.</p>${figHTML(e)}<details><summary>Tips</summary><p class="cue">${esc(e.cue)}</p><p class="how">${esc(e.how)}</p></details><p class="hint">${esc(sg.txt)}</p>${counter(e,rs,can)}
      ${rs.map((z,j)=>`<div class="set ${e.time||e.bw?'t':''}"><span>Set ${j+1}</span>${e.time||e.bw?'':`<div class="fld"><input id="w-${e.id}-${j}" data-e="${e.id}" data-j="${j}" data-k="w" inputmode="decimal" aria-label="${esc(e.name)} set ${j+1} weight" value="${esc(z.w??'')}" ${can?'':'disabled'}><i>lb</i></div>`}<div class="fld"><input id="r-${e.id}-${j}" data-e="${e.id}" data-j="${j}" data-k="r" inputmode="numeric" aria-label="${esc(e.name)} set ${j+1} ${e.time?'seconds':'reps'}" placeholder="${e.hi}" value="${esc(z.r??'')}" ${can?'':'disabled'}><i>${e.time?'sec':'reps'}</i></div><button class="tick" data-a="tick" data-e="${e.id}" data-j="${j}" data-rest="${e.rest}" aria-pressed="${!!z.d}" aria-label="${esc(e.name)} set ${j+1} done" ${can?'':'disabled'}>${CHECK}</button></div>`).join('')}${can?`<button class="link" style="margin-top:4px" data-a="more" data-e="${e.id}">Add a set</button>`:''}</div>`}).join('')}</div>`}).join('');
  const cd=s?.cardio;
  h+=`<section><h2>${esc(w.cardio.title)}</h2><ul class="plain">${w.cardio.steps.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>${cd?`<div class="count"><output>${esc(cd.min)}<small>minutes done</small></output><button class="link" data-a="uncardio">Change</button></div>`:`<div class="field"><div class="fld" style="width:130px"><input id="cmin" style="padding-right:44px" inputmode="numeric" aria-label="Cardio minutes" value="${esc(w.cardio.min)}" ${can?'':'disabled'}><i>min</i></div><button class="btn" style="flex:1;background:var(--brand);color:#fff" data-a="cardio" ${can?'':'disabled'}>Finish cardio</button></div>`}</section>`;
  h+=`<section>${s?.doneAt?`<h2>Done</h2><p style="margin-top:6px">${s.cardio?`${esc(s.cardio.min)} minutes of cardio. `:''}Saved ${esc(new Date(s.doneAt).toLocaleDateString('en-US',WMD))}. It felt ${esc(s.feel)}.</p><p><button class="link" data-a="undone">Reopen this workout</button></p>`:`<h2>How did it feel?</h2><p class="soft small" style="margin-top:4px">Tap one to save the workout.</p><div class="seg plain">${['too easy','about right','too hard'].map(f=>`<button data-a="finish" data-f="${f}" ${can?'':'disabled'}>${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div>`}
  <p class="small soft" style="margin-top:16px">Missed a day? Skip it and do the next one. Stop and get medical care if you feel chest pain, dizziness, faintness or sharp pain.</p>${stretch()?'<button class="btn line wide" style="margin-top:16px" data-a="openStretch">Open the stretch routine</button>':''}${CREDIT}</section>`;
  return h+'</div>'}

/* start and finish side by side, then a second angle where the first one hides the grip or elbows */
const svg=(f,k)=>`<svg viewBox="0 0 240 200" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawFig(f,k)}</svg>`;
const pic=(id,k)=>`<i style="--r:${PICS[id][1]};-webkit-mask-image:url(images/moves/${id}-${k+1}.svg);mask-image:url(images/moves/${id}-${k+1}.svg)"></i>`;
function pairHTML(name,n,draw,cap,wide){
  return `<div class="figs${n>1&&!wide?'':' one'}">${Array.from({length:n},(_,k)=>`<figure role="img" aria-label="${esc(name)}, ${n>1?k?'finish':'start':'position'}${cap?', second angle':''}">${draw(k)}${n>1?`<figcaption>${k?'Finish':'Start'}</figcaption>`:''}</figure>`).join('')}</div>${cap&&cap!==true?`<p class="small soft">${esc(cap)}</p>`:''}`}
function figHTML(e){
  const a=ANGLES[e.id],draw=(f,cap)=>pairHTML(e.name,f.B?2:1,k=>svg(f,k),cap);
  if(e.fig)return draw(e.fig);
  return (PICS[e.id]?pairHTML(e.name,PICS[e.id][0],k=>pic(e.id,k),'',PICS[e.id][1]>1):MOVES[e.id]?draw(MOVES[e.id]):'')+(!a?'':a.startsWith('pic:')?pairHTML(e.name,2,k=>pic(a.slice(4),k),'From the front, shown standing'):draw(MOVES[a],true))}
/* zoom each drawn pair in on the person; both frames share one crop so they line up. Wide ones stack. */
function fitFigs(){
  for(const g of document.querySelectorAll('.figs')){const s=[...g.querySelectorAll('svg')];if(!s.length)continue;
    const b=s.flatMap(v=>[...v.children].filter(c=>!c.classList.contains('floor')).map(c=>c.getBBox())),x=Math.min(...b.map(q=>q.x))-14,y=Math.max(0,Math.min(...b.map(q=>q.y))-12),w=Math.max(...b.map(q=>q.x+q.width))+14-x,h=Math.min(200,Math.max(...b.map(q=>q.y+q.height))+12)-y;
    for(const v of s){v.setAttribute('viewBox',`${x} ${y} ${w} ${h}`);v.style.setProperty('--r',w/h)}
    if(w/h>1.3)g.classList.add('one')}}
const CREDIT='<p class="small soft credit">Line drawings by <a href="https://github.com/everkinetic/data">Everkinetic</a> and <a href="https://github.com/bryllim/workout-guide">Bryl Lim</a>, cropped and recolored, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>';

/* ---- stretch routine: a workouts row with kind "stretch", opened from any day ---- */
const stretch=()=>S.data.workouts.stretch;
const stretched=d=>Object.values(S.data.activities).some(a=>a.type==='Stretch'&&a.date===d);
const holds=e=>e.rounds*(e.sides?2:1);
function stretchHTML(){
  const w=stretch(),done=stretched(today());
  return `<div class="band"><div class="wrap top"><h1>${esc(w.name)}</h1><p>${esc(w.focus)}</p></div></div><div class="wrap"><p class="call">${esc(w.note)}</p>
  ${w.exercises.map(e=>{const n=S.holds[e.id]||0,t=holds(e),side=e.sides?n%2?'right side':'left side':'',what=e.reps?`${e.reps} slow reps`:`${e.hold} seconds`;
    return `<div class="ex"><h2>${esc(e.name)}</h2><p class="works">Stretches your <b>${esc(MOVES[e.id]?.m||e.area)}</b></p>${figHTML(e)}<p class="cue">${esc(e.cue)}</p>
    <div class="count"><output>${n} / ${t}<small>${e.reps?'sides':'holds'} done</small></output>${n<t?`<button class="btn" data-a="hold" data-e="${esc(e.id)}">${e.reps?`Finish ${side}`:`Start ${side}`}<small>${what}</small></button>`:`<span class="full">${CHECK}Done</span>`}</div></div>`}).join('')}
  <section>${done?'<h2>Stretching saved</h2>':`<button class="btn wide" data-a="stretched">Save stretching</button>`}${CREDIT}</section></div>`}

/* ---- Meals ---- */
const num=v=>Math.round(v).toLocaleString('en-US');
const eats=d=>S.data.eats[d]||{date:d};
const calGoal=()=>{const ws=weights(),l=ws[ws.length-1];return target(cfg(),l&&avgAt(ws,l.date))};
const mday=()=>S.mday||(S.mday=today()<cfg().start?cfg().start:today());
const weekOf=d=>Array.from({length:7},(_,i)=>add(weekStart(d),i));
const asItem=id=>{if(id.startsWith('r:')){const r=recipe(id.slice(2));return r&&{id,name:r.name,s:'1 serving',c:r.cal,q:1}}
  const f=S.data.foods[id]||FOODS[id];return f&&{id,name:f.name,s:f.s,c:f.c,q:1}};
const amount=i=>i.q===1?i.s:`${i.q} × ${i.s}`;
const names=l=>l.map(i=>i.name+(i.q===1?'':` ×${i.q}`)).join(', ');
const pending=()=>`Your daily target shows up after your first weigh-in on ${esc(fmt(cfg().start,{weekday:'long',month:'long',day:'numeric'}))}.`;
const howHTML=l=>l.map(i=>i.id.startsWith('r:')?`<button class="link" data-a="recipe" data-id="${esc(i.id.slice(2))}">See the recipe</button>`:i.k&&plateFrom(i.k)?`<button class="link" data-a="cook" data-k="${esc(i.k)}">How to cook it</button>`:'').join('');
/* one day's total against the target; the part over the target is striped, so it never depends on color alone */
function meterHTML(d){
  const g=calGoal(),c=check(eats(d),g),full=Math.max(g||0,c.total);
  return `<div class="cal"><p><b>${num(round(c.total))}</b> ${g?`of ${num(g)} calories`:'calories planned'}</p>${g?`<div class="meter" aria-hidden="true"><i style="width:${Math.min(c.total,g)/full*100}%"></i>${c.total>g?`<i class="over" style="width:${(c.total-g)/full*100}%"></i>`:''}</div>`:''}${c.text?`<p class="${c.warn?'warn':'soft'}" role="status">${esc(c.text)}</p>`:''}${g?'':`<p class="soft small">${pending()}</p>`}</div>`}
function dayMealsHTML(d){
  const e=eats(d);
  return `<section><h2>Meals</h2>${planned(e)?meterHTML(d)+SLOTS.filter(([k])=>e[k]?.length).map(([k,l])=>`<div class="item"><span><em>${l}</em><strong>${esc(names(e[k]))}</strong>${howHTML(e[k])}</span><span class="q">${num(round(cal(e[k])))}</span></div>`).join(''):'<p style="margin-top:6px">Nothing planned for this day.</p>'}
  <button class="btn line wide" style="margin-top:14px" data-a="planDay" data-d="${d}">${planned(e)?'Change':'Plan'} meals</button></section>`}
/* day buttons for "also on these days" */
const daysHTML=()=>`<div class="days" role="group" aria-label="Days">${weekOf(mday()).map(d=>`<button data-a="also" data-d="${d}" aria-pressed="${S.also.has(d)}" aria-label="${esc(fmt(d,WMD))}">${esc(fmt(d,{weekday:'short'}))}</button>`).join('')}</div>`;
function meals_(){
  if(S.recipe&&recipe(S.recipe))return recipeHTML(S.recipe);
  if(S.cook)return cookHTML(S.cook);
  if(S.add)return addHTML();
  if(S.saying)return sayHTML();
  const sel=mday(),wk=weekOf(sel),g=calGoal();
  let h=`<div class="band"><div class="wrap top"><h1>Meals</h1><div class="seg" role="group" aria-label="Meals view">${[['plan','My plan'],['shop','Groceries'],['ideas','Ideas']].map(([k,l])=>`<button data-a="meal" data-v="${k}" aria-pressed="${S.meal===k}">${l}</button>`).join('')}</div>`;
  if(S.meal!=='ideas')h+=`<div class="row between daynav" style="margin-top:14px"><button data-a="week" data-n="-7" aria-label="Previous week">‹</button><strong>${esc(fmt(wk[0],SMD))} to ${esc(fmt(wk[6],SMD))}</strong><button data-a="week" data-n="7" aria-label="Next week">›</button></div>`;
  if(S.meal==='plan')h+=`<div class="strip" role="group" aria-label="Day">${wk.map(d=>{const c=check(eats(d),g);return `<button data-a="mday" data-d="${d}" aria-pressed="${d===sel}" aria-label="${esc(fmt(d,WMD))}, ${c.total?num(round(c.total))+' calories':'nothing planned'}${c.warn?', '+c.warn.toLowerCase():''}"><span>${esc(fmt(d,{weekday:'short'}))}</span><b>${c.total?num(round(c.total)):'–'}</b><i>${c.warn||''}</i></button>`}).join('')}</div>`;
  h+=`</div></div><div class="wrap">`;
  if(S.meal==='plan')h+=planHTML(sel,wk);
  else if(S.meal==='shop')h+=shopHTML(wk);
  else h+=ideasHTML();
  return h+'</div>'}
const weekend=d=>[0,6].includes(at(d).getDay());
/* slow: how long it sits in the slow cooker, after the hands-on minutes */
const timeOf=r=>r.slow?`${r.mins} minutes of work, then ${r.slow}`:`${r.mins} minutes`;
const recipeRows=(kind,a='recipe',only=()=>true)=>Object.entries(recipes()).filter(([,r])=>r.kind===kind&&only(r)&&!(a==='addFood'&&/breakfast/.test(r.makes))).sort((x,y)=>x[1].name<y[1].name?-1:1).map(([id,r])=>`<button class="item" data-a="${a}" data-id="${a==='addFood'?'r:':''}${esc(id)}"><span><strong>${esc(r.name)}</strong><em>${esc(timeOf(r))}. About ${num(r.cal)} calories a serving</em></span><span class="go" aria-hidden="true">${a==='addFood'?'+':'›'}</span></button>`).join('');
const outRows=a=>[...OUT].sort((x,y)=>x.c-y.c).map(f=>`<button class="item" data-a="${a}" data-id="${esc(f.id)}"><span><strong>${esc(f.name)}</strong><em>${esc(f.s)}</em></span><span class="q">${num(f.c)}</span></button>`).join('');
function ideasHTML(){
  let h=`<div class="seg plain small" role="group" aria-label="Kind of idea" style="margin-top:18px">${[['week','Weekdays'],['prep','Sunday prep'],['weekend','Weekends'],['spice','Spices']].map(([k,l])=>`<button data-a="ideas" data-v="${k}" aria-pressed="${S.ideas===k}">${l}</button>`).join('')}</div>`;
  if(S.ideas==='week')return h+`<section><h2>Your plate dinner</h2><p style="margin-top:6px">A protein, a potato and a vegetable, with a different spice blend each time.</p><button class="btn wide" style="margin-top:12px" data-a="add" data-s="dinner">Build a plate for ${esc(fmt(mday(),DAY))}</button></section>`+['Dinner','Lunch','Breakfast'].map(k=>`<section><h2>${k}</h2>${recipeRows(k)}</section>`).join('');
  if(S.ideas==='prep')return h+`<p class="call">Pick one or two to cook on Sunday. Each makes about four portions, which fills the nights between your plate dinners. Freeze what you'll eat after Wednesday.</p><section><h2>Slow cooker</h2><p class="soft small" style="margin-top:4px">Sized for a 4 quart cooker. Thaw the meat in the fridge first, and keep the lid on while it cooks.</p>${recipeRows('Sunday prep','recipe',r=>r.slow)}</section><section><h2>Stove and oven</h2>${recipeRows('Sunday prep','recipe',r=>!r.slow)}</section>`;
  if(S.ideas==='spice')return h+`<p class="call">${BLEND_NOTE} Mix two or three on Sunday and label the jars.</p>`+Object.values(BLENDS).map(blendHTML).join('');
  /* Saturday and the Sunday after it, even though that Sunday opens the next week */
  const sat=add(weekStart(add(mday(),-1)),6),we=[sat,add(sat,1)];if(!we.includes(S.wday))S.wday=we.includes(mday())?mday():we[0];
  return h+`<section><h2>Make something different</h2>${recipeRows('Weekend')}</section><section><h2>Eating out</h2><p style="margin-top:6px">Pick the day and meal, then tap what you're having. Lowest calories first, with a zero sugar drink.</p><div class="seg plain">${we.map(d=>`<button data-a="wday" data-d="${d}" aria-pressed="${S.wday===d}">${esc(fmt(d,WMD))}</button>`).join('')}</div><div class="seg plain">${SLOTS.slice(0,3).map(([k,l])=>`<button data-a="wslot" data-s="${k}" aria-pressed="${S.wslot===k}">${l}</button>`).join('')}</div><p class="toastline" role="status">${esc(S.wmsg)}</p>${outRows('addOut')}</section>`}
const blendHTML=b=>`<section><h3>${esc(b.name)}</h3><p class="soft small">Good on: ${esc(b.with.toLowerCase())}</p><p style="margin-top:4px">${esc(b.mix.join(', '))}. ${esc(b.end)}</p></section>`;
function cookHTML(k){const p=plateFrom(k),b=BLENDS[p.blend];
  return `<div class="band"><div class="wrap top"><button data-a="back" style="font-weight:600">‹ Back</button><h1>${esc(b.name)} ${esc(PARTS.protein[p.protein].l.toLowerCase())}</h1><p style="margin-top:8px">With ${esc(PARTS.potato[p.potato].l.toLowerCase())} and ${esc(PARTS.veg[p.veg].l.toLowerCase())}. ${PARTS.way[p.way].l}.</p></div></div><div class="wrap"><section><h2>Steps</h2><ol class="plain">${plateSteps(p).map(t=>`<li>${esc(t)}</li>`).join('')}</ol></section><section><h2>${esc(b.name)} blend</h2><ul class="plain">${b.mix.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p class="soft small" style="margin-top:6px">${BLEND_NOTE}</p></section></div>`}
function plateBuildHTML(){const p=S.plate,row=(k,l,o)=>`<p class="lab">${l}</p><div class="opts" role="group" aria-label="${l}">${Object.entries(o).map(([id,x])=>`<button data-a="plate" data-k="${k}" data-v="${id}" aria-pressed="${p[k]===id}">${esc(x.l||x.name)}</button>`).join('')}</div>`;
  return `<section><h3>Build a plate</h3>${row('protein','Protein',PARTS.protein)}${row('potato','Potato',PARTS.potato)}${row('veg','Vegetable',PARTS.veg)}${row('blend','Spice blend',BLENDS)}${row('way','Cook it in the',PARTS.way)}<button class="btn wide" style="margin-top:14px" data-a="addPlate">Add this plate, about ${num(round(cal(plateItems(p))))} calories</button></section>`}
/* one-tap meals for this slot: weekday staples on weekdays, something else at the weekend */
function picksHTML(k,d){
  if(k==='other')return '';
  if(weekend(d))return `<section><h3>Weekend, at home</h3>${recipeRows('Weekend','addFood')}</section><section><h3>Weekend, eating out</h3>${outRows('addFood')}</section>`;
  if(k==='dinner')return plateBuildHTML()+`<section><h3>From Sunday prep</h3>${recipeRows('Sunday prep','addFood')}</section>`;
  return QUICK[k]?`<section><h3>Quick picks</h3>${QUICK[k].map((l,i)=>`<button class="item" data-a="addQuick" data-i="${i}"><span><strong>${esc(names(l))}</strong></span><span class="q">${num(round(cal(l)))}</span></button>`).join('')}</section>`:''}
function planHTML(d,wk){
  const e=eats(d),before=wk.map(x=>add(x,-7)).filter(x=>planned(eats(x))),empty=!wk.some(x=>planned(eats(x)));
  let h=`${S.say?.done?`<p class="call" role="status">${esc(S.say.done)}</p>`:''}<button class="btn wide talk" style="margin-top:20px" data-a="say">${MIC}Say what you're eating</button>`;
  if(empty&&before.length)h+=`<button class="btn line wide" style="margin-top:10px" data-a="lastWeek">Same as last week</button>`;
  h+=`<section><h2>${esc(fmt(d,WMD))}</h2>${planned(e)?meterHTML(d):`<p class="soft" style="margin-top:6px">Nothing planned yet. ${calGoal()?`Your target is ${num(calGoal())} calories.`:pending()}</p>`}</section>`;
  h+=SLOTS.map(([k,l])=>{const it=e[k]||[],key=JSON.stringify(it),saved=Object.values(S.data.usuals).some(u=>JSON.stringify(u.items)===key);
    return `<section class="slot"><div class="row between"><h3>${l}</h3>${it.length?`<span class="soft">${num(round(cal(it)))}</span>`:''}</div>${it.map((i,j)=>itemHTML(i,j,k)).join('')}<div class="row between"><button class="link" data-a="add" data-s="${k}">+ Add ${k==='other'?'a drink, dessert or extra':k}</button>${it.length&&!saved?`<button class="link" data-a="usual" data-s="${k}">Save as a usual</button>`:''}</div></section>`}).join('');
  if(planned(e))h+=`<section><h2>Repeat this day</h2>${S.copying?`<p class="soft small" style="margin-top:4px">This replaces what's planned on the days you pick.</p><div class="days" role="group" aria-label="Copy to">${wk.filter(x=>x!==d).map(x=>`<button data-a="copyTo" data-d="${x}" aria-pressed="${S.copying.has(x)}">${esc(fmt(x,{weekday:'short'}))}</button>`).join('')}</div><button class="btn wide" style="margin-top:12px" data-a="copyDay" ${S.copying.size?'':'disabled'}>Copy to ${S.copying.size||''} ${S.copying.size===1?'day':'days'}</button>`:`<button class="btn line wide" style="margin-top:12px" data-a="copyStart">Copy to other days</button>`}</section>`;
  return h+`<p class="small soft" style="margin-top:22px">Calories are estimates for ordinary servings. The number on a package is better: add that food yourself and the app remembers it.</p>`}
const itemHTML=(i,j,k)=>`<div class="eat"><span>${i.id.startsWith('r:')?`<button class="link" data-a="recipe" data-id="${esc(i.id.slice(2))}">${esc(i.name)}</button>`:`<strong>${esc(i.name)}</strong>`}<em>${esc(amount(i))}, ${num(i.c*i.q)}${i.k&&plateFrom(i.k)?`, ${esc(BLENDS[plateFrom(i.k).blend].name.toLowerCase())} blend`:''}</em>${i.k?howHTML([i]):''}</span><button data-a="qty" data-s="${k}" data-j="${j}" data-n="-0.5" aria-label="${i.q<=.5?'Remove':'Less'} ${esc(i.name)}">${i.q<=.5?'×':'−'}</button><button data-a="qty" data-s="${k}" data-j="${j}" data-n="0.5" aria-label="More ${esc(i.name)}">+</button></div>`;
function addHTML(){
  const k=S.add,d=mday(),l=SLOTS.find(z=>z[0]===k)[1],it=eats(d)[k]||[],us=Object.entries(S.data.usuals).filter(([,u])=>u.slot===k);
  return `<div class="band"><div class="wrap top"><button data-a="back" style="font-weight:600">‹ Done</button><h1>${l}<small class="sub">${esc(fmt(d,WMD))}</small></h1></div></div><div class="wrap">
  <section><h3>Add to these days</h3>${daysHTML()}</section>
  ${it.length?`<section><h3>On ${esc(fmt(d,DAY))}</h3>${it.map((i,j)=>itemHTML(i,j,k)).join('')}${meterHTML(d)}</section>`:''}
  ${us.length?`<section><h3>Your usuals</h3>${us.map(([id,u])=>`<div class="eat"><button class="pick" data-a="addUsual" data-id="${esc(id)}"><strong>${esc(names(u.items))}</strong><em>${num(round(cal(u.items)))} calories</em></button><button data-a="dropUsual" data-id="${esc(id)}" aria-label="Remove this usual">×</button></div>`).join('')}</section>`:''}
  <section><h3>Find a food</h3><div class="field"><input id="fq" type="search" autocomplete="off" placeholder="Banana, salmon, pizza" aria-label="Find a food" value="${esc(S.q)}"></div><div id="fres">${resultsHTML()}</div><p class="small" id="aMsg2" role="status"></p></section>
  ${picksHTML(k,d)}
  <section><h3>Not on the list?</h3><p class="soft small" style="margin-top:4px">Type the calories for one serving from the package.</p><div class="field"><input id="nName" autocomplete="off" placeholder="Food" aria-label="Food name" maxlength="60"><input id="nCal" inputmode="numeric" placeholder="Calories" aria-label="Calories in one serving"></div><button class="btn line wide" style="margin-top:10px" data-a="newFood">Add it</button><p class="small" id="nMsg" role="status" style="margin-top:6px"></p></section></div>`}
function resultsHTML(){
  const rs=Object.fromEntries(Object.entries(recipes()).map(([id,r])=>[id,{id:'r:'+id,name:r.name,s:'1 serving, recipe',c:r.cal}])),hit=find(S.q,rs,S.data.foods);
  if(!S.q.trim())return '';
  return hit.length?hit.map(f=>`<button class="item" data-a="addFood" data-id="${esc(f.id)}"><span><strong>${esc(f.name)}</strong><em>${esc(f.s)}</em></span><span class="q">${num(f.c)}</span></button>`).join(''):'<p class="soft" style="margin-top:10px">No match. Add it below.</p>'}
/* ---- say your meals: talk or type, check what it understood, then add it ---- */
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
let ear=null;
function hush(){const r=ear;ear=null;if(r)try{r.stop()}catch{}}
const sayText=t=>{S.say.text=t;S.say.msg='';S.say.groups=understand(t,{day:mday(),today:today(),recipes:recipes(),foods:S.data.foods}).map(g=>({...g,replace:false}))};
/* One phrase at a time: on Android the phone's own long-listening mode repeats words. It starts itself again until you tap Stop. */
function listen(){
  const r=new Speech(),before=S.say.text.trim();let heard='',quiet=S.say.quiet||0;
  r.lang='en-US';r.interimResults=true;r.continuous=false;
  r.onresult=e=>{heard=[...e.results].map(x=>x[0].transcript).join(' ').trim();if(ear!==r)return;const f=$('#sayText');if(f)f.value=(before?before+', ':'')+heard};
  r.onerror=e=>{if(ear!==r||e.error==='no-speech')return;ear=null;S.say.msg=/not-allowed|service/.test(e.error)?'The microphone is blocked for this site. Allow it in your browser settings, or type below.':e.error==='network'?'Speech needs a connection. Type it below instead.':e.error==='aborted'?'':"That didn't come through. Try again, or type below."};
  r.onend=()=>{if(ear!==null&&ear!==r)return;const on=ear===r,m=S.say.msg;ear=null;
    if(heard)sayText((before?before+', ':'')+heard);else S.say.msg=m;
    S.say.quiet=heard?0:quiet+1;if(!S.saying)return;
    if(on&&S.say.quiet<2)listen();render()};
  ear=r;try{r.start()}catch{ear=null;S.say.msg="That didn't start. Try again, or type below."}}
const sayCal=g=>g.items.reduce((t,i)=>{const x=i.unknown?{c:+i.c||0,q:1}:perDay(i,g.days.length);return t+x.c*x.q},0);
function sayOutHTML(){
  const y=S.say;if(!y.groups.length)return y.text.trim()?'<p class="soft" style="margin-top:14px">No food in there yet. Keep going.</p>':'';
  return y.groups.map((g,n)=>{const first=weekOf(g.days[0]),days=[...new Set([...first,...g.days])].sort().filter(d=>d>=today()||g.days.includes(d)),its=g.items.map(i=>i.unknown?i:perDay(i,g.days.length)),busy=g.slot?g.days.filter(d=>eats(d)[g.slot]?.length):[];
    return `<section class="said"><h2>${g.slot?SLOTS.find(z=>z[0]===g.slot)[1]:'Which meal?'}</h2><div class="opts" role="group" aria-label="Meal">${SLOTS.map(([k,l])=>`<button data-a="saySlot" data-g="${n}" data-v="${k}" aria-pressed="${g.slot===k}">${k==='other'?'Snack':l}</button>`).join('')}</div>
    ${its.map((i,j)=>i.unknown?`<div class="eat"><span><strong>${esc(i.name)}</strong><em>Not in the food list. Calories in one serving?</em></span><input inputmode="numeric" class="kcal" data-g="${n}" data-i="${j}" aria-label="Calories in ${esc(i.name)}" placeholder="Cal" value="${esc(i.c??'')}"><button data-a="sayDrop" data-g="${n}" data-i="${j}" aria-label="Remove ${esc(i.name)}">×</button></div>`
      :`<div class="eat"><span><strong>${esc(i.name)}</strong><em>${esc(amount(i))}, ${num(i.c*i.q)}${i.note?`. ${esc(i.note)}`:''}</em></span><button data-a="sayQty" data-g="${n}" data-i="${j}" data-n="-0.5" aria-label="${i.q<=.5?'Remove':'Less'} ${esc(i.name)}">${i.q<=.5?'×':'−'}</button><button data-a="sayQty" data-g="${n}" data-i="${j}" data-n="0.5" aria-label="More ${esc(i.name)}">+</button></div>`).join('')}
    <p class="lab">${g.said||g.touched?'Days':'Which days?'}</p><div class="days" role="group" aria-label="Days">${days.map(d=>`<button data-a="sayDay" data-g="${n}" data-d="${d}" aria-pressed="${g.days.includes(d)}" aria-label="${esc(fmt(d,WMD))}">${esc(fmt(d,{weekday:'short'}))}<small>${at(d).getDate()}</small></button>`).join('')}</div>
    ${busy.length?`<p class="lab">You already have ${g.slot==='other'?'extras':g.slot} on ${busy.length===1?esc(fmt(busy[0],DAY)):busy.length+' of these days'}</p><div class="opts" role="group" aria-label="What to do with it"><button data-a="sayRep" data-g="${n}" data-v="" aria-pressed="${!g.replace}">Add to it</button><button data-a="sayRep" data-g="${n}" data-v="1" aria-pressed="${g.replace}">Replace it</button></div>`:''}
    <p class="tot"><b>${num(round(sayCal(g)))}</b> calories each day</p></section>`}).join('')
  +`<button class="btn wide" style="margin-top:20px" data-a="sayAdd" ${y.groups.every(g=>g.slot)?'':'disabled'}>${y.groups.every(g=>g.slot)?'Add to my plan':'Pick a meal first'}</button><p class="warn" id="saMsg" role="alert" ${y.ask?'':'hidden'}>${esc(y.ask||'')}</p>`}
const sayHTML=()=>`<div class="band"><div class="wrap top"><button data-a="back" style="font-weight:600">‹ Back</button><h1>Say your meals</h1><p style="margin-top:8px">Say the meal, the foods and the days. Like "For lunch Monday through Friday, a turkey wrap, an apple and a handful of Doritos."</p></div></div><div class="wrap">
  ${Speech?`<button class="btn wide talk ${ear?'live':''}" style="margin-top:20px" data-a="talk">${MIC}${ear?'Listening. Tap when done':S.say.text?'Say more':'Start talking'}</button>`:`<p class="call">This browser can't listen. Tap the box and use the microphone on your keyboard.</p>`}
  <p class="small" role="status" style="margin-top:6px">${esc(S.say.msg||'')}</p>
  <textarea id="sayText" class="sayt" rows="4" aria-label="What you said" placeholder="Or type it here">${esc(S.say.text)}</textarea>
  ${S.say.text?'<button class="link" style="min-height:44px" data-a="sayClear">Start over</button>':''}
  <div id="sayOut">${sayOutHTML()}</div></div>`;
const shopList=wk=>groceries(wk.filter(d=>d>=today()).map(eats),recipes(),S.data.foods);
/* checked = goes to the grocery list; saved per week as ticks/<Sunday>.need */
const need=()=>S.data.ticks[weekStart(mday())]?.need||{};
const toBuy=()=>{const k=need();return shopList(weekOf(mday())).filter(i=>k[i.name])};
function shopHTML(wk){
  const all=shopList(wk),k=need(),n=all.filter(i=>k[i.name]).length;
  if(!all.length)return `<section><h2>Nothing to buy yet</h2><p style="margin-top:6px">Plan some meals for this week and what you need shows up here.</p></section>`;
  return `<section><h2>Check what you need</h2><p style="margin-top:6px">From your planned meals${wk[0]<today()?', today onward':''}. Checked items go to your grocery list.</p><button class="btn wide" style="margin-top:14px" data-a="${S.linked?'send':'copy'}" ${n?'':'disabled'}>${n?`${S.linked?'Add':'Copy'} ${n} ${n===1?'item':'items'}${S.linked?' to my grocery list':''}`:'Nothing checked yet'}</button><p class="small soft" id="cMsg" role="status" style="margin-top:6px">${S.linked?'Your grocery app opens and shows the items before it adds them.':''}</p><textarea id="cText" hidden readonly rows="8" style="width:100%" aria-label="Grocery list"></textarea></section>
  <section style="padding-top:10px"><button class="link" style="min-height:44px" data-a="needAll">${n===all.length?'Uncheck all':'Check all'}</button>${all.map(i=>`<button class="g" data-a="need" data-id="${esc(i.name)}" aria-pressed="${!!k[i.name]}"><span class="box">${CHECK}</span><span>${esc(i.name)}${i.note?`<small class="soft" style="display:block">${esc(i.note)}</small>`:''}</span><span class="q">${i.qty>1?'×'+i.qty:''}</span></button>`).join('')}</section>`}
function targetHTML(){
  const g=calGoal(),own=cfg().calTarget;
  return `<section><h2>Daily calorie target</h2><p style="margin-top:6px">${own?`You set this yourself.`:g?`About ${num(g)} calories, from your 7-day average weight, height, age and activity. It aims for about a pound a week and moves as your weight does.`:pending()}</p><div class="field"><input id="ct" inputmode="numeric" aria-label="Daily calorie target" placeholder="Set my own" value="${esc(own||'')}"><button class="btn" data-a="calTarget">Save</button></div>${own?'<p><button class="link" data-a="calAuto">Work it out from my weight instead</button></p>':''}<p class="small soft" id="ctMsg" role="status" style="margin-top:6px"></p></section>`}
function recipeHTML(id){const r=recipe(id);
  return `<div class="band"><div class="wrap top"><button data-a="back" style="font-weight:600">‹ Back</button><h1>${esc(r.name)}</h1><p style="margin-top:8px">${esc(timeOf(r))}. Makes ${esc(r.makes)}. About ${esc(r.cal)} calories a serving.</p></div></div><div class="wrap">
  ${r.plate?`<p class="call"><strong>${r.kind==='Breakfast'||r.kind==='Lunch'?'Note:':'Your plate:'}</strong> ${esc(r.plate)}</p>`:''}
  <section><h2>Add to your plan</h2><p class="soft small" style="margin-top:4px">Tap the days, then the meal.</p>${daysHTML()}<div class="seg plain">${SLOTS.slice(0,3).map(([k,l])=>`<button data-a="addRecipe" data-id="${esc(id)}" data-s="${k}">${l}</button>`).join('')}</div><p class="small" id="rMsg" role="status" style="margin-top:8px"></p></section>
  <section><h2>Ingredients</h2><ul class="plain">${r.ingredients.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></section>
  <section><h2>Steps</h2><ol class="plain">${r.steps.map(i=>`<li>${esc(i)}</li>`).join('')}</ol></section>
  ${r.store?`<section><h2>Store and reheat</h2><p style="margin-top:6px">${esc(r.store)}</p></section>`:''}</div>`}

/* ---- Progress ---- */
function progress_(){
  const c=cfg(),ws=weights(),last=ws[ws.length-1],a=last&&avgAt(ws,last.date);
  let h=`<div class="band"><div class="wrap top"><h1>Progress</h1>`;
  if(last){const ch=a-ws[0].lb;
    h+=`<p style="margin-top:14px">7-day average</p><p class="big">${lb(a)}<small>lb</small></p><div class="stats"><div><b>${ch>0?'+':ch<0?'−':''}${lb(Math.abs(ch))}</b><span>lb since ${esc(fmt(ws[0].date,SMD))}</span></div><div><b>${lb(Math.max(0,a-c.goal))}</b><span>lb to goal</span></div><div><b>${lb(last.lb)}</b><span>last weigh-in</span></div></div>`}
  else h+=`<p class="big" style="margin-top:14px">${esc(c.goal)}<small>lb goal</small></p><p style="margin-top:10px">Your first weigh-in is ${esc(fmt(c.start,{weekday:'long',month:'long',day:'numeric'}))}.</p>`;
  h+=`</div></div><div class="wrap"><section><div class="row between"><h2>Weight</h2></div>${ws.length?`<div class="seg plain" role="group" aria-label="Chart range">${[[30,'30 days'],[90,'90 days'],[9999,'All']].map(([v,l])=>`<button data-a="range" data-v="${v}" aria-pressed="${S.range===v}">${l}</button>`).join('')}</div>`:''}
  <div class="chart" id="chart"><svg id="wsvg" role="img" aria-label="Weight chart with daily weigh-ins, 7-day average and goal line"></svg><div class="tip" id="tip" hidden></div></div>
  <div class="key"><span><svg width="10" height="10"><circle cx="5" cy="5" r="4" fill="var(--dot)"/></svg>Daily weight</span><span><svg width="20" height="6"><path d="M0 3h20" stroke="var(--blue)" stroke-width="3"/></svg>7-day average</span><span><svg width="20" height="6"><path d="M0 3h20" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/></svg>Goal</span></div>${pace(ws)}</section>`;
  /* workouts per week */
  const done=Object.values(S.data.sessions).filter(s=>s.doneAt).map(s=>weekStart(iso(new Date(s.doneAt)))),w0=weekStart(c.start),n=Math.max(1,Math.min(8,Math.floor(gap(w0,today())/7)+1)),end=today()<w0?w0:weekStart(today());
  h+=`<section><h2>Workouts each week</h2><p class="soft small">Target: 3</p><div class="weeks" style="max-width:${n*76}px">${Array.from({length:n},(_,i)=>{const m=add(end,-7*(n-1-i)),k=done.filter(z=>z===m).length;return `<div><i class="${k>2?'on':''}"></i><i class="${k>1?'on':''}"></i><i class="${k>0?'on':''}"></i>${esc(fmt(m,SMD))}<br>${k} of 3</div>`}).join('')}</div></section>`;
  const lifts=Object.values(S.data.workouts).flatMap(w=>w.exercises).filter((e,i,a)=>!e.time&&!e.bw&&a.findIndex(z=>z.id===e.id)===i).map(e=>{const all=Object.keys(S.data.sessions).sort().map(k=>(S.data.sessions[k].sets?.[e.id]||[]).filter(z=>z.d&&+z.w)).filter(z=>z.length).map(z=>Math.max(...z.map(q=>+q.w)));return all.length?[e.name,all[0],all[all.length-1]]:null}).filter(Boolean);
  h+=`<section><h2>Strength</h2>${lifts.length?`<table><thead><tr><th>Exercise</th><th>First</th><th>Latest</th></tr></thead><tbody>${lifts.map(l=>`<tr><td>${esc(l[0])}</td><td>${esc(l[1])} lb</td><td>${esc(l[2])} lb</td></tr>`).join('')}</tbody></table>`:'<p class="soft" style="margin-top:6px">Your first and latest weights for each exercise show here once you log a workout.</p>'}</section>`;
  h+=garminHTML();
  h+=`<section><h2>Weigh-ins</h2>${ws.length?`<table><thead><tr><th>Date</th><th>Weight</th><th>Average</th><th></th></tr></thead><tbody>${ws.slice(-14).reverse().map(w=>`<tr><td>${esc(fmt(w.date,WMD))}</td><td>${lb(w.lb)}</td><td>${lb(avgAt(ws,w.date))}</td><td><button class="link" data-a="editW" data-d="${esc(w.date)}">Edit</button></td></tr>`).join('')}</tbody></table>`:'<p class="soft" style="margin-top:6px">None yet.</p>'}</section>
  <section><h2>Goal weight</h2><div class="field"><input id="goal" inputmode="decimal" aria-label="Goal weight in pounds" value="${esc(c.goal)}"><button class="btn" data-a="goal">Save</button></div><p class="small soft" id="gMsg" role="status" style="margin-top:6px"></p></section>
  ${targetHTML()}
  <section><h2>This device</h2><p style="margin-top:6px">${store.pending()?`${store.pending()} change${store.pending()>1?'s are':' is'} saved here and waiting to reach your Google Sheet.`:'Everything here is saved in your Google Sheet.'} <button class="link" data-a="syncNow">Sync now</button></p>
  <p><button class="link" data-a="qr">Connect another device</button></p><div id="qr"></div><p><button class="link" data-a="leave">Disconnect this device</button></p><p class="small" id="lMsg" role="status"></p></section>`;
  return h+'</div>'}
function pace(ws){
  if(!ws.length)return '';
  const l=ws[ws.length-1],a=avgAt(ws,l.date),b=avgAt(ws,add(l.date,-14));
  if(gap(ws[0].date,l.date)<20||b===null)return `<p class="call">Daily numbers jump around with water and salt. Your weekly trend shows here after 3 weeks.</p>`;
  const r=(b-a)/2,pc=r/b*100;
  return `<p class="call">${r>0?`You're losing about ${lb(r)} lb a week (${pc.toFixed(1)}% of body weight).`:`Your average hasn't dropped over the last 2 weeks.`} ${pc>1?'That is faster than the 0.5 to 1% target, so eat a bit more at dinner.':pc>=.5?'Right on target.':'The target is 0.5 to 1% a week. We\'ll look at it on Sunday.'}</p>`}
function garminHTML(){
  const g=S.garmin;
  if(!g||!g.days.length)return `<section><h2>Steps and sleep</h2><p style="margin-top:6px">Steps, sleep and calories from your Garmin show here once your Google Sheet has them.</p></section>`;
  const t=today(),wk=g.days.filter(d=>d.date>add(t,-8)&&d.date<=t),mean=k=>{const v=wk.filter(d=>k!=='sleep'||d.date>add(t,-7)).map(d=>d[k]).filter(v=>v!==null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
  const st=mean('steps'),sl=mean('sleep'),ca=mean('cal'),nn=(v,f)=>v===null?'No data':f(v),i=v=>Math.round(v).toLocaleString('en-US');
  return `<section><h2>Steps and sleep</h2><p class="soft small">Averages for the last 7 days, from Garmin</p><div class="stats"><div><b>${nn(st,i)}</b><span>steps a day</span></div><div><b>${nn(sl,v=>v.toFixed(1))}</b><span>hours of sleep</span></div><div><b>${nn(ca,i)}</b><span>calories burned, estimate</span></div></div>
  <table><thead><tr><th>Day</th><th>Steps</th><th>Sleep</th><th>Calories</th></tr></thead><tbody>${wk.slice().reverse().map(d=>`<tr><td>${esc(fmt(d.date,WMD))}</td><td>${d.steps===null?'–':i(d.steps)}</td><td>${d.sleep===null?'–':d.sleep.toFixed(1)}</td><td>${d.cal===null?'–':i(d.cal)}</td></tr>`).join('')}</tbody></table><p class="small soft" style="margin-top:6px">A day's steps and calories arrive the next morning.</p>${g.acts?.length?`<h3 style="margin-top:20px">Recorded on your watch</h3>${g.acts.slice(0,5).map(a=>`<div class="item"><span><strong>${esc(a.name)}</strong><em>${esc(fmt(a.date,WMD))}, ${Math.round(a.min)} minutes${a.mi?`, ${a.mi.toFixed(1)} miles`:''}</em></span></div>`).join('')}`:''}</section>`}
function drawChart(){
  const svg=$('#wsvg');if(!svg)return;
  const W=svg.clientWidth,H=250,c=cfg(),goal=+c.goal,all=weights(),end=all.length?all[all.length-1].date:add(c.start,13);
  if(!W)return;
  let from=all.length?all[0].date:c.start;if(S.range<9999&&gap(from,end)>S.range)from=add(end,-S.range);
  const ws=all.filter(w=>w.date>=from),span=Math.max(7,gap(from,end)),L=38,R=14,T=16,B=28;
  let lo=Math.min(goal,...ws.map(w=>w.lb)),hi=Math.max(goal+(ws.length?0:15),...ws.map(w=>w.lb));const pad=Math.max(2,(hi-lo)*.1);lo-=pad;hi+=pad;
  const X=d=>L+(W-L-R)*gap(from,d)/span,Y=v=>T+(H-T-B)*(hi-v)/(hi-lo);
  const step=[1,2,5,10,20,50].find(s=>(hi-lo)/s<=6)||100;let o='';
  if(ws.length)for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)if(Math.abs(Y(v)-Y(goal))>13)o+=`<path d="M${L} ${Y(v)}H${W-R}" stroke="var(--line)"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
  o+=`<path d="M${L} ${Y(goal)}H${W-R}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/><text x="${L-8}" y="${Y(goal)+4}" text-anchor="end" style="fill:var(--ink);font-weight:700">${goal}</text>`;
  const ticks=Math.max(2,Math.min(5,Math.floor(W/110)));
  for(let i=0;i<ticks;i++){const d=add(from,Math.round(span*i/(ticks-1)));o+=`<text x="${X(d)}" y="${H-6}" text-anchor="${i?i===ticks-1?'end':'middle':'start'}">${esc(fmt(d,SMD))}</text>`}
  if(ws.length){o+=ws.map(w=>`<circle cx="${X(w.date)}" cy="${Y(w.lb)}" r="${ws.length>60?2.5:4}" fill="var(--dot)"/>`).join('');
    const pts=ws.map(w=>`${X(w.date).toFixed(1)} ${Y(avgAt(all,w.date)).toFixed(1)}`);o+=`<path d="M${pts.join('L')}" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path id="hair" stroke="var(--soft)" d=""/>`}
  else o+=`<text x="${(W+L)/2}" y="${H/2-30}" text-anchor="middle" style="font-size:16px">Your line starts ${esc(fmt(c.start,MD))}</text>`;
  svg.innerHTML=o;
  const tip=$('#tip');
  svg.onpointermove=svg.onpointerdown=e=>{if(!ws.length)return;const x=e.clientX-svg.getBoundingClientRect().left,w=ws.reduce((a,b)=>Math.abs(X(b.date)-x)<Math.abs(X(a.date)-x)?b:a),px=X(w.date);
    $('#hair').setAttribute('d',`M${px} ${T}V${H-B}`);tip.hidden=false;tip.textContent=`${lb(w.lb)} lb, average ${lb(avgAt(all,w.date))}, ${fmt(w.date,SMD)}`;tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,px-tip.offsetWidth/2))+'px'};
  svg.onpointerleave=()=>{tip.hidden=true;$('#hair')?.setAttribute('d','')}}

/* ---- Garmin rows from the sheet, as objects keyed by lower-case header; blanks stay null ---- */
function readGarmin(raw){
  const read=v=>{const hd=(v?.[0]||[]).map(z=>String(z).trim().toLowerCase());
    return(v||[]).slice(1).map(row=>Object.fromEntries(hd.map((h,i)=>[h,row[i]===undefined||String(row[i]).trim()===''?null:String(row[i])]))).filter(o=>/^\d{4}-\d\d-\d\d$/.test(o.date))};
  const num=z=>{const q=z==null?NaN:Number(z.replace(/,/g,''));return Number.isFinite(q)?q:null};
  return{days:read(raw?.days).map(o=>({date:o.date,steps:num(o.steps),cal:num(o['calories burned']),sleep:num(o['sleep hours'])})).sort((a,b)=>a.date<b.date?-1:1),
    acts:read(raw?.acts).map(o=>({date:o.date,name:o.name||o.type||'Workout',min:num(o.minutes)||0,mi:num(o.miles)})).sort((a,b)=>a.date<b.date?1:-1)}}

/* ---- render ---- */
const VIEWS={today:today_,workouts:workouts_,meals:meals_,progress:progress_};
const editing=()=>{const e=document.activeElement;return e&&view.contains(e)&&/INPUT|SELECT|TEXTAREA/.test(e.tagName)};
function render(){
  dirty=false;
  $('#tabs').innerHTML=TABS.map(([k,l,i])=>`<button data-a="tab" data-v="${k}" ${S.tab===k?'aria-current="page"':''}>${i}${l}</button>`).join('');
  document.querySelector('nav').hidden=!store.connected();
  if(!store.connected()){view.innerHTML=connectHTML();return}
  if(!Object.keys(S.data.plans).length){view.innerHTML=`<div class="band"><div class="wrap top"><h1>Fitness coach</h1><p>${esc(S.err||'Loading your plan…')}</p></div></div>`;return}
  view.innerHTML=(S.err?`<p class="wrap" role="alert" style="padding-block:10px;font-weight:600">${esc(S.err)}</p>`:'')+VIEWS[S.tab]();
  if(S.tab==='progress')drawChart();if(S.tab==='workouts')fitFigs()}
/* background updates never pull a field out from under a thumb */
function paint(){if(editing()||ear)dirty=true;else render()}
view.addEventListener('focusout',()=>setTimeout(()=>{if(dirty&&!editing())render()},400));
function go(tab,top=true){S.stretch=false;S.tab=tab;if(location.hash.slice(1)!==tab)location.hash=tab;render();if(top)scrollTo(0,0)}
function route(){
  const h=location.hash.slice(1);
  const a=/^add-(\d{4}-\d\d-\d\d)-(\w+)$/.exec(h);S.add=S.cook=null;S.saying=h==='say';if(!S.saying)hush();S.stretch=h==='stretch';
  if(a&&SLOTS.some(([k])=>k===a[2])){S.tab='meals';S.recipe=null;S.q='';S.mday=a[1];S.add=a[2];S.also=new Set([a[1]])}
  else if(S.saying){S.tab='meals';S.recipe=null;if(!S.say||S.say.done)S.say={text:'',groups:[]}}
  else if(h.startsWith('cook-')&&plateFrom(h.slice(5))){S.tab='meals';S.recipe=null;S.cook=h.slice(5)}
  else if(h.startsWith('recipe-')){S.tab='meals';S.recipe=h.slice(7);S.also=new Set([mday()])}else{S.recipe=null;S.tab=S.stretch?'workouts':VIEWS[h]?h:'today'}
  render();scrollTo(0,0)}
addEventListener('hashchange',route);

/* ---- rest timer ---- */
let restEnd=0,restIv=null,audio=null,restDone='';
function rest(sec,label,end='Rest is over'){restDone=end;try{audio=audio||new AudioContext();audio.resume()}catch{}
  restEnd=Date.now()+sec*1000;$('#restL').textContent=label;$('#rest').hidden=false;clearInterval(restIv);restIv=setInterval(tickRest,250);tickRest()}
function tickRest(){const s=Math.ceil((restEnd-Date.now())/1000);
  if(s<=0){clearInterval(restIv);$('#restT').textContent='Go';$('#restL').textContent=restDone;
    try{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.15;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.35)}catch{}
    setTimeout(()=>{if(Date.now()>=restEnd)$('#rest').hidden=true},4000);return}
  $('#restT').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
$('#restAdd').onclick=()=>{restEnd=Math.max(restEnd,Date.now())+15000;clearInterval(restIv);restIv=setInterval(tickRest,250);$('#restL').textContent='Rest';tickRest()};
$('#restEnd').onclick=()=>{clearInterval(restIv);restEnd=0;$('#rest').hidden=true};

/* ---- actions ---- */
function saveWeight(sure){
  const d=S.day,v=parseFloat(String($('#lb')?.value||'').replace(',','.'));
  if(!(v>=80&&v<=600)){S.note='Type your weight in pounds, like 195.4.';return render()}
  const n=Math.round(v*10)/10,prev=weights().filter(w=>w.date<d).pop();
  if(!sure&&prev&&Math.abs(n-prev.lb)>6){S.draft={d,v:String(n)};S.confirm={d,diff:n-prev.lb};return render()}
  S.ew=S.confirm=S.draft=S.note=null;
  document.activeElement?.blur?.();
  save('weights',d,{date:d,lb:n,at:new Date().toISOString()});render()}
function edit(date,fn){const s=sess(date);fn(s);return save('sessions',date,s)}
function setRow(s,date,id,j,patch){
  const x=planDay(date).x,e=S.data.workouts[x.workout].exercises.find(z=>z.id===id),rows=rowsFor(e,x,s,false).map(r=>({w:r.w??null,r:r.r??'',d:!!r.d}));
  while(rows.length<=j)rows.push({w:null,r:'',d:false});
  Object.assign(rows[j],patch);if('w' in patch&&patch.w!==null)rows.forEach((r,i)=>{if(i>j&&!r.d)r.w=patch.w});s.sets={...s.sets,[id]:rows};return e}
/* adds to every picked day; something already in that meal gets another serving */
function putItems(k,items){for(const d of S.also){const e=JSON.parse(JSON.stringify(eats(d))),l=e[k]||(e[k]=[]);
  for(const i of items){const on=l.find(z=>z.id===i.id&&z.c===i.c);on?on.q+=i.q:l.push({...i})}save('eats',d,e)}}
const A={
  tab:b=>{S.recipe=null;S.add=S.cook=null;S.saying=false;hush();S.copying=null;S.ew=S.draft=S.confirm=S.note=null;if(b.dataset.v==='today')S.day=null;go(b.dataset.v)},
  day:b=>{S.day=add(S.day,+b.dataset.n);S.ew=S.draft=S.confirm=S.note=null;render()},
  goToday(){S.day=null;S.ew=S.draft=S.confirm=S.note=null;render();scrollTo(0,0)},
  editToday(){S.ew=S.day;render();$('#lb').select()},
  saveW:()=>saveWeight(false),saveSure:()=>saveWeight(true),
  openW:b=>{S.pick=b.dataset.d;go('workouts')},
  pick:b=>{S.pick=b.dataset.d;render()},
  len:b=>{const d=pickDay(),v=b.dataset.v==='1';S.short[d]=v;if(S.data.sessions[d])edit(d,s=>{s.short=v});render()},
  tick(b){const d=pickDay(),j=+b.dataset.j,id=b.dataset.e,on=b.getAttribute('aria-pressed')!=='true';
    const w=$(`#w-${id}-${j}`)?.value,r=$(`#r-${id}-${j}`);if(on&&!r.value)r.value=r.placeholder;
    edit(d,s=>{setRow(s,d,id,j,{w:w===undefined||w===''?null:+w,r:r.value===''?'':+r.value,d:on});s.short=S.short[d]??s.short});
    if(on)rest(+b.dataset.rest,'Rest, then your next set');paint()},
  next:b=>$(`.tick[data-e="${b.dataset.e}"][data-j="${b.dataset.j}"]`)?.click(),
  more(b){const id=b.dataset.e;edit(pickDay(),s=>{s.extra={...s.extra,[id]:(s.extra?.[id]||0)+1}});render()},
  cardio(){const v=parseInt($('#cmin').value);if(v>0&&v<300)edit(pickDay(),s=>{s.cardio={min:v}});document.activeElement?.blur?.();render()},
  uncardio(){edit(pickDay(),s=>{delete s.cardio});render()},
  openStretch(){S.holds={};location.hash='stretch'},
  hold(b){const e=stretch().exercises.find(x=>x.id===b.dataset.e),n=S.holds[e.id]=(S.holds[e.id]||0)+1;
    if(!e.reps)rest(e.hold,'Hold and breathe',n<holds(e)?e.sides?'Switch sides':'Once more':'Next stretch');render()},
  stretched(){save('activities',today()+'-stretch',{date:today(),type:'Stretch',min:stretch().min,mi:null});$('#restEnd').click();render()},
  finish(b){const d=pickDay();edit(d,s=>{s.feel=b.dataset.f;s.doneAt=new Date().toISOString();s.short=S.short[d]??s.short});$('#restEnd').click();render()},
  undone(){edit(pickDay(),s=>{delete s.doneAt;delete s.feel});render()},
  meal:b=>{S.meal=b.dataset.v;render()},
  recipe:b=>{location.hash='recipe-'+b.dataset.id},
  back:()=>{history.length>1?history.back():go('meals')},
  planDay:b=>{S.mday=b.dataset.d;S.meal='plan';S.recipe=S.copying=null;go('meals')},
  mday:b=>{if(S.say)S.say.done='';S.mday=b.dataset.d;S.copying=null;render()},
  week:b=>{if(S.say)S.say.done='';S.mday=add(mday(),+b.dataset.n);S.copying=null;render()},
  add:b=>{location.hash=`add-${mday()}-${b.dataset.s}`},
  also(b){const d=b.dataset.d;if(!S.also.delete(d))S.also.add(d);else if(!S.also.size)S.also.add(d);render()},
  addFood:b=>{const i=asItem(b.dataset.id);if(i)putItems(S.add,[i]);S.q='';render()},
  say(){S.say=null;location.hash='say'},
  talk(){if(ear){const r=ear;ear=null;try{r.stop()}catch{}render();return}S.say.msg='';S.say.quiet=0;S.say.text=$('#sayText').value;listen();render()},
  sayClear(){hush();S.say={text:'',groups:[]};render()},
  saySlot(b){S.say.groups[b.dataset.g].slot=b.dataset.v;render()},
  sayDay(b){const g=S.say.groups[b.dataset.g],d=b.dataset.d;g.touched=true;if(!g.days.includes(d))g.days=[...g.days,d].sort();else if(g.days.length>1)g.days=g.days.filter(x=>x!==d);render()},
  sayRep(b){S.say.groups[b.dataset.g].replace=!!b.dataset.v;render()},
  sayDrop(b){const l=S.say.groups;l[b.dataset.g].items.splice(+b.dataset.i,1);S.say.groups=l.filter(g=>g.items.length);S.say.ask='';render()},
  sayQty(b){const g=S.say.groups[b.dataset.g],i=g.items[+b.dataset.i];i.q+=+b.dataset.n;if(i.q<=0)A.sayDrop(b);else render()},
  sayAdd(){hush();const y=S.say,lost=y.groups.flatMap(g=>g.items).find(i=>i.unknown&&!(i.c!==undefined&&i.c!==''&&+i.c>=0&&+i.c<5000));
    if(lost){y.ask=`Type the calories for ${lost.name}, or remove it.`;render();return}
    document.activeElement?.blur?.();
    const over=new Set();
    for(const g of y.groups){
      const its=g.items.map(i=>{if(!i.unknown){const{heard,note,...x}=perDay(i,g.days.length);return x}
        const id='c-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);save('foods',id,{id,name:i.name,s:'1 serving',c:+i.c,buy:i.name});return asItem(id)});
      if(g.replace)for(const d of g.days)save('eats',d,{...eats(d),date:d,[g.slot]:[]});
      S.also=new Set(g.days);putItems(g.slot,its);g.days.forEach(d=>{if(check(eats(d),calGoal()).warn==='Over')over.add(d)})}
    const days=l=>[...l].sort().map(d=>fmt(d,{weekday:'short'})).join(', ');
    S.mday=y.groups[0].days[0];
    const done='Added '+y.groups.map(g=>`${g.slot==='other'?'snacks':g.slot} on ${days(g.days)}`).join('; ')+'.'+(over.size?` Over your target on ${days(over)}.`:'');
    S.say={done,text:'',groups:[]};S.meal='plan';S.saying=false;location.replace('#meals');render();scrollTo(0,0)},
  cook:b=>{location.hash='cook-'+b.dataset.k},
  plate:b=>{S.plate[b.dataset.k]=b.dataset.v;render()},
  addPlate(){putItems('dinner',plateItems(S.plate));render();scrollTo(0,0)},
  addQuick:b=>{putItems(S.add,QUICK[S.add][+b.dataset.i]);render();scrollTo(0,0)},
  ideas:b=>{S.ideas=b.dataset.v;S.wmsg='';render()},
  wday:b=>{S.wday=b.dataset.d;S.wmsg='';render()},wslot:b=>{S.wslot=b.dataset.s;S.wmsg='';render()},
  addOut(b){const i=asItem(b.dataset.id);S.also=new Set([S.wday]);putItems(S.wslot,[i]);S.wmsg=`Added ${i.name} to ${S.wslot} on ${fmt(S.wday,WMD)}.`;render()},
  addUsual:b=>{putItems(S.add,S.data.usuals[b.dataset.id].items);render()},
  addRecipe:b=>{putItems(b.dataset.s,[asItem('r:'+b.dataset.id)]);$('#rMsg').textContent=`Added to ${b.textContent.toLowerCase()} on ${[...S.also].sort().map(d=>fmt(d,DAY)).join(', ')}.`},
  dropUsual:b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Remove?';return}save('usuals',b.dataset.id,null);render()},
  usual:b=>{const k=b.dataset.s;save('usuals',Date.now().toString(36),{slot:k,items:eats(mday())[k]});render()},
  newFood(){const name=$('#nName').value.trim(),c=parseInt($('#nCal').value);if(!name||!(c>=0&&c<5000)){$('#nMsg').textContent='Add a name and the calories in one serving.';return}
    const id='c-'+Date.now().toString(36);save('foods',id,{id,name,s:'1 serving',c,buy:name});document.activeElement?.blur?.();putItems(S.add,[asItem(id)]);render()},
  qty(b){const e=JSON.parse(JSON.stringify(eats(mday()))),l=e[b.dataset.s],i=l[+b.dataset.j];i.q+=+b.dataset.n;if(i.q<=0)l.splice(+b.dataset.j,1);save('eats',e.date,e);render()},
  copyStart(){S.copying=new Set();render()},
  copyTo(b){const d=b.dataset.d;if(!S.copying.delete(d))S.copying.add(d);render()},
  copyDay(){for(const d of S.copying)save('eats',d,{...eats(mday()),date:d});S.copying=null;render()},
  lastWeek(){for(const d of weekOf(mday()))if(planned(eats(add(d,-7))))save('eats',d,{...eats(add(d,-7)),date:d});render()},
  calTarget(){const v=parseInt($('#ct').value.replace(/,/g,''));if(!(v>=FLOOR&&v<=5000)){$('#ctMsg').textContent=`Type a number of ${num(FLOOR)} or more. Eating less than that is something to do only with a doctor.`;return}
    document.activeElement?.blur?.();save('settings','main',{...cfg(),calTarget:v});render()},
  calAuto(){const c={...cfg()};delete c.calTarget;save('settings','main',c);render()},
  need(b){const k={...need()},id=b.dataset.id;k[id]?delete k[id]:k[id]=true;save('ticks',weekStart(mday()),{need:k});render()},
  needAll(){const all=shopList(weekOf(mday())),k=need();save('ticks',weekStart(mday()),{need:all.every(i=>k[i.name])?{}:Object.fromEntries(all.map(i=>[i.name,true]))});render()},
  /* same site, same phone: the grocery app reads this when it opens. Only item names and amounts go over. */
  send(){try{localStorage.setItem('glist-import',JSON.stringify({from:'Fitness coach',t:Date.now(),items:toBuy()}));location.href='../glistapp/'}catch{$('#cMsg').textContent="Couldn't open your grocery list. Free up some storage and try again."}},
  async copy(){const t=toBuy().map(i=>`${i.qty>1?i.qty+' ':''}${i.name}`).join('\n'),m=$('#cMsg');
    try{await navigator.clipboard.writeText(t);m.textContent=`Copied ${t.split('\n').length} items.`}
    catch{const a=$('#cText');a.hidden=false;a.value=t;a.focus();a.select();m.textContent='Press and hold the list below to copy it.'}},
  addAct(){const min=parseInt($('#aMin').value),mi=parseFloat($('#aMi').value);if(!(min>0&&min<1000)){$('#aMsg').textContent='Add the minutes first.';return}
    save('activities',S.day+'-'+Date.now().toString(36),{date:S.day,type:$('#aType').value,min,mi:mi>0?mi:null});render()},
  delAct:b=>{save('activities',b.dataset.id,null);render()},
  range:b=>{S.range=+b.dataset.v;render()},
  editW:b=>{S.day=S.ew=b.dataset.d;S.note=null;S.tab='today';location.hash='today';render();scrollTo(0,0)},
  goal(){const v=parseFloat($('#goal').value);if(!(v>=80&&v<=600)){$('#gMsg').textContent='Type a goal in pounds.';return}
    document.activeElement?.blur?.();save('settings','main',{...cfg(),goal:v});render();$('#gMsg').textContent=`Goal set to ${v} lb.`},
  async syncNow(){await store.sync();render();$('#lMsg').textContent=S.err||'Up to date.'},
  qr(){const q=qrcode(0,'M');q.addData(location.origin+location.pathname+'#connect-'+store.code());q.make();
    $('#qr').innerHTML=`<div style="background:#fff;padding:14px;width:min(100%,300px);margin-top:10px">${q.createSvgTag({cellSize:4,margin:0,scalable:true})}</div><p class="small" style="margin-top:8px">Scan this with the other device's camera. Treat it like a password: anyone who scans it can see your data.</p>`},
  leave(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=store.pending()?'Tap again. Unsent changes on this device will be lost':'Tap again to disconnect';return}store.disconnect();S.data=Object.fromEntries(COLS.map(c=>[c,{}]));S.garmin=null;S.err=null;S.seenHash=null;location.hash='today';render()},
  async connect(){const u=$('#cUrl').value.trim(),k=$('#cKey').value.trim(),m=$('#cErr');
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)||k.length<20){m.textContent='Check both fields. The web app address starts with https://script.google.com and ends in /exec.';return}
    m.textContent='Connecting…';const e=await store.connect(u,k);if(e)m.textContent=e;else render()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b)});
view.addEventListener('input',e=>{if(e.target.id==='sayText'){sayText(e.target.value);$('#sayOut').innerHTML=sayOutHTML()}if(e.target.classList.contains('kcal')){const g=S.say.groups[e.target.dataset.g];g.items[+e.target.dataset.i].c=e.target.value.replace(/\D/g,'');e.target.closest('.said').querySelector('.tot b').textContent=num(round(sayCal(g)))}if(e.target.id==='fq'){S.q=e.target.value;$('#fres').innerHTML=resultsHTML()}if(e.target.id==='lb')S.draft={d:S.day,v:e.target.value}});
view.addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='lb')saveWeight(false);if(e.target.id==='fq')e.target.blur()});
view.addEventListener('change',e=>{const{e:id,j,k}=e.target.dataset;if(!id)return;const d=pickDay(),v=parseFloat(e.target.value);edit(d,s=>setRow(s,d,id,+j,{[k]:isFinite(v)?v:k==='w'?null:''}));
  if(k==='w'&&isFinite(v))S.data.sessions[d].sets[id].forEach((r,i)=>{const f=$(`#w-${id}-${i}`);if(f&&i>+j&&!r.d)f.value=r.w})});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.tab==='today'&&!S.draft&&S.day&&S.seen!==today()){S.day=null;paint()}S.seen=today()});
const ro=new ResizeObserver(()=>{if(S.tab==='progress')drawChart()});ro.observe(view);

/* the grocery app can take a list only once its half of the link is on the site; until then this offers a copy */
fetch('../glistapp/js/import.js',{method:'HEAD'}).then(r=>{S.linked=r.ok;localStorage.setItem('fit-linked',r.ok?'1':'')}).catch(()=>{S.linked=!!localStorage.getItem('fit-linked')}).then(paint);

/* ---- start ---- */
function connectHTML(){return `<div class="band"><div class="wrap top"><h1>Fitness coach</h1><p style="margin-top:8px">Connect this device to your private Google Sheet. You only do this once.</p></div></div><div class="wrap"><section>
  <label for="cUrl"><strong>Web app address</strong></label><div class="field"><input id="cUrl" type="url" autocomplete="off" placeholder="https://script.google.com/…/exec"></div>
  <p style="margin-top:16px"><label for="cKey"><strong>Private key</strong></label></p><div class="field"><input id="cKey" type="password" autocomplete="off"></div>
  <button class="btn wide" style="margin-top:16px" data-a="connect">Connect</button><p id="cErr" role="status" style="margin-top:10px">${esc(S.err||'')}</p>
  <p class="call">Already connected on another device? Open Progress there, tap Connect another device, and scan the code.</p></section></div>`}
store.onChange(({docs,garmin,error})=>{
  const next=Object.fromEntries(COLS.map(c=>[c,{}]));
  for(const[k,v]of Object.entries(docs)){const i=k.indexOf('/'),c=k.slice(0,i);if(next[c])next[c][k.slice(i+1)]=v}
  S.data=next;S.garmin=readGarmin(garmin);S.err=error;paint()});
(async()=>{
  S.seen=today();
  /* a scanned code: take it out of the address bar before anything else */
  const h=location.hash.slice(1);
  if(h.startsWith('connect-')){history.replaceState(null,'',location.pathname);const c=store.parse(h.slice(8));if(c){const e=await store.connect(c.url,c.key);if(e)S.err=e}else S.err='That code didn\'t work. Show it again on the other device.'}
  store.load();route();store.sync()})();
for(const ev of['online','focus'])addEventListener(ev,()=>store.sync());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)store.sync()});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('serviceWorker.js').catch(()=>{}));
