// Phone-first input and rendering policies. No device sniffing, WebXR or network services.
export const mobileQuality=Object.freeze({
 balanced:Object.freeze({initial:1,min:.65,max:1.15,pixels:650000}),
 detail:Object.freeze({initial:1.2,min:.7,max:1.4,pixels:900000}),
 battery:Object.freeze({initial:.8,min:.5,max:.9,pixels:380000})
});
export function phoneScale(quality,width,height,dpr,requested){
 const q=mobileQuality[quality];
 if(!q||![width,height,dpr,requested].every(Number.isFinite)||width<=0||height<=0||dpr<=0||requested<=0)throw RangeError('Invalid phone render policy');
 return Math.min(dpr,q.max,Math.sqrt(q.pixels/(width*height)),Math.max(q.min,requested));
}
export function nextPhoneScale({quality,width,height,dpr,current,fps,slow,fast}){
 if(!Number.isFinite(fps)||fps<0)throw RangeError('Invalid frame rate');
 const q=mobileQuality[quality];
 if(!q)throw RangeError('Invalid quality');
 const desired=fps<18?current*.80:slow>=2?current-.10:fast>=5?current+.05:current;
 return phoneScale(quality,width,height,dpr,Math.max(q.min,desired));
}
export function lookDelta(dx,dy,sensitivity=1){
 if(![dx,dy,sensitivity].every(Number.isFinite))throw RangeError('Invalid look input');
 const s=Math.max(.5,Math.min(1.5,sensitivity))*.004;
 return {yaw:-dx*s,pitch:-dy*s};
}
export function installMobileExplorer({status,hint,canvas,pad,depth,reset,clearInput,onPause,onQuality,onLook,onStep,metrics,initialQuality='balanced'}){
 document.body.classList.add('mobile-explorer');
 const make=(tag,text,attrs={})=>{const el=document.createElement(tag);if(text)el.textContent=text;for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
 const bar=make('header',null,{id:'phoneBar'});
 const title=make('strong','DEEPWATER');
 const pause=make('button','Pause',{type:'button','aria-pressed':'false'});
 const settings=make('button','Explore options',{type:'button','aria-expanded':'false','aria-controls':'phoneOptions'});
 bar.append(title,pause,settings);
 const panel=make('section',null,{id:'phoneOptions','aria-label':'Exploration options',hidden:''});
 const instructions=make('p','Drag the water to look. Hold the left pad to swim; use Rise and Dive to change depth. The scene works in portrait or landscape.');
 const quality=make('select',null,{'aria-label':'Graphics quality'});
 for(const [value,label] of [['balanced','Balanced'],['detail','Detail'],['battery','Battery saver']])quality.append(make('option',label,{value}));
 quality.value=initialQuality;
 const qLabel=make('label','Graphics quality ');qLabel.append(quality);
 const steps=make('div',null,{class:'phoneSteps','aria-label':'Alternative exploration controls'});
 for(const [label,action] of [['Forward','forward'],['Back','back'],['Left','left'],['Right','right'],['Rise','rise'],['Dive','dive'],['Look left','look-left'],['Look right','look-right'],['Look up','look-up'],['Look down','look-down']]){
  const b=make('button',label,{type:'button'});b.onclick=()=>action.startsWith('look-')?onLook(action):onStep(action);steps.append(b);
 }
 const credits=make('details',null,{id:'phoneCredits'});credits.append(make('summary','Sources & simulation details'));
 const details=make('div',null,{id:'phoneDetails'});credits.append(details);
 const help=make('p','Research preview: generic demonstration wildlife; not a surveyed lakebed. No fishing gameplay. Use Safari’s Share menu → Add to Home Screen for a shortcut if available on your device.');
 panel.append(instructions,qLabel,steps,credits,help);
 document.body.append(bar,panel);
 hint.textContent='Drag to look · hold to swim';
 pad.setAttribute('aria-label','Swimming joystick; alternative directional buttons in Explore options');
 reset.textContent='R';reset.setAttribute('aria-label','Reset view');reset.title='Reset view';
 let paused=false;
 function setPaused(value){paused=value;pause.textContent=paused?'Resume':'Pause';pause.setAttribute('aria-pressed',String(paused));clearInput();onPause(paused);}
 pause.onclick=()=>setPaused(!paused);
 settings.onclick=()=>{const open=panel.hidden;panel.hidden=!open;settings.setAttribute('aria-expanded',String(open));clearInput();};
 quality.onchange=()=>onQuality(quality.value);
 let pausedForVisibility=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){pausedForVisibility=!paused;if(pausedForVisibility)setPaused(true)}else if(pausedForVisibility){pausedForVisibility=false;setPaused(false)}});
 window.addEventListener('pagehide',()=>setPaused(true));
 return {details,paused:()=>paused,setPaused,metrics:()=>({...metrics(),paused,optionsOpen:!panel.hidden,quality:quality.value})};
}
