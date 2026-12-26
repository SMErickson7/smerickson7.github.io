/* ---- exercise figures: two poses each, joints solved so limbs keep their length ----
   side view faces right. hip, hand, foot are points; a is torso lean in degrees (forward positive).
   w: limbs that do the work. gear: db (one in each hand), one (single dumbbell), or cable from point c. */
export const MOVES={
'goblet-squat':{m:'quads and glutes',w:'t',g:'one',A:{hip:[105,97],a:0,hand:[124,62],foot:[110,182]},B:{hip:[84,142],a:28,hand:[128,108],foot:[110,182]}},
'db-bench':{m:'chest and triceps',w:'cu',g:'db',p:'flat',A:{hip:[142,130],a:-90,hand:[100,108],foot:[176,182]},B:{hip:[142,130],a:-90,hand:[90,73],foot:[176,182]}},
'db-rdl':{m:'hamstrings and glutes',w:'t',g:'db',A:{hip:[105,96],a:0,hand:[113,101],foot:[108,182]},B:{hip:[84,102],a:72,hand:[128,143],foot:[108,182]}},
'cable-row':{m:'upper back and biceps',w:'cu',c:[226,82],A:{hip:[92,98],a:6,hand:[153,68],foot:[98,182]},B:{hip:[92,98],a:0,hand:[114,82],foot:[98,182]}},
'face-pull':{m:'rear shoulders and upper back',w:'u',e:1,c:[226,34],A:{hip:[92,97],a:0,hand:[149,42],foot:[96,182]},B:{hip:[92,97],a:-3,hand:[84,29],foot:[96,182]}},
'plank':{m:'abs and core',w:'c',still:1,A:{hip:[108,150],a:80,hand:[184,176],foot:[22,176]},B:{hip:[108,148],a:81,hand:[184,176],foot:[22,176]}},
'split-squat':{m:'quads and glutes',w:'t',g:'db',A:{hip:[100,104],a:3,hand:[104,109],foot:[140,182],foot2:[60,180]},B:{hip:[100,139],a:5,hand:[106,144],foot:[140,182],foot2:[60,180]}},
'pulldown':{m:'back and biceps',kneel:1,w:'cu',c:[170,6],A:{hip:[104,121],a:-4,hand:[137,24],foot:[66,178]},B:{hip:[104,121],a:-10,hand:[124,72],foot:[66,178]}},
'incline-press':{m:'upper chest and shoulders',w:'cu',g:'db',p:'incline',A:{hip:[138,142],a:-58,hand:[108,102],foot:[178,182]},B:{hip:[138,142],a:-58,hand:[98,58],foot:[178,182]}},
'pull-through':{m:'glutes and hamstrings',w:'t',c:[12,172],A:{hip:[82,104],a:72,hand:[88,136],foot:[106,182]},B:{hip:[108,96],a:-3,hand:[116,101],foot:[106,182]}},
'lateral-raise':{m:'side shoulders',v:'front',w:'u',g:'db',A:{hip:[120,98],hand:[150,107],foot:[134,182]},B:{hip:[120,98],hand:[191,50],foot:[134,182]}},
'pushdown':{m:'triceps',w:'u',c:[142,6],A:{hip:[100,97],a:4,hand:[130,62],foot:[104,182]},B:{hip:[100,97],a:4,hand:[118,101],foot:[104,182]}},
'hip-thrust':{m:'glutes and hamstrings',w:'t',g:'hip',p:'side',A:{hip:[122,154],a:-51,hand:[118,142],foot:[172,182]},B:{hip:[133,122],a:-88,hand:[126,110],foot:[172,182]}},
'one-arm-row':{m:'upper back and biceps',w:'cu',g:'near',p:'row',A:{hip:[88,108],a:80,hand:[139,156],hand2:[158,148],foot:[84,182],foot2:[56,144]},B:{hip:[88,108],a:80,hand:[116,114],hand2:[158,148],foot:[84,182],foot2:[56,144]}},
'shoulder-press':{m:'shoulders and triceps',v:'front',w:'u',g:'db',p:'seat',A:{hip:[120,140],hand:[158,72],foot:[142,184]},B:{hip:[120,140],hand:[142,34],foot:[142,184]}},
'sumo-squat':{m:'glutes and inner thighs',v:'front',w:'t',g:'mid',A:{hip:[120,106],hand:[123,111],foot:[158,182]},B:{hip:[120,140],hand:[123,146],foot:[158,182]}},
'hammer-curl':{m:'biceps and forearms',w:'u',g:'db',A:{hip:[105,97],a:0,hand:[112,101],foot:[110,182]},B:{hip:[105,97],a:0,hand:[125,56],foot:[110,182]}},
'overhead-ext':{m:'triceps',w:'u',kneel:1,c:[16,150],A:{hip:[104,121],a:4,hand:[90,48],foot:[66,178]},B:{hip:[104,121],a:4,hand:[117,14],foot:[66,178]}},
'cable-press':{m:'chest and triceps',w:'cu',c:[12,56],A:{hip:[108,97],a:4,hand:[126,62],foot:[106,182]},B:{hip:[108,97],a:8,hand:[171,50],foot:[106,182]}},
'crunch':{m:'abs',w:'c',A:{hip:[122,174],a:-88,hand:[54,160],foot:[170,182]},B:{hip:[122,174],a:-60,hand:[63,132],foot:[170,182]}},
'dead-bug':{m:'deep abs',w:'c',A:{hip:[122,174],a:-90,hand:[70,118],hand2:[70,118],foot:[166,132],foot2:[166,132]},B:{hip:[122,174],a:-90,hand:[14,164],hand2:[70,118],foot:[208,166],foot2:[166,132]}},
'leg-raise':{m:'lower abs',w:'ct',A:{hip:[122,174],a:-90,hand:[126,180],foot:[208,168]},B:{hip:[122,174],a:-90,hand:[126,180],foot:[134,88]}},
'cable-crunch':{m:'abs',w:'c',kneel:1,c:[172,6],A:{hip:[104,121],a:8,hand:[130,52],foot:[66,178]},B:{hip:[104,121],a:72,hand:[172,114],foot:[66,178]}},
'curl':{m:'biceps',w:'u',g:'db',A:{hip:[105,97],a:0,hand:[112,101],foot:[110,182]},B:{hip:[105,97],a:0,hand:[125,56],foot:[110,182]}},
'pallof':{m:'abs and obliques',w:'c',tag:'The cable pulls from your side',g:'grip',A:{hip:[96,97],a:0,hand:[118,64],foot:[100,182]},B:{hip:[96,97],a:0,hand:[153,58],foot:[100,182]}}};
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
const plateAt=(p,r=9)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="var(--ink)"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="var(--fill)"/>`;
const bar=(p,v)=>v?`<path d="M${p[0]} ${p[1]-9}v18" stroke="var(--ink)" stroke-width="5"/><path d="M${p[0]-9} ${p[1]-11}h18M${p[0]-9} ${p[1]+11}h18" stroke="var(--ink)" stroke-width="8"/>`:`<path d="M${p[0]-10} ${p[1]}h20" stroke="var(--ink)" stroke-width="5"/><path d="M${p[0]-11} ${p[1]-7}v14M${p[0]+11} ${p[1]-7}v14" stroke="var(--ink)" stroke-width="7"/>`;
export function drawFig(f,t){
  const P={};for(const k in f.A)P[k]=mix(f.A[k],f.B[k],t);
  const N='var(--limb)',H='var(--blue)',col=k=>f.w.includes(k)?H:N,seg=(d,w,c)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
  let o=`<path d="M8 189H232" stroke="var(--line)" stroke-width="3"/>`;if(f.p)o+=`<path d="${PROPS[f.p]}" stroke="var(--soft)" stroke-width="7"/>`;
  if(f.v==='front'){
    const [hx,hy]=P.hip,sy=hy-LEN.torso,mir=p=>[2*hx-p[0],p[1]];
    const S1=[hx+17,sy+4],[el,ha]=joint(S1,P.hand,LEN.ua,LEN.fa,-1),H1=[hx+8,hy],[kn,an]=joint(H1,P.foot,LEN.th,LEN.sh,1);
    for(const m of[p=>p,mir]){o+=seg(L(m(H1),m(kn)),15,col('t'))+seg(L(m(kn),m(an)),12,N)+seg(L(m(an),m([an[0]+7,an[1]+2])),9,N)}
    o+=`<path d="${L([hx-13,sy+7],[hx+13,sy+7],[hx+8,hy-4],[hx-8,hy-4])}Z" fill="${col('c')}" stroke="${col('c')}" stroke-width="14"/><circle cx="${hx}" cy="${sy-19}" r="12" fill="${N}"/>`;
    for(const m of[p=>p,mir]){o+=seg(L(m(S1),m(el)),12,col('u'))+seg(L(m(el),m(ha)),10,N)}
    if(f.g==='db')o+=bar(ha)+bar(mir(ha));if(f.g==='mid')o+=bar([hx,ha[1]+12],1);
    return o}
  const r=P.a*Math.PI/180,hip=P.hip,u=[Math.sin(r),-Math.cos(r)],sh=[hip[0]+u[0]*LEN.torso,hip[1]+u[1]*LEN.torso],hd=[sh[0]+u[0]*21,sh[1]+u[1]*21];
  const leg=(ft,c1,c2)=>{const[k,a]=joint(hip,ft,LEN.th,LEN.sh,1);return seg(L(hip,k),16,c1)+seg(L(k,a),12,c2)+seg(L(a,[a[0]+(f.p==='row'&&ft===P.foot2||f.kneel?-8:11),a[1]+2]),9,c2)};
  const [el,ha]=joint(sh,P.hand,LEN.ua,LEN.fa,f.e||-1),far='var(--far)';
  if(P.foot2)o+=leg(P.foot2,far,far);
  if(P.hand2){const[e2,h2]=joint(sh,P.hand2,LEN.ua,LEN.fa,-1);o+=seg(L(sh,e2,h2),10,far)}
  if(f.c)o+=`<path d="${L(ha,f.c)}" stroke="var(--soft)" stroke-width="2"/><circle cx="${f.c[0]}" cy="${f.c[1]}" r="7" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
  o+=leg(P.foot,col('t'),N)+seg(L([hip[0]+u[0]*4,hip[1]+u[1]*4],[sh[0]-u[0]*4,sh[1]-u[1]*4]),23,col('c'))+`<circle cx="${hd[0]}" cy="${hd[1]}" r="12" fill="${N}"/>`;
  const gear=f.g==='one'?bar(ha,1):f.g==='db'||f.g==='near'?plateAt(ha):f.g==='hip'?plateAt([hip[0]-u[1]*-2,hip[1]-20],10):f.c||f.g==='grip'?`<circle cx="${ha[0]}" cy="${ha[1]}" r="6" fill="var(--ink)"/>`:'';
  /* the near arm sits on the torso, so it gets a thin edge */
  o+=seg(L(sh,el,ha),15,'var(--fill)')+(f.g==='one'?gear:'')+seg(L(sh,el),11,col('u'))+seg(L(el,ha),10,N)+(f.g==='one'?'':gear);
  return o}
