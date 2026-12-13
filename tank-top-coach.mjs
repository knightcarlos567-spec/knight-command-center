import {trainingBrief} from './tank-top-coach-core.mjs';
const by=id=>document.getElementById(id),dialog=by('coachDialog'),target=by('coachTarget');
try{const t=localStorage.getItem('ott-coach-target-v1');if(['1','2','3','4','5'].includes(t))target.value=t}catch{}
let brief;
const unit=()=>isWalking()?'laps':isTimed()?'seconds':'reps';
function refresh(){
 brief=trainingBrief({sets:D.sets,session:D.session,day:day(),exercise:current()[0],side:by('side').value,unit:unit(),routine:D.activeRoutine?.exercises||[],target:Number(target.value),finished:D.finished&&D.sessionDay===day()});
 by('coachExercise').textContent=current()[0]+' · '+by('side').selectedOptions[0].textContent;
 by('coachToday').textContent=brief.todayCount;by('coachSets').textContent=brief.exerciseCount+' / '+target.value;
 by('coachRoutine').textContent=brief.total?brief.completed+' / '+brief.total:'Not loaded';
 by('coachRest').textContent=by('timerDisplay').textContent;
 const p=brief.previous;by('coachPrevious').textContent=p?p.reps+' '+unit()+(unit()==='reps'?' · '+p.weight+' lb':'')+' · '+new Date(p.time).toLocaleDateString():'No matching set recorded';
 by('coachAdvice').textContent=brief.advice;
 by('coachRepeat').disabled=!p;by('coachNext').disabled=!brief.next;
 by('coachNext').textContent=brief.next?'Select '+brief.next:'No other unfinished exercise';
}
by('coachOpen').onclick=()=>{refresh();dialog.showModal()};
by('coachClose').onclick=()=>dialog.close();
target.onchange=()=>{try{localStorage.setItem('ott-coach-target-v1',target.value)}catch{}refresh()};
by('coachRepeat').onclick=()=>{refresh();const p=brief.previous;if(!p)return;by('reps').value=p.reps;by('weight').value=p.weight;by('logFeedback').textContent='Previous matching set copied — review and log when ready';dialog.close()};
by('coachNext').onclick=()=>{refresh();const key=Object.keys(C).find(k=>C[k][0]===brief.next);if(key){pickExercise(key);dialog.close()}};
by('coachSpeak').onclick=()=>{refresh();if(!speakWorkout('Sir. '+by('coachExercise').textContent+'. '+brief.exerciseCount+' sets logged for this side. '+brief.advice))by('coachAudio').textContent='Speech playback is unavailable in this browser.'};
by('coachVoice').onclick=()=>{dialog.close();by('voiceWorkout').click()};
by('coachPlan').onclick=()=>{dialog.close();showTools(true);by('routine').closest('details').open=true;by('routine').scrollIntoView({block:'nearest'})};
const observer=new MutationObserver(()=>{if(dialog.open)by('coachRest').textContent=by('timerDisplay').textContent});observer.observe(by('timerDisplay'),{childList:true,characterData:true,subtree:true});
