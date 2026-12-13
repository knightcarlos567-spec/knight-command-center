// Local workout assistant. Reads only the existing device log; never invents a set or changes load automatically.
export function trainingBrief({sets=[],session,day,exercise,side,unit,routine=[],target=3,finished=false}){
 const today=sets.filter(s=>s.day===day),active=finished?[]:today.filter(s=>s.session===session);
 const matching=active.filter(s=>s.exercise===exercise&&(s.side||'both')===side);
 const comparable=sets.filter(s=>s.exercise===exercise&&(s.side||'both')===side&&(s.unit||'reps')===unit&&Number.isFinite(s.weight)&&Number.isInteger(s.reps)&&s.reps>0);
 const previous=comparable.at(-1)||null;
 const priorDay=comparable.filter(s=>s.day!==day).at(-1)?.day;
 const earlier=priorDay?comparable.filter(s=>s.day===priorDay):[];
 const priorWorkout=earlier.length?{day:priorDay,entries:earlier.length,bestReps:Math.max(...earlier.map(s=>s.reps)),bestWeight:Math.max(...earlier.map(s=>s.weight))}:null;
 const count=name=>active.filter(s=>s.exercise===name).length;
 const i=routine.indexOf(exercise); const ordered=i<0?routine:[...routine.slice(i+1),...routine.slice(0,i)];
 const next=ordered.find(name=>count(name)<target)||null;
 const completed=routine.filter(name=>count(name)>=target).length;
 const advice=finished?'Workout finished. Review your logged results or start a new session.':matching.length>=target?'Your selected set target is reached for this exercise and side. Review the routine or finish when ready.':previous?'Your last matching set is available to review. Repeat only if comfortable; adjust before logging.':'No matching set in your history. Choose your own comfortable starting load and repetitions.';
 return {todayCount:today.length,exerciseCount:matching.length,exerciseEntries:count(exercise),previous,priorWorkout,next,completed,total:routine.length,advice};
}
