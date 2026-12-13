// Original schematic exercise demonstrations; not motion capture or a substitute for a trainer.
const guide={
 concentration:['Sit on a stable seat. Support your upper arm against your inner thigh.','Curl without lifting your elbow; lower the weight under control.','Keep the wrist neutral and avoid rocking your torso.','seated'],
 seatedhammer:['Sit tall with the dumbbell by your side, thumb facing forward.','Bend your elbow while keeping the neutral grip; lower slowly.','Keep the upper arm still.','seated'],
 crosshammer:['Sit tall, dumbbell at your side, thumb up.','Bring the dumbbell toward the opposite shoulder; return slowly.','Do not twist or swing the torso.','cross'],
 curl:['Stand tall, elbows near the ribs, palms facing forward.','Curl the dumbbell up and lower it with control.','Avoid leaning back to move the load.','curl'],
 hammer:['Stand tall with palms facing inward.','Curl while keeping thumbs up; lower under control.','Keep elbows close to your sides.','curl'],
 wristcurl:['Support your forearm on your thigh or a bench, palm up.','Move only the wrist through a comfortable range.','Keep forearm supported; use a light load.','wrist'],
 reversewrist:['Support the forearm, palm down.','Raise the back of the hand, then lower slowly.','Keep the elbow and forearm still.','reverse'],
 wristrotate:['Support the elbow and bend it to about 90 degrees.','Rotate the forearm palm up and palm down slowly.','Do not force the end of the range.','rotate'],
 shrug:['Stand tall with weights at your sides.','Raise your shoulders straight toward your ears; lower slowly.','Avoid rolling the shoulders.','shrug'],
 halo:['Hold the kettlebell securely with both hands at chest height.','Move it slowly around your head and return to the front; alternate direction.','Use a comfortable range, keep the ribs stacked, and avoid striking the head.','halo'],
 swing:['Start with a hip hinge and a secure two-handed grip.','Drive the hips forward to let the bell swing; hinge again as it returns.','Do not lift with the arms or round the back. Learn the hinge before adding load.','swing'],
 counterpush:['Place hands on a stable, nonmoving counter and step back.','Bend the elbows to bring your chest toward the counter; press away.','Keep a straight body line; use a higher surface if needed.','counter'],
 pushup:['Place hands on the floor and establish a straight body line.','Lower the chest toward the floor; press back up.','Use a comfortable range and avoid letting the hips sag.','push'],
 walking:['Use your normal walking route and comfortable footwear.','Walk at a comfortable pace; log only completed laps.','Keep the same circuit for comparable logs.','walk'],
 squat:['Stand with feet comfortably apart.','Bend hips and knees, then stand back up.','Keep knees tracking in the direction of the toes.','squat'],
 plank:['Place forearms under shoulders.','Hold a straight line from head to heels while breathing.','End the hold before your lower back sags.','hold'],
 bench:['Lie on a stable bench with feet supported.','Lower the weights with control and press up.','Use a spotter or safety equipment when appropriate.'],
 row:['Hinge at the hips with a supported, stable position.','Pull elbows back, then return under control.','Avoid twisting or rounding the back.'],
 press:['Start with weights at shoulder height.','Press overhead through a comfortable range, then lower.','Keep ribs over hips; avoid excessive back arching.'],
 lunge:['Stand tall and step forward.','Lower through a comfortable range and return.','Keep the front knee tracking over the foot.'],
 calf:['Stand with stable support nearby.','Rise onto the balls of the feet and lower slowly.','Do not bounce at the bottom.'],
 pulldown:['Sit with thighs supported and grip the bar.','Pull toward the upper chest and return slowly.','Avoid pulling behind the neck.'],
 pullup:['Use a secure bar and an appropriate grip.','Pull upward without swinging, then lower with control.','Use assistance if needed.'],
 deadlift:['Set feet under the load and hinge with a stable trunk.','Stand by extending hips and knees; return the load under control.','Keep the load close and use a manageable weight.'],
 rdl:['Stand with soft knees and weights close to your thighs.','Hinge hips backward, then stand tall.','Stop before losing a neutral back position.'],
 hipthrust:['Support upper back on a stable surface and plant your feet.','Extend the hips and lower under control.','Avoid overarching the lower back.'],
 legext:['Adjust the machine and align the knee with its pivot.','Extend knees through a comfortable range and lower.','Avoid kicking or snapping the knees.'],
 legcurl:['Align the machine pivot with the knee.','Bend knees against resistance and return slowly.','Keep hips stable.'],
 lateral:['Stand tall with light weights at your sides.','Raise arms out to a comfortable height; lower slowly.','Keep shoulders relaxed and avoid swinging.'],
 facepull:['Set a cable around face height.','Pull toward your face with control and return.','Keep ribs stacked and avoid leaning back.'],
 triceps:['Set the elbow in a stable position.','Straighten the elbow, then bend slowly.','Avoid moving the upper arm to compensate.'],
 dip:['Use a stable bench and a comfortable supported position.','Bend the elbows a short comfortable distance and press up.','Avoid deep shoulder extension; choose another exercise if uncomfortable.'],
 crunch:['Lie with knees bent and feet supported.','Curl your ribs gently toward your pelvis, then lower.','Do not pull on your neck.'],
 sideplank:['Set your elbow under your shoulder.','Lift hips into a straight line and breathe.','Use bent knees if needed.'],
 reversefly:['Hinge or use chest support with light weights.','Move arms outward and return slowly.','Avoid shrugging or swinging.'],
 grip:['Hold a comfortable grip trainer or soft ball.','Squeeze and release with control.','Do not force painful finger or wrist positions.']
};
export function exerciseGuide(key){const a=guide[key];return a?{setup:a[0],motion:a[1],cue:a[2],pose:a[3]||null}:null}
const standing=[[82,30],[82,52],[82,99],[72,135],[72,171],[92,135],[92,171],[100,65],[105,92],[105,115],[64,65],[59,92],[59,115]];
const seated=[[80,38],[80,59],[80,110],[115,120],[115,169],[96,122],[96,169],[96,70],[102,111],[125,142],[65,70],[68,97],[80,113]];
const shapes={
 curl:[standing,{9:[116,49],12:[48,49]}],
 seated:[seated,{9:[105,76]}],
 cross:[seated,{9:[64,56]}],
 wrist:[seated,{9:[132,101]}],
 reverse:[seated,{9:[130,119]}],
 rotate:[seated,{9:[132,109]}],
 shrug:[standing,{7:[100,57],10:[64,57],8:[105,84],11:[59,84],9:[105,107],12:[59,107]}],
 halo:[standing.map((p,i)=>({8:[123,50],9:[110,39],11:[42,50],12:[55,39]}[i]||p)),{8:[115,24],9:[88,13],11:[48,24],12:[76,13]}],
 swing:[[[48,68],[67,80],[95,110],[87,142],[82,174],[111,141],[115,174],[71,91],[84,120],[99,145],[64,87],[78,120],[99,145]],{0:[82,30],1:[82,52],2:[82,99],7:[95,65],8:[120,65],9:[150,65],10:[69,65],11:[120,65],12:[150,65]}],
 counter:[[[111,43],[98,61],[68,108],[48,141],[30,175],[58,141],[43,175],[110,69],[139,80],[166,80],[100,73],[139,87],[166,87]],{0:[143,51],1:[131,68],2:[83,114],7:[133,74],8:[119,97],9:[166,80],10:[129,79],11:[119,104],12:[166,87]}],
 push:[[[152,92],[133,110],[79,125],[47,138],[21,158],[48,144],[23,165],[133,113],[140,138],[147,174],[128,116],[135,140],[142,174]],{0:[160,136],1:[141,149],2:[85,155],7:[141,149],8:[124,160],9:[147,174],10:[135,151],11:[119,165],12:[142,174]}],
 walk:[standing,{3:[108,136],4:[130,169],5:[66,139],6:[41,171],8:[76,85],9:[53,104],11:[89,91],12:[111,110]}],
 squat:[standing,{0:[104,71],1:[95,85],2:[64,125],3:[106,133],5:[91,139],4:[96,172],6:[83,172],8:[117,102],9:[145,101],11:[111,108],12:[140,106]}],
 hold:[[[152,124],[133,139],[79,145],[47,150],[21,171],[49,155],[24,175],[133,139],[133,173],[160,173],[128,143],[128,174],[155,174]],{}]
};
export function drawPose(ctx,key,t=0){
 const spec=shapes[exerciseGuide(key)?.pose];if(!spec)return false;
 const [start,end]=spec,p=start.map(([x,y],i)=>{const b=end[i]||[x,y];return [x+(b[0]-x)*t,y+(b[1]-y)*t]});
 ctx.clearRect(0,0,220,190);ctx.fillStyle='#241c15';ctx.fillRect(0,0,220,190);
 ctx.strokeStyle='#81694b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(12,176);ctx.lineTo(208,176);ctx.stroke();
 if(['concentration','seatedhammer','crosshammer','wristcurl','reversewrist','wristrotate'].includes(key)){ctx.fillStyle='#705137';ctx.fillRect(48,115,52,6);ctx.fillRect(53,121,5,55);ctx.fillRect(89,121,5,55)}
 if(key==='counterpush'){ctx.fillStyle='#705137';ctx.fillRect(163,80,45,7);ctx.fillRect(193,87,6,89)}
 const line=(a,b,color,width)=>{ctx.beginPath();ctx.moveTo(...p[a]);ctx.lineTo(...p[b]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke()};
 for(const [a,b] of [[1,2],[2,3],[3,4],[2,5],[5,6],[1,7],[7,8],[8,9],[1,10],[10,11],[11,12]])line(a,b,'#665b4c',11);
 for(const [a,b] of [[1,2],[2,3],[3,4],[2,5],[5,6],[1,7],[7,8],[8,9],[1,10],[10,11],[11,12]])line(a,b,[8,9,11,12].includes(b)?'#d4ad70':'#b8a88d',6);
 ctx.beginPath();ctx.arc(...p[0],11,0,Math.PI*2);ctx.fillStyle='#c8b99e';ctx.fill();line(0,1,'#b8a88d',6);
 if(['curl','hammer','concentration','seatedhammer','crosshammer','wristcurl','reversewrist','wristrotate','shrug','swing','halo'].includes(key)){
 const [x,y]=p[9];ctx.fillStyle='#a86a4b';ctx.fillRect(x-10,y-5,20,10);ctx.fillStyle='#d3ad70';ctx.fillRect(x-3,y-7,6,14);
 if(key==='halo'||key==='swing'){ctx.beginPath();ctx.arc(x,y+7,9,0,Math.PI*2);ctx.fillStyle='#9d5c40';ctx.fill()}
 }
 ctx.font='10px system-ui';ctx.fillStyle='#d5c2a1';ctx.textAlign='right';ctx.fillText('SCHEMATIC',210,16);
 return true;
}
