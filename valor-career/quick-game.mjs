import {fresh,restore,opponent,rivals,gear,upgrade,playPasses,gradeStrike} from './quick-engine.mjs?timing=1';
import {motionCinema} from './motion-cinema.mjs';
const $=id=>document.getElementById(id),key='valor-quick-v1';
let s;try{s=restore(JSON.parse(localStorage.getItem(key)))}catch{s=fresh()}
const view=motionCinema(document.querySelector('canvas'),$('shot'));let busy=true,skip=false,saveOK=true,audio=null;
function save(){try{localStorage.setItem(key,JSON.stringify(s));saveOK=true}catch{saveOK=false}$('saveWarning').textContent=saveOK?'':'· Saving unavailable'}
function report(title,detail,type=''){$('resultTitle').textContent=title;$('resultDetail').textContent=detail;$('result').dataset.result=type}
function render(){
 const o=opponent(s);$('gold').textContent=s.gold;$('record').textContent=s.wins+'–'+s.losses;$('crowns').textContent=s.crowns;$('streak').textContent='Streak '+s.streak+' · Best '+s.best;$('rival').textContent=o.name;$('rivalTitle').textContent=o.title;$('rank').textContent='Challenger '+(s.rank+1)+' of '+rivals.length;
 $('ladder').replaceChildren(...rivals.map((r,i)=>{const el=document.createElement('span');el.className=i<s.rank?'done':i===s.rank?'current':'';el.title=r[0];return el}));
 $('gear').replaceChildren(...Object.entries(gear).map(([k,g])=>{const a=document.createElement('article'),b=document.createElement('b'),n=document.createElement('small'),btn=document.createElement('button'),level=s.gear[k];b.textContent=g.name;n.textContent=g.names[level];btn.textContent=level===3?'Max level':'Upgrade · '+g.prices[level];btn.disabled=busy||level===3||s.gold<g.prices[level];btn.onclick=()=>{if(!busy&&upgrade(s,k)){save();render();report(g.name+' upgraded!',g.names[s.gear[k]]+' equipped. Ready to joust.')}};a.append(b,n,btn);return a}));
 $('history').replaceChildren(...[...s.recent.map(x=>(x.result==='win'?'Victory':'Defeat')+' vs '+x.name+' · +'+x.reward+' gold'+(x.crown?' · Crown won':'')),...(s.recent.length?[]:['No matches yet.'])].map(t=>{const p=document.createElement('div');p.textContent=t;return p}));
 $('joust').disabled=busy;$('joust').textContent=busy?'JOUSTING…':'JOUST';$('skip').hidden=!busy;
}
// Original synthesized sound effects: hoof thuds, wood crack, metal ring and crowd wash.
let noiseBuffer=null;
function noise(dur,volume=.045,type='lowpass',frequency=200){
 try{if(!audio||audio.state!=='running')return;if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),t=audio.currentTime;src.buffer=noiseBuffer;f.type=type;f.frequency.value=frequency;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(f);f.connect(g);g.connect(audio.destination);src.start(t,Math.random()*.1);src.stop(t+dur)}catch{}
}
function tone(f,d,v=.04,type='triangle'){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*.55),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(t+d)}catch{}}
function sceneTime(ms){return ms<1250?2.15*ms/1250:ms<2400?2.15+1.5*(ms-1250)/1150:ms<3450?3.65+.8*(ms-2400)/1050:Math.min(5.2,4.45+.75*(ms-3450)/750)}
function scene(r,color){return new Promise((resolve,reject)=>{let start=performance.now(),last=-1,hit=false,cheer=false;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function frame(now){try{
 const t=skip||reduce?5.2:sceneTime(now-start),beat=Math.floor(t*8);
 if(t<3.65&&beat>last){last=beat;noise(.095,.055,'lowpass',360);tone(68+(beat%3)*12,.095,.027,'sine')}
 if(t>=3.65&&!hit){hit=true;if(!skip&&(r.player.points||r.enemy.points)){noise(.19,.16,'bandpass',1600);tone(430,.28,.06);tone(740,.22,.035);if(r.player.broken||r.enemy.broken)noise(.26,.12,'highpass',900)}}
 if(t>=4.45&&!cheer){cheer=true;if(!skip)noise(.7,.035,'bandpass',850)}
 view.draw(t,r,'#8f2b32',color);if(t>=5.2)resolve();else requestAnimationFrame(frame)
 }catch(e){reject(e)}}requestAnimationFrame(frame)})}
$('skip').onclick=()=>{skip=true};
let stopStrike=null;
function aim(number){
 return new Promise(resolve=>{
  const button=$('joust'),marker=$('marker'),start=performance.now();
  let frameId,x=0;
  $('timing').hidden=false;
  $('cue').textContent='Pass '+number+' · Stop in the green ◆';
  button.disabled=false;button.textContent='STRIKE';
  report('Time your strike','Tap Strike or press Space. Take as many sweeps as you need.');
  button.scrollIntoView({block:'nearest'});
  function tick(now){
   const t=Math.max(0,now-start)/(1200-55*s.rank);
   x=100*(1-Math.abs(t%2-1));
   marker.style.left=x+'%';
   frameId=requestAnimationFrame(tick);
  }
  tick(start);
  stopStrike=()=>{
   stopStrike=null;cancelAnimationFrame(frameId);
   const grade=gradeStrike(x);
   button.disabled=true;button.textContent='JOUSTING…';
   $('cue').textContent=grade.label+' · '+grade.points+' pt';
   tone([145,380,660][grade.points],.18);
   resolve(grade);
  };
 });
}
for(const el of [$('track'),$('joust')]){
 el.addEventListener('pointerdown',e=>{
  if(stopStrike&&e.isPrimary&&e.button===0){e.preventDefault();stopStrike()}
 });
}
window.addEventListener('keydown',e=>{
 if(busy&&e.code==='Space'){e.preventDefault();if(!e.repeat)stopStrike?.()}
});
$('auto').onchange=()=>report('Ready to ride?',$('auto').checked?'Your knight will time each strike.':'Stop the marker in the green diamond zone.');
$('joust').onclick=async()=>{
 if(busy){stopStrike?.();return}
 busy=true;skip=false;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}
 const auto=$('auto').checked,match=playPasses(s),color=opponent(s).color;
 $('auto').disabled=true;render();
 let failed=false,step=match.next(),r;
 while(!step.done){
  const n=step.value.number;
  skip=false;$('skip').hidden=true;
  const grade=auto?undefined:await aim(n);
  step=match.next(grade);
  if(step.done){r=step.value;save()}
  const pass=step.done?r.passes.at(-1):step.value.previous;
  $('skip').hidden=false;
  report('Pass '+n+(grade?' · '+grade.label:''),'You '+pass.player.points+' – '+pass.enemy.points+' '+pass.opponent);
  try{await scene(pass,color)}catch{failed=true}
  if(grade)await new Promise(resolve=>setTimeout(resolve,350));
 }
 $('timing').hidden=true;$('auto').disabled=false;
 {busy=false;render();const last=r.passes.at(-1),why=last?.opponentFallen&&!last?.fallen?'Opponent unhorsed. ':last?.fallen&&!last?.opponentFallen?'You were unhorsed. ':r.scores[0]===r.scores[1]?'Tiebreak decision. ':'';report(r.crown?'GRAND CHAMPION!':r.result==='win'?'VICTORY!':'DEFEAT',why+r.scores.join('–')+' points · +'+r.reward+' gold'+(r.crown?' · New championship unlocked.':r.result==='win'?' · Next challenger ready.':' · Rematch anytime.')+(failed?' · Scene unavailable.':''),r.result);$('shot').textContent=r.crown?'CROWN WON':r.result==='win'?'VICTORY':'DEFEAT'}
};
await view.ready;view.draw(0,null,'#8f2b32',opponent(s).color);busy=false;render();if(s.recent.length){const r=s.recent[0];report(r.crown?'Last match: Grand champion':r.result==='win'?'Last match: Victory':'Last match: Defeat','Against '+r.name+' · +'+r.reward+' gold',r.result)}save();
