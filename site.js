'use strict';
const $ = selector => document.querySelector(selector);
const svg = (id, cls='') => '<svg aria-hidden="true" class="ico '+cls+'"><use href="#'+id+'"/></svg>';
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Manila',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const now = () => { $('#clock').textContent=clock.format(new Date())+' PHT' };
now();
setInterval(now,1000);

function currentSection() {
  $('header').classList.toggle('scrolled',window.scrollY>32);
  for(const key of ['work','about']) {
    const link=$('.navlinks a[href="#'+key+'"]');
    const rect=$('#'+key).getBoundingClientRect();
    const visible=rect.top<=140 && rect.bottom>140;
    link.classList.toggle('active',visible);
    if(visible) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',currentSection,{passive:true});
currentSection();

function starField() {
  const canvas=$('#stars'), ctx=canvas.getContext('2d');
  if(!ctx) return;
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.scale(d,d);
  let seed=1;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<w*h/1130;i++){
    const x=rand()*w, y=rand()*h, size=.22+1.1*rand()**5;
    ctx.fillStyle='rgba(193,215,255,'+(.12+.8*rand())+')';
    ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();
  }
  // Faint continuous tracks behind the sculpture, broken into grains of light.
  for(let i=0;i<6100;i++){
    const u=rand(),t=(rand()+rand()+rand()-1.5), bend=Math.sin(4.2*u-.8+t);
    const x=w*u,y=h*(.65+.21*bend+.15*t+rand()*.046);
    const alpha=rand()**3*(.09+.25*u);
    ctx.fillStyle='rgba(126,171,255,'+alpha+')';
    const r=rand()+.15;
    ctx.fillRect(x,y,r,r);
  }
}
new ResizeObserver(starField).observe($('.atmosphere'));

function coverArt(){
  let waves='',ticks='',voice='';
  for(let i=0;i<39;i++){
    const u=i/38;
    const y=160+u*170;
    waves+='<path d="M-10 '+y+' C90 '+(y-45)+' 85 '+(70-u*86)+' 193 '+(65+u*76)+' S480 '+(440-170*u)+' 610 '+(147-u*97)+'" fill="none" stroke="#315897" opacity=".25" stroke-width=".8"/>';
    waves+='<path d="M-12 '+(117-u*74)+' C97 '+(367-u*150)+' 209 '+(375-u*175)+' 384 '+(252+u*53)+' S501 '+(155+u*19)+' 617 '+(206+u*110)+'" fill="none" stroke="#b8782c" opacity=".32" stroke-width=".8"/>';
  }
  for(let i=0;i<=180;i++){
    const a=(135+270*i/180)*Math.PI/180;
    const r=i%9===0?128:138;
    const pt=r=>[300+r*Math.cos(a),198+r*Math.sin(a)].map(v=>v.toFixed(2)).join(' ');
    ticks+='<path d="M'+pt(r)+' L'+pt(164)+'" stroke="'+(i/180<=.6555?'#f5ba59':'#484036')+'" stroke-width="2.1"/>';
    if(i%9===0)ticks+='<circle cx="'+pt(177).split(' ')[0]+'" cy="'+pt(177).split(' ')[1]+'" r="1.7" fill="#a18150"/>';
  }
  for(let i=0;i<80;i++){
    const x=i*8-16;
    const amp=Math.abs(Math.sin(i*.1+.2)*Math.sin(i*.49))*56+8+12*Math.cos(i*29)**2;
    voice+='<path d="M'+x+' '+(255-amp).toFixed(1)+'v'+(amp*2).toFixed(1)+'" stroke="'+(i%8===4?'#f1ffac':'#18533e')+'" stroke-width="4" stroke-linecap="round"/>';
  }
  $('#waves').innerHTML=waves;
  $('#gauge').innerHTML=ticks;
  $('#voice').innerHTML=voice;
}
coverArt();

// All examples below are local. No inputs go to the project APIs.
const research='https://github.com/frenxpog1/Binisaya-Calibrated-Similarity';
const forecast='https://github.com/frenxpog1/mlbb-mpl-predictor';
const projects={
  likoliko:{
    name:'Likoliko', label:'01 / Undergraduate research',
    intro:'Pharmacists have limited time to check similar medicine names. My thesis partner and I wanted to know if modeling Cebuano pronunciation could help them decide which pairs to review first.',
    prompt:'Choose a word to see candidate spellings',
    examples:[
      ['Tape','teyp · tep · tip'],['Coffee','kofi · kopi · kafi · kofe'],
      ['Paper','peyper · peper · piper'],['Five','fayf · fayv · fayb · payf · payv · fayp']
    ],
    note:'Sample outputs from the Likoliko v3 Cebuano profile. These are possible readings, not verified pronunciations.',
    heading:'What the reviewers found',
    text:'We indexed 25,167 names from the Philippine FDA registry. The thesis score combines phonetic alignment, Cebuano Editex, syllable structure and stress. Reviewers saw the names without the model scores.',
    result:'At the poster cutoff, three reviewers had assessed the same 696 pairs. The corrected Cebuano ranking put 95 majority-positive pairs in its first 100. A comparison method put 97 there. Agreement was low, so we couldn’t establish an advantage. This is a research prototype with no clinical use.',
    links:[['Try Likoliko','https://likoliko-v3.vercel.app/'],['Research & code',research],['Evaluation',research+'/blob/main/docs/evaluation.md']]
  },
  mpl:{
    name:'MPL Predictor',label:'02 / Forecasting',
    intro:'Could a second rating system improve on Elo? I combined Elo with a model that updates its estimate of team strength as each result comes in. I tested the combination in date order across four professional Mobile Legends leagues.',
    prompt:'Compare pre-match picks by league',
    examples:[
      ['All','65.55% · 2,289 of 3,492 correct','Elo got 2,275 right. The combined model picked 14 more winners.'],
      ['PH','66.89% · 687 of 1,027 correct','Elo got 694 right. The combined model picked 7 fewer winners.'],
      ['ID','65.24% · 749 of 1,148 correct','Elo got 737 right. The combined model picked 12 more winners.'],
      ['MY','65.09% · 632 of 971 correct','Elo got 622 right. The combined model picked 10 more winners.'],
      ['SG','63.87% · 221 of 346 correct','Elo got 222 right. The combined model picked 1 fewer winner.']
    ],
    heading:'When accuracy and probability disagree',
    text:'In the Philippines, the combined model chose fewer winners but improved log loss from 0.6077 to 0.6024. Log loss accounts for how confident a prediction was. A wrong prediction at 95% costs more than a wrong one at 51%.',
    result:'These are rolling tests on 2019–2026 development data, reused across experiments. I recorded the next evaluation plan in advance so future matches can test whether the improvement holds.',
    links:[['Findings','https://mlbb-mpl-predictor.vercel.app/'],['Source code',forecast],['Scoreboard',forecast+'/blob/main/v2/notes/SCOREBOARD.md']]
  },
  piloters:{
    name:'PILOTERS',label:'03 / Product development',
    intro:'In a coaching session, a player and a coach need to agree on what they’ll work on and when. I designed a booking flow that keeps those decisions together. The player always plays on their own account.',
    prompt:'Explore a sample session',
    examples:[
      ['01 · Find','Compare coaching profiles','Players can start from a lane, a hero or a skill they want to improve.'],
      ['02 · Book','Agree on a session','The client picks a service and proposes a time. The coach can review the request and discuss changes.'],
      ['03 · Track','Keep the conversation with the booking','Both sides can see the session status and messages without exchanging game credentials.']
    ],
    heading:'Keeping the demo separate',
    text:'The public demo uses sample profiles and a temporary booking history. You can explore the interface without arranging a real session or sending money.',
    result:'For the separate development version, I’ve been working on authentication, availability and permissions in Supabase so each participant sees the bookings they belong to.',
    links:[['Explore the demo','https://piloters.vercel.app/']]
  },
  tinig:{
    name:'Tinig Studio',label:'04 / Audio engineering',
    intro:'A phone can record audio in a format the speech model can’t read. I built a browser workflow to check and prepare the recording before sending it for narration in English or Tagalog.',
    prompt:'Follow a recording through the app',
    examples:[
      ['Record','3–30 seconds','Record or upload a sample you have permission to use. The browser checks duration and rejects silence.'],
      ['Convert','16 kHz · mono · 16-bit PCM','The Web Audio API decodes and resamples the reference. A WAV encoder prepares it for the model.'],
      ['Export','One continuous WAV file','Long scripts are split into parts. The app joins the decoded samples with a short pause between parts.']
    ],
    heading:'Where the voice goes',
    text:'The browser handles conversion and playback. A shared external VoxCPM2 service generates speech after the speaker gives consent. Its availability and queue can affect the wait.',
    result:'I built the recording, upload and playback interface with plain JavaScript, including an option to download completed audio.',
    links:[['Try Tinig','https://tinig-studio-xi.vercel.app/'],['Source code','https://github.com/frenxpog1/tinig-studio']]
  }
};
const modal=$('dialog');
function showCase(key) {
  const p=projects[key];
  $('#detail-label').textContent=p.label;
  $('#detail-content').innerHTML='<h2 id="detail-title">'+p.name+'</h2><p>'+p.intro+'</p>'+
    '<div class="example"><strong class="tag">'+p.prompt+'</strong><div class="choices">'+
    p.examples.map(([label])=>'<button>'+label+'</button>').join('')+'</div><output></output></div>'+
    '<h3>'+p.heading+'</h3><p>'+p.text+'</p><p>'+p.result+'</p><div class="detail-links">'+
    p.links.map(([label,url])=>'<a href="'+url+'" rel="noopener" target="_blank">'+label+svg('external')+'</a>').join('')+'</div>';
  const options=document.querySelectorAll('.choices button');
  function choose(i) {
    const [,primary,note]=p.examples[i];
    options.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
    const output=$('.example output');
    const sub=document.createElement('small');
    sub.textContent=note||p.note;
    output.textContent=primary;
    output.append(sub);
  }
  options.forEach((button,i)=>button.onclick=()=>choose(i));
  choose(0);
  modal.showModal();
  modal.scrollTop=0;
}
if(typeof modal.showModal==='function'){
  document.querySelectorAll('[data-case]').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      showCase(link.dataset.case);
    });
  });
  $('#close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
}
const copy=$('#copy-email');
if(navigator.clipboard){
  copy.hidden=false;
  let timeout;
  copy.onclick=async()=>{
    clearTimeout(timeout);
    try{
      await navigator.clipboard.writeText($('.email a').textContent);
      $('#copy-message').textContent='Email copied';
    }catch{
      const range=document.createRange();
      range.selectNodeContents($('.email a'));
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      $('#copy-message').textContent='Address selected. Use Copy to save it.';
    }
    timeout=setTimeout(()=>$('#copy-message').textContent='',3200);
  };
}

// An opening study, starting at the position after 3.Bb5.
const pieces={
  p:'M8 27h16v-3l-3-2-3-7a5 5 0 1 0-4 0l-3 7-3 2zM10 22h12',
  r:'M6 27h20v-3l-3-3-1-9 3-3V4h-4v3h-3V4h-4v3h-3V4H7v5l3 3-1 9-3 3zM10 12h12M9 21h14',
  n:'M6 27h21l-2-4q0-15-12-17L9 3v6l-6 9 3 3 9-6q0 4-7 8zM8 23h17M10 12h2',
  b:'M5 27h22l-3-4-5-2c9-6 1-13-2-16a1.6 1.6 0 1 0-2 0c-3 3-11 10-2 16l-5 2zM14 9l4 6M11 21h10M8 24h16',
  q:'M7 27h18l-1-5-3-2 6-13-7 6-4-10-4 10-7-6 6 13-3 2zM10 20h12M8 23h16',
  k:'M16 2v9M12 5h8M7 27h18l-2-6c10-12 0-17-7-10-7-7-17-2-7 10zM9 21h14M8 24h16M16 11v9'
};
const moves=[['e2','e4','1. e4'],['e7','e5','1… e5'],['g1','f3','2. Nf3'],['b8','c6','2… Nc6'],['f1','b5','3. Bb5'],['a7','a6','3… a6'],['b5','a4','4. Ba4'],['g8','f6','4… Nf6']];
let half=5;
function renderBoard(){
  const board=$('#board'),position=Array.from('rnbqkbnrpppppppp'+' '.repeat(32)+'PPPPPPPPRNBQKBNR');
  const square=s=>(8-Number(s[1]))*8+s.charCodeAt(0)-97;
  let from,to;
  for(const move of moves.slice(0,half)){
    from=square(move[0]);to=square(move[1]);
    position[to]=position[from];position[from]=' ';
  }
  board.innerHTML=position.map((piece,i)=>{
    const path=pieces[piece.toLowerCase()];
    const bg=(i+Math.floor(i/8))%2?'dark':'';
    const color=piece===piece.toUpperCase()?'white':'black';
    return '<div class="'+(i===to||i===from?'moved':bg)+'">'+(path?'<svg viewBox="0 0 32 32" aria-hidden="true" class="'+color+'"><path d="'+path+'"/></svg>':'')+'</div>';
  }).join('');
  $('#move').textContent=half?moves[half-1][2]:'Start';
  board.setAttribute('aria-label','Ruy Lopez. '+(half?'Moves so far: '+moves.slice(0,half).map(m=>m[2]).join(', '):'Starting position'));
  $('#move-back').disabled=half===0;
  $('#move-next').disabled=half===moves.length;
}
$('#move-back').onclick=()=>{half--; renderBoard()};
$('#move-next').onclick=()=>{half++; renderBoard()};
renderBoard();
$('.chess-study').hidden=false;
