// Compact HUD; preserves original controls and their listeners. No simulation or save changes.
export function installCleanView({clearInput,mobileMode}){
 const doc=document,body=doc.body,by=id=>doc.getElementById(id),make=(tag,id,text)=>{const e=doc.createElement(tag);if(id)e.id=id;if(text)e.textContent=text;if(tag==='button')e.type='button';return e};
 const style=make('style','cleanViewStyles');style.textContent=`
 body.clean-view [hidden]{display:none!important}
 body.clean-view #cleanDock{position:absolute;z-index:12;right:calc(env(safe-area-inset-right) + 57px);top:calc(env(safe-area-inset-top) + 8px);display:flex;gap:5px;align-items:flex-start;color:#f0ead8;font:13px system-ui}
 body.clean-view #cleanDock button,body.clean-view #cleanMenu button{position:static;min-height:44px;padding:7px 10px;border-radius:7px;background:#17352ded;color:#f4ebd7;border:1px solid #8ca48b;touch-action:manipulation}
 body.clean-view #cleanMenu{position:absolute;z-index:13;right:calc(env(safe-area-inset-right) + 8px);top:calc(env(safe-area-inset-top) + 57px);width:min(320px,calc(100vw - 20px - env(safe-area-inset-left) - env(safe-area-inset-right)));max-height:calc(100dvh - 72px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow:auto;overscroll-behavior:contain;padding:9px;box-sizing:border-box;border:1px solid #8ca48b;border-radius:10px;background:#102922f5;color:#f0ead8;font:13px system-ui}
 body.clean-view #cleanMenu>*{margin:5px 0}
 body.clean-view #cleanDock #quickView{min-width:44px;padding:6px 8px;font-size:12px}
 body.clean-view.clean-immersive #quickView{display:none!important}
 body.clean-view #cleanMenu #closeLakeControls{float:right;min-width:44px}
 body.clean-view #cleanMenu details summary{cursor:pointer;padding:9px 0}
 @media(max-width:380px){body.clean-view #cleanDock button{padding:5px 6px;font-size:12px}}
 body.clean-view #cleanMenu #phoneBar,body.clean-view #cleanMenu #phoneOptions,body.clean-view #cleanMenu #predatorControls,body.clean-view #cleanMenu #fishMenu{position:static!important;width:100%!important;max-width:100%!important;max-height:none!important;box-sizing:border-box;overflow:visible;z-index:auto!important}
 body.clean-view #cleanMenu #phoneBar{display:flex;flex-wrap:wrap}
 body.clean-view #cleanMenu #phoneBar strong{display:none}
 body.clean-view #cleanMenu #fishMenu{margin-top:5px}
 body.clean-view #cleanMenu #status,body.clean-view #cleanMenu #hint,body.clean-view #cleanMenu [data-phone-detail]{position:static!important;max-width:100%!important;display:block;transform:none!important;margin:5px 0;color:#d7e7da}
 body.clean-view #cleanMenu #reset{position:static!important}
 body.clean-view #expandedLakeMap{top:calc(env(safe-area-inset-top) + 8px)!important;bottom:auto!important;left:calc(env(safe-area-inset-left) + 10px)!important;display:flex;flex-direction:column;align-items:flex-start}
 body.clean-view #lakeMapDetails{margin-top:5px!important;margin-bottom:0;width:min(330px,calc(100vw - 32px - env(safe-area-inset-left) - env(safe-area-inset-right)))!important;overscroll-behavior:contain;touch-action:pan-y}
 body.clean-view:not(.clean-swim) #swim{display:none!important}
 body.clean-view #swim{z-index:11;left:calc(env(safe-area-inset-left) + 20px);top:auto;bottom:calc(env(safe-area-inset-bottom) + 12px);opacity:0;touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
 body.clean-view.clean-immersive #expandedLakeMap,body.clean-view.clean-immersive #swim,body.clean-view.clean-immersive #depth,body.clean-view.clean-immersive #cleanSwim,body.clean-view.clean-immersive #cleanMenu{display:none!important}
 body.clean-view #cleanMenu button:focus-visible,body.clean-view #cleanDock button:focus-visible{outline:3px solid #e0eeac;outline-offset:2px}
 @media(max-height:430px) and (orientation:landscape){body.clean-view #cleanMenu{width:min(320px,44vw)}}
 `;doc.head.append(style);
 const dock=make('div','cleanDock'),menu=make('section','cleanMenu'),toggle=make('button','cleanToggle','Controls ▾'),swim=make('button','cleanSwim','Swim'),immersive=make('button','cleanImmersive','Hide all controls'),jarvis=make('button','cleanJarvis','JARVIS'),home=make('a','cleanHome','Return to Bass Laboratory');
 home.href='./mobile.html';home.style.cssText='display:block;color:#e7ddb7;padding:8px 0;min-height:44px';
 menu.setAttribute('aria-label','Lake controls');menu.hidden=true;toggle.setAttribute('aria-controls',menu.id);toggle.setAttribute('aria-expanded','false');swim.setAttribute('aria-pressed','false');
 dock.append(toggle);menu.append(swim);body.append(dock,menu);
 const intro=make('p',null,mobileMode?'Invisible bottom-left thumb control to swim or fly · top-left map · drag water to look.':'Use WASD or arrow keys to swim · Q/E for depth · drag water to look.');const close=make('button','closeLakeControls','✕');close.setAttribute('aria-label','Close controls');close.onclick=()=>setMenu(false);menu.append(close,intro,immersive);
 for(const id of ['phoneBar','phoneOptions','predatorControls']){const e=by(id);if(e)menu.append(e)}
 const standaloneLamp=by('lakeFlashlight');if(standaloneLamp&&!menu.contains(standaloneLamp)){standaloneLamp.style.position='static';menu.append(standaloneLamp)}
 for(const e of doc.querySelectorAll('[data-phone-detail]'))if(!menu.contains(e))menu.append(e);
 const stats=make('details'),summary=make('summary',null,'Simulation details');stats.append(summary);for(const id of ['status','hint']){const e=by(id);if(e)stats.append(e)}menu.append(stats,jarvis,home);
 body.classList.add('clean-view');
 const view=by('view');if(view){view.tabIndex=0;view.addEventListener('pointerdown',()=>{if(!mobileMode)view.focus({preventScroll:true})})}
 let movement=!!mobileMode,hidden=false;
 function setMovement(v){clearInput();movement=v;body.classList.toggle('clean-swim',v);swim.setAttribute('aria-pressed',String(v));swim.textContent=v?'Hide swim':'Swim'}
 function setMenu(v){menu.hidden=!v;toggle.setAttribute('aria-expanded',String(v));toggle.textContent=hidden?'Show controls':v?'Controls ▴':'Controls ▾';if(!v){clearInput();const f=by('fishMenu'),t=by('fishToggle');if(f&&!f.hidden&&t)t.click();const options=by('phoneOptions'),o=by('phoneBar')?.querySelector('[aria-controls="phoneOptions"]');if(options&&!options.hidden&&o)o.click();if(!mobileMode&&!hidden)view?.focus({preventScroll:true})}}
 function setImmersive(v){hidden=v;clearInput();body.classList.toggle('clean-immersive',v);setMenu(false);if(v)toggle.focus({preventScroll:true})}
 setMovement(movement);toggle.onclick=()=>hidden?setImmersive(false):setMenu(menu.hidden);swim.onclick=()=>setMovement(!movement);immersive.onclick=()=>setImmersive(true);
 function tuckJarvis(){const host=doc.querySelector('knight-jarvis'),root=host?.shadowRoot;if(!root)return false;if(!root.getElementById('cleanJarvisStyle')){const s=make('style','cleanJarvisStyle');s.textContent=':host([lake]) #open{display:flex!important}';root.append(s);root.querySelector('dialog')?.addEventListener('close',()=>toggle.focus({preventScroll:true}))}return true}
 if(!tuckJarvis()){const observer=new MutationObserver(()=>{if(tuckJarvis())observer.disconnect()});observer.observe(body,{childList:true});window.addEventListener('pagehide',()=>observer.disconnect(),{once:true})}
 jarvis.onclick=async()=>{setMenu(false);if(!tuckJarvis()){try{await import('../jarvis-panel.mjs')}catch{}}tuckJarvis();doc.querySelector('knight-jarvis')?.shadowRoot?.getElementById('open')?.click()};
 doc.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!dock.contains(e.target))setMenu(false)},true);
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus({preventScroll:true})}else if(e.key==='Escape'&&hidden)setImmersive(false)});
 return {closeMenu:()=>setMenu(false),setMovement,metrics:()=>({menuOpen:!menu.hidden,immersive:hidden,movement,controls:menu.querySelectorAll('button').length})};
}
