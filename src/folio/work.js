import {SELECTED_WORK,MORE_PROJECTS,STACK} from '../shared/portfolioData.js';
import {audioEngine as sound} from '../shared/audioEngine.js';
import {draw} from './gallery.js';

const $=s=>document.querySelector(s);
const externalArrow='<svg class="arrow" aria-hidden="true" focusable="false"><use href="#arrow-out"/></svg>';
const nextArrow='<svg class="arrow" aria-hidden="true" focusable="false"><use href="#arrow-right"/></svg>';
const titles=['<em>Likoliko</em>','MPL <em>Predictor</em>','PILOTERS','Tinig <em>Studio</em>'];
const summaries={
  piloters:'Players can find a coach and book a session without sharing their game login. I designed the scheduling and messaging flow for this demo.',
  tinig:'Record a voice sample on your phone and add a script. Tinig prepares the audio for a speech model and returns the English or Tagalog narration in one file.'
};

function detail({key,metric}){
  if(key==='likoliko')return `<div class="word"><b>Tape</b>${nextArrow}<span>teyp · tep · tip</span></div>`;
  if(key==='mpl')return `<div class="score"><strong>${metric}</strong><span>Model accuracy<br>2,289 of 3,492 past series</span></div>`;
  if(key==='piloters')return '<div class="steps"><span>Find</span><i></i><span>Book</span><i></i><span>Track</span></div>';
  const bars='<i></i>'.repeat(51);
  return '<div class="audio-detail"><span aria-hidden="true">'+bars+'</span>16 kHz · mono WAV</div>';
}

export function buildWork(){
  $('.quick').innerHTML=SELECTED_WORK.map(p=>`<a href="#${p.key}">${p.name}</a>`).join('');
  $('#projects').innerHTML=SELECTED_WORK.map((p,i)=>`
    <article class="scene ${i%2?'reverse':''}" id="${p.key}" aria-labelledby="title-${p.key}">
      <div class="dock" aria-hidden="true"></div>
      <div class="copy">
        <div class="overline micro"><span>${p.index}</span>${p.tag}</div>
        <h3 id="title-${p.key}">${titles[i]}</h3>
        <p>${summaries[p.key]??p.summary}</p>
        ${detail(p)}
        <div class="actions">
          <button class="study-link" data-case="${p.key}" aria-haspopup="dialog">${p.primaryAction.label} <span>+</span></button>
          <a class="out" href="${p.secondaryAction.url}">${p.secondaryAction.label} ${externalArrow}</a>
          ${p.reviewAction?`<a class="out" href="${p.reviewAction.url}">${p.reviewAction.label} ${externalArrow}</a>`:''}
        </div>
      </div>
    </article>`).join('');
  $('#more').innerHTML=MORE_PROJECTS.map(p=>`<a href="${p.url}"><b>${p.name}</b><span>${p.desc}</span>${externalArrow}</a>`).join('');
  $('#skills').innerHTML=STACK.map(p=>`<div><div class="micro">${p.group}</div><p>${p.items}</p></div>`).join('');
  document.querySelectorAll('.audio-detail i').forEach((bar,i)=>{
    const amp=Math.abs(Math.cos(i*.46)*Math.sin(i*.115));
    bar.style.height=Math.round(15+85*amp)+'%';
    bar.style.animationDelay='-'+(i*.083).toFixed(3)+'s';
  });
  const word=$('.word');
  let elapsed=0,index=0;
  return dt=>{
    elapsed+=dt;
    if(elapsed<3.5)return;
    elapsed=0;
    const examples=SELECTED_WORK[0].examples;
    index=(index+1)%examples.length;
    const [source,output]=examples[index];
    word.innerHTML=`<b>${source}</b>${nextArrow}<span>${output}</span>`;
  };
}

export function caseStudies(invalidate){
  const dialog=$('dialog'),wing=new Image();
  let live=null;
  function illustrate(){
    if(!live)return;
    const canvas=$('#study canvas');
    draw(canvas.getContext('2d'),live.key,1.7,0,0,wing);
  }
  wing.onload=illustrate;
  wing.src='/assets/pilot.svg';
  dialog.addEventListener('close',()=>{live=null;invalidate()});
  $('#close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  for(const button of document.querySelectorAll('[data-case]')){
    button.onclick=()=>{
      const p=live=SELECTED_WORK.find(x=>x.key===button.dataset.case);
      $('#study').innerHTML=`<canvas width="990" height="639" aria-hidden="true"></canvas>
        <div class="study-body">
          <div class="micro">${p.tag}</div><h2 id="project-name">${p.name}</h2>
          ${p.story?`<h3>Why I built it</h3><p>${p.story}</p><h3>How I tested it</h3>`:''}
          <p>${p.intro}</p>
          ${p.posters?`<h3>Research in progress</h3><p>${p.posters}</p>`:''}
          <section class="sample">
            <strong>${p.prompt}</strong>
            <div>${p.examples.map(([name])=>`<button>${name}</button>`).join('')}</div>
            <div class="result" aria-live="polite"></div>
            ${p.note?`<aside>${p.note}</aside>`:''}
          </section><h3>${p.heading}</h3><p>${p.text}</p><p>${p.result}</p>
          ${p.links.map(([name,url])=>`<a href="${url}">${name} ${externalArrow}</a>`).join('')}
        </div>`;
      illustrate();
      const choices=dialog.querySelectorAll('.sample button');
      choices.forEach((el,i)=>{
        el.onclick=()=>{
          choices.forEach(item=>item.setAttribute('aria-pressed',String(item===el)));
          const [,value,note]=p.examples[i];
          $('.result').innerHTML=`<b>${value}</b>${note?`<aside>${note}</aside>`:''}`;
        };
      });
      choices[0].click();
      sound.chime(440);
      dialog.showModal();
      dialog.scrollTop=0;
    };
  }
}
