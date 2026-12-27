/* ---- drawn figures: two poses each, start and finish, joints solved so limbs keep their length ----
   side view faces right; v:'front' faces you; v:'top' is seen from above, facing up the page. hip, hand, foot are points; a is torso lean in degrees (forward positive).
   w: limbs that do the work. gear: db (one in each hand), one (single dumbbell), or cable from point c.
   mark: a list of [words, x, y] printed on the picture. */
const ABOVE=[['From',10,22],['above',10,42]];
export const MOVES={
'goblet-squat':{m:'quads and glutes',w:'t',g:'one',A:{hip:[105,97],a:0,hand:[124,62],foot:[110,182]},B:{hip:[84,142],a:28,hand:[128,108],foot:[110,182]}},
'db-bench':{m:'chest and triceps',w:'cu',g:'db',p:'flat',A:{hip:[142,130],a:-90,hand:[100,108],foot:[176,182]},B:{hip:[142,130],a:-90,hand:[90,73],foot:[176,182]}},
'db-rdl':{m:'hamstrings and glutes',w:'t',g:'db',A:{hip:[105,96],a:0,hand:[113,101],foot:[108,182]},B:{hip:[84,102],a:72,hand:[128,143],foot:[108,182]}},
'cable-row':{m:'upper back and biceps',w:'cu',c:[226,82],A:{hip:[92,98],a:6,hand:[153,68],foot:[98,182]},B:{hip:[92,98],a:0,hand:[114,82],foot:[98,182]}},
'face-pull':{m:'rear shoulders and upper back',w:'u',e:1,c:[226,34],A:{hip:[92,97],a:0,hand:[149,42],foot:[96,182]},B:{hip:[92,97],a:-3,hand:[84,29],foot:[96,182]}},
'plank':{m:'abs and core',w:'c',still:1,A:{hip:[108,150],a:80,hand:[184,176],foot:[22,176]},B:{hip:[108,148],a:81,hand:[184,176],foot:[22,176]}},
'split-squat':{m:'quads and glutes',w:'t',g:'db',A:{hip:[100,104],a:3,hand:[104,109],foot:[140,182],foot2:[60,180]},B:{hip:[100,139],a:5,hand:[106,144],foot:[140,182],foot2:[60,180]}},
'pulldown':{m:'back and biceps',kneel:1,w:'cu',c:[170,16],A:{hip:[104,121],a:-4,hand:[137,24],foot:[66,178]},B:{hip:[104,121],a:-10,hand:[124,72],foot:[66,178]}},
'incline-press':{m:'upper chest and shoulders',w:'cu',g:'db',p:'incline',A:{hip:[138,142],a:-58,hand:[108,102],foot:[178,182]},B:{hip:[138,142],a:-58,hand:[98,58],foot:[178,182]}},
'pull-through':{m:'glutes and hamstrings',w:'t',c:[12,172],A:{hip:[82,104],a:72,hand:[88,136],foot:[106,182]},B:{hip:[108,96],a:-3,hand:[116,101],foot:[106,182]}},
'lateral-raise':{m:'side shoulders',v:'front',w:'u',g:'db',A:{hip:[120,98],hand:[150,107],foot:[134,182]},B:{hip:[120,98],hand:[191,50],foot:[134,182]}},
'pushdown':{m:'triceps',w:'u',c:[142,16],A:{hip:[100,97],a:4,hand:[130,62],foot:[104,182]},B:{hip:[100,97],a:4,hand:[118,101],foot:[104,182]}},
'hip-thrust':{m:'glutes and hamstrings',w:'t',g:'hip',p:'side',A:{hip:[122,154],a:-51,hand:[118,142],foot:[172,182]},B:{hip:[133,122],a:-88,hand:[126,110],foot:[172,182]}},
'one-arm-row':{m:'upper back and biceps',w:'cu',g:'near',p:'row',A:{hip:[88,108],a:80,hand:[139,156],hand2:[158,148],foot:[84,182],foot2:[56,144]},B:{hip:[88,108],a:80,hand:[116,114],hand2:[158,148],foot:[84,182],foot2:[56,144]}},
'shoulder-press':{m:'shoulders and triceps',v:'front',w:'u',g:'db',p:'seat',A:{hip:[120,140],hand:[158,72],foot:[142,184]},B:{hip:[120,140],hand:[142,34],foot:[142,184]}},
'sumo-squat':{m:'glutes and inner thighs',v:'front',w:'t',g:'mid',A:{hip:[120,106],hand:[123,111],foot:[158,182]},B:{hip:[120,140],hand:[123,146],foot:[158,182]}},
'hammer-curl':{m:'biceps and forearms',w:'u',g:'hammer',mark:[['Thumbs up',132,22]],A:{hip:[105,97],a:0,hand:[112,101],foot:[110,182]},B:{hip:[105,97],a:0,hand:[125,56],foot:[110,182]}},
'overhead-ext':{m:'triceps',w:'u',kneel:1,c:[16,150],A:{hip:[104,121],a:4,hand:[90,48],foot:[66,178]},B:{hip:[104,121],a:4,hand:[117,14],foot:[66,178]}},
'cable-press':{m:'chest and triceps',w:'cu',c:[12,56],A:{hip:[108,97],a:4,hand:[126,62],foot:[106,182]},B:{hip:[108,97],a:8,hand:[171,50],foot:[106,182]}},
'crunch':{m:'abs',w:'c',A:{hip:[122,174],a:-88,hand:[54,160],foot:[170,182]},B:{hip:[122,174],a:-60,hand:[63,132],foot:[170,182]}},
'dead-bug':{m:'deep abs',w:'c',A:{hip:[122,174],a:-90,hand:[70,118],hand2:[70,118],foot:[166,132],foot2:[166,132]},B:{hip:[122,174],a:-90,hand:[14,164],hand2:[70,118],foot:[208,166],foot2:[166,132]}},
'leg-raise':{m:'lower abs',w:'ct',A:{hip:[122,174],a:-90,hand:[126,180],foot:[208,168]},B:{hip:[122,174],a:-90,hand:[126,180],foot:[134,88]}},
'cable-crunch':{m:'abs',w:'c',kneel:1,c:[172,16],A:{hip:[104,121],a:8,hand:[130,52],foot:[66,178]},B:{hip:[104,121],a:72,hand:[172,114],foot:[66,178]}},
'curl':{m:'biceps',w:'u',g:'db',mark:[['Palms up',132,22]],A:{hip:[105,97],a:0,hand:[112,101],foot:[110,182]},B:{hip:[105,97],a:0,hand:[125,56],foot:[110,182]}},
'pallof':{m:'abs and obliques',v:'top',post:[218,58],A:{el:[158,88],hand:[124,84]},B:{el:[136,78],hand:[122,40]},mark:ABOVE},
/* second angles, for what the first picture hides */
'press-top':{v:'top',lie:1,g:'db',A:{el:[176,142],hand:[176,142]},mark:[...ABOVE,['Elbows',160,50],['45°',160,70]]},
'row-top':{v:'top',g:'bar',post:[120,14],A:{el:[146,78],hand:[138,52]},B:{el:[150,134],hand:[138,88]},mark:[...ABOVE,['Palms down',72,180]]},
'cable-press-top':{v:'top',one:1,g:'grip',post:[150,186],A:{el:[172,122],hand:[158,98]},B:{el:[154,78],hand:[140,46]},mark:ABOVE},
'pulldown-front':{v:'front',w:'cu',g:'bar',kneel:1,A:{hip:[120,138],hand:[150,26],foot:[134,182]},B:{hip:[120,138],hand:[150,86],foot:[134,182]},mark:[['Palms',172,130],['forward',172,150]]},
/* stretches */
'calf-bent':{m:'lower calf',w:'s',prop:'M184 14V186',A:{hip:[104,110],a:14,hand:[176,58],foot:[64,182],foot2:[142,182]}},
'hamstring-lying':{m:'back of the thigh',w:'t',towel:1,A:{hip:[122,174],a:-90,hand:[112,132],foot:[180,112],foot2:[210,177]},B:{hip:[122,174],a:-90,hand:[98,124],foot:[138,90],foot2:[210,177]}},
'figure-four':{m:'glutes and outer hip',v:'four',A:{el:[74,90],hand:[72,130],el2:[166,90],hand2:[168,130]},B:{el:[76,92],hand:[98,140],el2:[158,96],hand2:[116,138]},mark:ABOVE},
'open-book':{m:'upper back and chest',w:'u',air:1,k:-1,A:{hip:[142,84],a:-90,hand:[92,140],hand2:[92,140],foot:[186,128]},B:{hip:[142,84],a:-90,hand:[88,28],hand2:[92,140],foot:[186,128]},mark:ABOVE}};
const LEN={torso:52,ua:30,fa:28,th:44,sh:44};
/* bend point between a and b; side picks which way the joint points */
function joint(a,b,l1,l2,side){
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01;const m=l1+l2-.2;let e=b;
  if(d>m){e=[a[0]+dx/d*m,a[1]+dy/d*m];dx=e[0]-a[0];dy=e[1]-a[1];d=m}
  const x=(d*d+l1*l1-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  return[[a[0]+dx/d*x+side*dy/d*h,a[1]+dy/d*x-side*dx/d*h],e]}
const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
const L=(...p)=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L');
const PROPS={flat:'M62 143H156M76 143V182M142 143V182',incline:'M74 116L136 154H166M96 134V182M150 154V182',side:'M48 131H84M54 131V182M78 131V182',row:'M46 153H176M62 153V182M160 153V182',seat:'M98 151H142M104 151V182M136 151V182'};
const INK='var(--ink)',SKIN='var(--bg)',WORK='var(--blue)';
/* a limb is a filled shape with a dark outline, like the line drawings it sits next to */
const limb=(d,w,c)=>`<path d="${d}" stroke="${INK}" stroke-width="${w+4}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
const ball=(x,y,r,c)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
const plateAt=(p,r=10)=>ball(p[0],p[1],r,INK)+`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${SKIN}"/>`;
/* a dumbbell seen side-on; deg turns the handle */
const bell=(p,deg=0,k=1)=>`<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${deg}) scale(${k})" stroke="${INK}"><path d="M-12 0h24" stroke-width="5"/><path d="M-13 -7v14M13 -7v14" stroke-width="8"/></g>`;
/* the cable machine: post, weight stack and the pulley the cable runs from */
function machine(c){const x=c[0]>120?224:16;
  return `<path d="M${x} 8V186" stroke="var(--limb)" stroke-width="10"/><path d="M${x-5} 140h10M${x-5} 150h10M${x-5} 160h10M${x-5} 170h10M${x-5} 180h10" stroke="${INK}" stroke-width="3"/>${Math.abs(c[0]-x)>8?`<path d="M${x} ${c[1]}H${c[0]}" stroke="var(--limb)" stroke-width="6"/>`:''}`}
const cable=(a,c)=>`<path d="${L(a,c)}" stroke="${INK}" stroke-width="2"/>${ball(c[0],c[1],7,SKIN)}`;
const words=f=>(f.mark||[]).map(([w,x,y])=>`<text x="${x}" y="${y}" fill="${INK}" stroke="none" font-size="17" font-weight="700">${w}</text>`).join('');
export function drawFig(f,t){
  const P={};for(const k in f.A)P[k]=f.B?mix(f.A[k],f.B[k],t):f.A[k];
  const col=k=>f.w?.includes(k)?WORK:SKIN;
  if(f.v==='top')return topFig(f,P);if(f.v==='four')return fourFig(f,P);
  let o=f.air?'':`<path class="floor" d="M8 189H232" stroke="var(--line)" stroke-width="3"/>`;if(f.p)o+=`<path d="${PROPS[f.p]}" stroke="var(--limb)" stroke-width="7"/>`;if(f.prop)o+=`<path d="${f.prop}" stroke="var(--limb)" stroke-width="8"/>`;
  if(f.v==='front'){
    const [hx,hy]=P.hip,sy=hy-LEN.torso,mir=p=>[2*hx-p[0],p[1]];
    const S1=[hx+17,sy+4],[el,ha]=joint(S1,P.hand,LEN.ua,LEN.fa,-1),H1=[hx+8,hy],[kn,an]=f.kneel?[P.foot,null]:joint(H1,P.foot,LEN.th,LEN.sh,1);
    for(const m of[p=>p,mir]){if(an)o+=limb(L(m(an),m([an[0]+7,an[1]+2])),9,SKIN)+limb(L(m(kn),m(an)),12,SKIN);o+=limb(L(m(H1),m(kn)),15,col('t'))}
    const T=L([hx-13,sy+7],[hx+13,sy+7],[hx+8,hy-4],[hx-8,hy-4])+'Z';
    o+=`<path d="${T}" stroke="${INK}" stroke-width="18"/><path d="${T}" fill="${col('c')}" stroke="${col('c')}" stroke-width="14"/>`+ball(hx,sy-19,12,SKIN);
    for(const m of[p=>p,mir])o+=limb(L(m(S1),m(el)),12,col('u'))+limb(L(m(el),m(ha)),10,SKIN);
    if(f.g==='db')o+=bell(ha)+bell(mir(ha));if(f.g==='mid')o+=bell([hx,ha[1]+12],90);
    if(f.g==='bar')o+=`<path d="M${hx} 0V${ha[1]}" stroke="${INK}" stroke-width="2"/><path d="M${2*hx-ha[0]-16} ${ha[1]}H${ha[0]+16}" stroke="${INK}" stroke-width="5"/>`+ball(ha[0],ha[1],6,SKIN)+ball(2*hx-ha[0],ha[1],6,SKIN);
    return o+words(f)}
  const r=P.a*Math.PI/180,hip=P.hip,u=[Math.sin(r),-Math.cos(r)],sh=[hip[0]+u[0]*LEN.torso,hip[1]+u[1]*LEN.torso],hd=[sh[0]+u[0]*21,sh[1]+u[1]*21];
  const leg=(ft,c1,c2)=>{const[k,a]=joint(hip,ft,LEN.th,LEN.sh,f.k||1);return limb(L(a,[a[0]+(f.p==='row'&&ft===P.foot2||f.kneel?-8:11),a[1]+2]),9,c2)+limb(L(k,a),12,c2)+limb(L(hip,k),16,c1)};
  const [el,ha]=joint(sh,P.hand,LEN.ua,LEN.fa,f.e||-1),far='var(--far)';
  if(f.c)o+=machine(f.c);
  if(P.foot2)o+=leg(P.foot2,far,far);
  if(P.hand2){const[e2,h2]=joint(sh,P.hand2,LEN.ua,LEN.fa,-1);o+=limb(L(sh,e2,h2),10,far)}
  if(f.c)o+=cable(ha,f.c);
  if(f.towel)o+=`<path d="${L(ha,P.foot)}" stroke="${WORK}" stroke-width="4"/>`;
  o+=leg(P.foot,col('t'),col('s'))+limb(L([hip[0]+u[0]*4,hip[1]+u[1]*4],[sh[0]-u[0]*4,sh[1]-u[1]*4]),23,col('c'))+ball(hd[0],hd[1],12,SKIN);
  const gear=f.g==='one'?bell(ha,90):f.g==='hammer'?bell(ha,Math.atan2(ha[1]-el[1],ha[0]-el[0])*180/Math.PI-90):f.g==='db'||f.g==='near'?plateAt(ha):f.g==='hip'?plateAt([hip[0]-u[1]*-2,hip[1]-20]):f.c?ball(ha[0],ha[1],6,INK):'';
  o+=(f.g==='one'?gear:'')+limb(L(el,ha),10,SKIN)+limb(L(sh,el),11,col('u'))+(f.g==='one'?'':gear);
  return o+words(f)}
/* from above: el and hand are the right arm, the left one mirrors it unless both hands share one handle */
function topFig(f,P){
  const sy=f.lie?88:118,mir=p=>[240-p[0],p[1]],S1=[144,sy],[ex,ha]=[P.el,P.hand];let o='';
  if(f.lie)o+=`<rect x="98" y="24" width="44" height="172" rx="6" fill="var(--far)" stroke="${INK}" stroke-width="2"/>`+limb(L([110,176],[108,200]),15,SKIN)+limb(L([130,176],[132,200]),15,SKIN);
  if(f.post)o+=`<rect x="${f.post[0]-13}" y="${f.post[1]-9}" width="26" height="18" rx="3" fill="var(--limb)" stroke="${INK}" stroke-width="2"/>`;
  const pallof=!f.g,arms=f.one?[p=>p]:[p=>p,mir];
  if(f.post)o+=`<path d="${L(f.one||pallof?ha:[120,ha[1]],f.post)}" stroke="${INK}" stroke-width="2"/>`;
  if(f.g==='bar')o+=`<path d="M${240-ha[0]-20} ${ha[1]}H${ha[0]+20}" stroke="${INK}" stroke-width="6"/>`;
  const body=L([98,sy],[142,sy]);
  if(f.lie){const T=L([102,sy],[138,sy],[132,170],[108,170])+'Z';o+=`<path d="${T}" stroke="${INK}" stroke-width="20"/><path d="${T}" fill="${WORK}" stroke="${WORK}" stroke-width="16"/>`}
  const arm=m=>{const s=m(S1),e=m(ex),h=pallof?ha:m(ha);return limb(L(s,e),13,f.lie||f.one||f.g==='bar'?WORK:SKIN)+(h[0]===e[0]&&h[1]===e[1]?'':limb(L(e,h),11,SKIN))};
  const under=f.lie?'':limb(body,24,WORK);
  o+=f.lie?arms.map(arm).join(''):arms.map(arm).join('')+(f.one?limb(L([96,sy],[88,sy+26],[98,sy+40]),11,SKIN):'')+under;
  o+=ball(120,f.lie?54:sy-4,16,SKIN)+(f.lie?'':`<path d="M116 ${sy-20}l4 -6l4 6z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>`);
  if(f.g==='db')o+=bell(ha,20,1.25)+bell(mir(ha),-20,1.25);
  if(f.lie)o+=`<path d="M150 ${sy+28}A34 34 0 0 0 ${S1[0]+22} ${sy+22}" stroke="${INK}" stroke-width="2.5"/>`;
  if(f.g==='bar')o+=ball(ha[0],ha[1],7,SKIN)+ball(240-ha[0],ha[1],7,SKIN);
  if(f.g==='grip'||pallof)o+=ball(ha[0],ha[1],7,INK);
  return o+words(f)}
/* figure four, lying on your back, from above: one ankle across the other knee, hands behind that thigh */
function fourFig(f,P){
  return limb('M104 168V188',13,SKIN)+limb('M110 116L104 166',17,SKIN)+limb(L([98,52],P.el,P.hand),11,SKIN)+limb(L([142,52],P.el2,P.hand2),11,SKIN)+limb('M176 150L98 160',13,SKIN)+limb('M130 116L176 150',17,WORK)
    +`<path d="M102 54H138L132 112H108Z" stroke="${INK}" stroke-width="24"/><path d="M102 54H138L132 112H108Z" fill="${SKIN}" stroke="${SKIN}" stroke-width="20"/>`+ball(120,22,14,SKIN)+words(f)}
/* the start and finish line drawings in images/moves, by exercise: how many, and width over height. Credits are in the README there */
export const PICS={'calf-straight':[1,0.87],'chest-doorway':[2,0.49],'childs-pose':[2,1.49],curl:[2,0.5],'db-bench':[2,0.76],'db-rdl':[2,0.54],'dead-bug':[2,1.86],'face-pull':[2,0.88],'goblet-squat':[2,0.57],'hammer-curl':[2,0.48],'hip-flexor':[2,1.02],'hip-thrust':[2,1.2],'incline-press':[2,0.72],'lateral-raise':[2,0.89],'leg-raise':[2,1.13],'one-arm-row':[2,0.96],'overhead-ext-front':[2,0.62],plank:[1,2.23],'pull-through':[2,0.85],pushdown:[2,0.37],'shoulder-press':[2,0.71],'split-squat':[2,0.66],'sumo-squat':[2,0.59]};
/* what to add under the main picture: another drawing from this file, or 'pic:' for a second pair of images */
export const ANGLES={'db-bench':'press-top','incline-press':'press-top','goblet-squat':'goblet-squat','db-rdl':'db-rdl',curl:'curl','hammer-curl':'hammer-curl',pushdown:'pushdown','split-squat':'split-squat','face-pull':'face-pull','cable-row':'row-top','cable-press':'cable-press-top',pulldown:'pulldown-front','overhead-ext':'pic:overhead-ext-front'};
