import {destinations,resolveCommand,safeDestination} from './jarvis-command.mjs';
const ROOT=new URL('./',import.meta.url),KEY='knight-jarvis-last-station-v1';
if(!document.querySelector('knight-jarvis')){
 const host=document.createElement('knight-jarvis');
 const lake=location.pathname.endsWith('/bass-lake/')||location.pathname.endsWith('/bass-lake/index.html');
 if(lake)host.setAttribute('lake','');
 const shadow=host.attachShadow({mode:'open'});
 shadow.innerHTML=`
 <style>
 :host{position:fixed;z-index:10000;right:calc(12px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));font:14px system-ui,sans-serif;color:#e3f3f3}
 :host([lake]){top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));bottom:auto}:host([lake]) #open{width:44px;height:44px;min-height:44px;padding:0;justify-content:center;gap:0;font-size:0;opacity:.78;box-shadow:none}:host([lake]) #open svg{width:18px;height:18px}:host([lake]) #open:hover,:host([lake]) #open:focus-visible{opacity:1}
 *{box-sizing:border-box}button,input,a{font:inherit}button{min-height:44px;cursor:pointer;color:#e3f3f3;border:1px solid #6b969d;border-radius:8px;padding:8px 12px;background:#193640}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #b5f6e6;outline-offset:2px}button:disabled{opacity:.55;cursor:default}
 #open{border-radius:30px;background:#133642f5;box-shadow:0 4px 22px #0006;font-weight:700;letter-spacing:.08em;display:flex;align-items:center;gap:8px}#open svg{width:21px;height:21px;flex-shrink:0}
 dialog{color:#e3f3f3;background:#102730;border:1px solid #65888c;border-radius:15px;width:min(480px,calc(100vw - 28px));max-height:min(90dvh,640px);overflow:auto;margin:auto;padding:18px;box-shadow:0 16px 80px #0009;overscroll-behavior:contain}dialog::backdrop{background:#030c13b8}
 header{display:flex;justify-content:space-between;align-items:center;gap:10px}h2{font-size:21px;margin:0}p{line-height:1.5;color:#bdd3d6;margin:10px 0}small{display:block;color:#a5c0c5;line-height:1.5}#reply{min-height:52px;padding:12px;background:#091c24;border:1px solid #3b5961;border-radius:8px;overflow-wrap:anywhere}form{display:flex;gap:8px;margin:12px 0}input{min-width:0;flex:1;color:#e3f3f3;background:#0a1c25;border:1px solid #6b969d;border-radius:8px;padding:11px;font-size:16px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.grid button{text-align:left;font-size:13px}.row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}a{color:#b1eadd;display:inline-block;padding:10px 0}#micState{font-size:12px;color:#e3c48d;min-height:16px}.sep{border-top:1px solid #3b5961;padding-top:12px;margin-top:14px}
 @media(max-width:340px){form{flex-wrap:wrap}form button{width:100%}.grid{grid-template-columns:1fr}}
 :host(:not([lake])){color:#f1dfbf}:host(:not([lake])) button{color:#f0dfc0;border-color:#9b7a4e;background:#35291e}:host(:not([lake])) #open{background:#292117f5;border-radius:6px}:host(:not([lake])) dialog{background:#201b16;color:#f1dfbf;border-color:#a98a59;border-radius:8px}:host(:not([lake])) h2{font-family:Georgia,serif}:host(:not([lake])) p,:host(:not([lake])) small{color:#cbbba1}:host(:not([lake])) #reply,:host(:not([lake])) input{background:#161411;border-color:#826744;color:#f0e1c6}:host(:not([lake])) a{color:#addde0}</style>
 <button id="open" type="button" aria-label="Open JARVIS command panel" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>JARVIS</button>
 <dialog aria-labelledby="heading"><header><div><small>KNIGHT / LOCAL ASSISTANT</small><h2 id="heading">JARVIS</h2></div><button id="close" type="button" aria-label="Close JARVIS">Close</button></header>
 <p>Ready for your next command, sir.</p><small>Local navigation and saved status, not a connected AI chat.</small>
 <p id="reply" role="status" aria-live="polite"></p>
 <form><input id="command" aria-label="JARVIS command" placeholder="Open The Iron Forge…" maxlength="240" autocomplete="off" enterkeyhint="go"><button type="submit">Run</button></form>
 <div class="grid" id="stations"></div><div class="row"><button id="help">Help</button><button id="status">System status</button><button id="privacy">Privacy</button></div>
 <div class="sep"><small>Optional voice input: browser speech recognition may send audio to its provider. The microphone starts only when you tap the button. Review the transcript before running it.</small><div class="row"><button id="mic" type="button">Start microphone</button><button id="read" type="button">Read reply aloud</button></div><p id="micState" role="status"></p></div>
 <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT for an AI conversation ↗</a><small>No notes, workouts, transcripts or audio are sent by this panel to ChatGPT.</small></dialog>`;
 document.body.append(host);
 const by=id=>shadow.getElementById(id),dialog=shadow.querySelector('dialog'),input=by('command'),reply=by('reply');
 let recognition=null,speaking=null,greetingTimer=0;const greeting='How may I assist you today, sir?';
 function last(){try{const k=sessionStorage.getItem(KEY);return Object.hasOwn(destinations,k)?k:null;}catch{return null;}}
 function remember(k){try{sessionStorage.setItem(KEY,k);}catch{}}
 function display(s){reply.textContent=s;}
 const prior=last();display(prior?'Last station: '+destinations[prior].label+'. Ready for your next command.':'Choose a station or enter a local command.');
 function navigate(key){const url=safeDestination(key,ROOT);if(!url)return;remember(key);display('Opening '+destinations[key].label+'.');location.assign(url);}
 function run(s){if(lake&&typeof window.getLakeLegends==='function'){const q=String(s).toLowerCase().trim().replace(/^(?:hey\s+)?jarvis[,:!]?\s+/,'').replace(/[.?!]+$/,'').replace(/^(?:find|track|show|go to|take me to)\s+(?:the\s+)?/,'');const legends=window.getLakeLegends();if(q==='legends'||q==='lake legends'){display(legends.filter(l=>l.available).map(l=>l.name+' — '+l.inches+' in').join(' · '));return;}const target=legends.find(l=>l.name.toLowerCase()===q||l.name.toLowerCase().replace(/^the /,'')===q);if(target){if(!target.available){display(target.name+' is unavailable in this view.');return;}dialog.close();if(!window.trackLakeLegend?.(target.key)){display('No safe angle for '+target.name+'. Try again.');dialog.showModal();}return;}if(q==='help'){display('Try “track Big Bertha”, “find Bluezilla”, “lake legends”, or choose a station below. Local commands only.');return;}}const result=resolveCommand(s);display(result.message);if(result.kind==='navigate')navigate(result.key);}
 for(const [key,r] of Object.entries(destinations)){const b=document.createElement('button');b.type='button';b.textContent=r.label;b.addEventListener('click',()=>navigate(key));by('stations').append(b);}
 by('open').onclick=()=>{if(dialog.open)return;if(typeof dialog.showModal!=='function'){display('This browser does not support the command dialog.');return;}document.dispatchEvent(new CustomEvent('knight-jarvis-open'));dialog.showModal();by('open').setAttribute('aria-expanded','true');};
 by('close').onclick=()=>dialog.close();
 function stopVoice(){clearTimeout(greetingTimer);greetingTimer=0;const r=recognition;recognition=null;if(r){try{r.abort();}catch{}}const u=speaking;speaking=null;if(u){try{window.speechSynthesis.cancel();}catch{}}by('mic').textContent='Start microphone';by('mic').disabled=!Rec;}
 dialog.addEventListener('close',()=>{stopVoice();by('open').setAttribute('aria-expanded','false');document.dispatchEvent(new CustomEvent('knight-jarvis-close'));by('open').focus();});
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 dialog.addEventListener('pointerdown',e=>e.stopPropagation());
 shadow.querySelector('form').onsubmit=e=>{e.preventDefault();run(input.value);};
 for(const k of ['help','status','privacy'])by(k).onclick=()=>run(k==='status'?'system status':k);
 const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Rec){by('mic').disabled=true;by('micState').textContent='Voice input is not available in this browser. Typed commands work.';}
 else by('mic').onclick=startMic;
 function startMic(){
   if(!Rec||!dialog.open)return;
   if(speaking){stopVoice();by('micState').textContent='Speech stopped. Tap Start microphone to speak.';return;}
   if(recognition){stopVoice();by('micState').textContent='Microphone stopped.';return;}
   const r=new Rec();recognition=r;r.lang='en-US';r.continuous=false;r.interimResults=false;
   r.onstart=()=>{if(recognition===r){by('mic').textContent='Stop microphone';by('micState').textContent='Listening…';}};
   r.onresult=e=>{if(recognition!==r||!dialog.open)return;input.value=String(e.results[0][0].transcript).slice(0,240);by('micState').textContent='Review the transcript, then tap Run. No command has run yet.';};
   r.onerror=()=>{if(recognition===r)by('micState').textContent='Speech recognition unavailable or permission denied. Type the command instead.';};
   r.onend=()=>{if(recognition===r){recognition=null;by('mic').textContent='Start microphone';}};
   try{r.start();by('micState').textContent='Requesting microphone permission…';}catch{recognition=null;by('micState').textContent='Unable to start microphone. Type the command instead.';}
 }
 const speechAvailable=()=>Boolean(window.speechSynthesis&&window.SpeechSynthesisUtterance);
 function say(text,done,failed){
   if(!speechAvailable()){failed?.();return;}
   try{
     const u=new SpeechSynthesisUtterance(text);
     u.lang='en-GB';u.rate=.9;u.pitch=.91;
     const voices=window.speechSynthesis.getVoices?.()||[];
     const voice=voices.find(v=>/^en-GB/i.test(v.lang)&&/Daniel|Arthur|Oliver|Ryan|George/i.test(v.name))||voices.find(v=>/^en-GB/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang)&&v.localService);
     if(voice){u.voice=voice;u.lang=voice.lang;}
     speaking=u;
     const finish=ok=>{if(speaking!==u)return;clearTimeout(greetingTimer);greetingTimer=0;speaking=null;by('mic').disabled=!Rec;if(!dialog.open||document.hidden)return;(ok?done:failed)?.();};
     u.onend=()=>finish(true);u.onerror=()=>finish(false);
     greetingTimer=setTimeout(()=>{if(speaking!==u)return;stopVoice();if(dialog.open&&!document.hidden)failed?.();},12000);
     window.speechSynthesis.speak(u);
   }catch{stopVoice();failed?.();}
 }
 function talk(){
   if(!dialog.open)by('open').click();
   if(!dialog.open)return;
   stopVoice();display(greeting);input.value='';
   by('micState').textContent='JARVIS is speaking…';
   by('mic').disabled=true;
   say(greeting,()=>{
     if(Rec){by('micState').textContent='Ready to listen…';startMic();}
     else by('micState').textContent='Voice input unavailable. Type your command below.';
   },()=>{by('mic').disabled=!Rec;by('micState').textContent=Rec?'Audio unavailable. Tap Start microphone or type your command.':'Audio unavailable. Type your command.';});
 }
 host.addEventListener('knight-talk',talk);
 if(!speechAvailable())by('read').disabled=true;
 else by('read').onclick=()=>{if(!reply.textContent)return;stopVoice();by('micState').textContent='Reading reply…';say(reply.textContent,()=>{by('micState').textContent='Ready for your next command.';},()=>{by('micState').textContent='Speech playback unavailable.';});};
 window.addEventListener('pagehide',stopVoice);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice();});
}
